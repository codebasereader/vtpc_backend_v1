const crypto = require("crypto");

// A session is tied to the browser that logged in. A copied session cookie
// replayed from a different browser/tool no longer matches and is refused.
function browserFingerprint(req) {
  const agent = String(req?.headers?.["user-agent"] || "");
  return crypto.createHash("sha256").update(agent).digest("hex");
}

module.exports = { browserFingerprint };
