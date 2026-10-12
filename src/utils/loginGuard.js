const crypto = require("crypto");
const env = require("../config/env");

// After a few failed logins (from one address or for one email) the login form
// also asks a simple question. It is self-hosted, so it needs no third-party
// script and no change to the front-end's Content-Security-Policy.
const FAILS_BEFORE_CHALLENGE = 3;
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const MAX_TRACKED = 5000;

const failures = new Map(); // key -> { count, resetAt }
const usedChallenges = new Map(); // nonce -> expiresAt

function prune(map, isStale) {
  if (map.size < MAX_TRACKED) return;
  const now = Date.now();
  for (const [key, value] of map) {
    if (isStale(value, now)) map.delete(key);
  }
}

function keysFor(ip, email) {
  return [`ip:${ip || ""}`, `email:${email || ""}`];
}

function needsChallenge(ip, email) {
  const now = Date.now();
  return keysFor(ip, email).some((key) => {
    const entry = failures.get(key);
    return entry && entry.resetAt > now && entry.count >= FAILS_BEFORE_CHALLENGE;
  });
}

function recordFailure(ip, email) {
  const now = Date.now();
  prune(failures, (entry, at) => entry.resetAt <= at);
  for (const key of keysFor(ip, email)) {
    const entry = failures.get(key);
    if (entry && entry.resetAt > now) entry.count += 1;
    else failures.set(key, { count: 1, resetAt: now + FAIL_WINDOW_MS });
  }
}

function clearFailures(ip, email) {
  failures.delete(`email:${email || ""}`);
  failures.delete(`ip:${ip || ""}`);
}

function sign(expires, nonce, answer) {
  return crypto
    .createHmac("sha256", env.sessionSecret)
    .update(`captcha|${expires}|${nonce}|${answer}`)
    .digest("hex");
}

// A stateless, signed arithmetic question. The answer is never sent to the browser.
function createChallenge() {
  const a = crypto.randomInt(2, 10);
  const b = crypto.randomInt(2, 10);
  const useMultiply = crypto.randomInt(0, 2) === 1;
  const answer = useMultiply ? a * b : a + b;
  const expires = Date.now() + CHALLENGE_TTL_MS;
  const nonce = crypto.randomBytes(8).toString("hex");
  return {
    question: `What is ${a} ${useMultiply ? "×" : "+"} ${b}?`,
    token: `${expires}.${nonce}.${sign(expires, nonce, answer)}`,
  };
}

// Each challenge can be answered once.
function verifyChallenge(token, answer) {
  const [expires, nonce, signature] = String(token || "").split(".");
  const given = String(answer ?? "").trim();
  if (!expires || !nonce || !signature || !/^-?\d{1,4}$/.test(given)) return false;
  if (Number(expires) < Date.now() || usedChallenges.has(nonce)) return false;
  const expected = Buffer.from(sign(expires, nonce, Number(given)));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return false;
  prune(usedChallenges, (expiresAt, at) => expiresAt <= at);
  usedChallenges.set(nonce, Number(expires));
  return true;
}

module.exports = { needsChallenge, recordFailure, clearFailures, createChallenge, verifyChallenge };
