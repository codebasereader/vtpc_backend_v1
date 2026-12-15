const { HttpError } = require("../utils/errors");
const { AdminUser } = require("../models");
const { isSuperAdmin, permissionList } = require("../utils/access");
const { record, endSession, touchSession } = require("../utils/audit");
const { staffPermissionForGroup, actionForRequest, VIEW_ONLY_KEYS } = require("../config/permissions");
const { findByParam } = require("../utils/lookup");
const { StaffMember } = require("../models");
const env = require("../config/env");
const { browserFingerprint } = require("../utils/sessionBinding");

function forbidden(req, next, resource) {
  record(req, {
    action: "access_denied",
    resource: resource || null,
    status: "failed",
    summary: `Access denied to ${req.method} ${req.originalUrl || req.path}`,
    target: { id: null, label: req.path },
  });
  next(new HttpError(403, "You do not have access to this section", "FORBIDDEN"));
}

function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId || !req.user) {
    return next(new HttpError(401, "Authentication required"));
  }
  next();
}

async function attachUser(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      req.user = null;
      req.permissions = new Set();
      return next();
    }
    const user = await AdminUser.findById(req.session.userId).populate("role");
    const now = Date.now();
    const startedAt = req.session.createdAt || now;
    // A session with no activity time yet counts from when it started (never from "now").
    const lastSeen = req.session.lastSeen || startedAt;
    const timedOut = now - startedAt > env.sessionAbsoluteMs || now - lastSeen > env.sessionIdleMs;
    // Sessions with no browser fingerprint pre-date this check; they must log in again.
    const wrongBrowser = req.session.browser !== browserFingerprint(req);
    if (!user || !user.isActive || !user.role || timedOut || wrongBrowser) {
      const sessionId = req.session.auditSessionId;
      const endedBy = user && !user.isActive ? "deactivated" : "expired";
      req.session.destroy(() => {});
      req.user = null;
      req.permissions = new Set();
      if (sessionId) {
        endSession(sessionId, user && !user.isActive ? "deactivated" : "expired").catch(() => {});
      }
      if (req.path.startsWith("/admin") || req.path.startsWith("/auth")) {
        return next(new HttpError(401, "Authentication required"));
      }
      return next();
    }
    req.session.createdAt = startedAt;
    req.session.lastSeen = now;
    req.user = user;
    req.permissions = new Set(permissionList(user));
    req.isSuperAdmin = isSuperAdmin(user);
    if (req.session.auditSessionId) {
      touchSession(req).catch(() => {});
    }
    next();
  } catch (err) {
    next(err);
  }
}

function requirePasswordChanged(req, res, next) {
  if (req.user?.mustChangePassword) {
    return next(
      new HttpError(403, "You must change your password before continuing", "PASSWORD_CHANGE_REQUIRED")
    );
  }
  next();
}

function hasPermission(req, key) {
  if (!req.user) return false;
  if (isSuperAdmin(req.user)) return true;
  return req.permissions?.has(key);
}

function requirePermission(key) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, "Authentication required"));
    if (hasPermission(req, key)) return next();
    return forbidden(req, next, key);
  };
}

// Sections where publishing a new item and replacing an existing one use the same request.
const ADD_OR_EDIT_KEYS = new Set(["marketData"]);

/**
 * After the section check: a request that changes something also needs the matching
 * add / edit / delete permission for that section. Reads need nothing more.
 */
function requireAction(key) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, "Authentication required"));
    if (isSuperAdmin(req.user) || VIEW_ONLY_KEYS.has(key)) return next();
    const action = actionForRequest(req.method, req.path);
    if (!action) return next();
    const allowed =
      ADD_OR_EDIT_KEYS.has(key) && action === "edit"
        ? req.permissions?.has(`${key}:add`) || req.permissions?.has(`${key}:edit`)
        : req.permissions?.has(`${key}:${action}`);
    if (allowed) return next();
    return forbidden(req, next, key);
  };
}

/** A fixed action for one route, e.g. requireActionOn("newsletterIssues", "add"). */
function requireActionOn(key, action) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, "Authentication required"));
    if (isSuperAdmin(req.user) || req.permissions?.has(`${key}:${action}`)) return next();
    return forbidden(req, next, key);
  };
}

function requireAnyPermission(...keys) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, "Authentication required"));
    if (isSuperAdmin(req.user) || keys.some((key) => req.permissions?.has(key))) return next();
    return forbidden(req, next, keys[0] || null);
  };
}

function requireAnyCatalogPermission(req, res, next) {
  if (!req.user) return next(new HttpError(401, "Authentication required"));
  if (isSuperAdmin(req.user) || (req.permissions && req.permissions.size > 0)) return next();
  return forbidden(req, next, "uploads");
}

function requireSuperAdmin(req, res, next) {
  if (!req.user) return next(new HttpError(401, "Authentication required"));
  if (isSuperAdmin(req.user)) return next();
  return forbidden(req, next, null);
}

function requireStaffAccess(req, res, next) {
  (async () => {
    if (!req.user) return next(new HttpError(401, "Authentication required"));
    if (isSuperAdmin(req.user)) return next();
    const needed = new Set();
    if (req.method === "POST") {
      needed.add(staffPermissionForGroup(req.body?.group));
    } else {
      const doc = await findByParam(StaffMember, req.params.id, null);
      if (doc) needed.add(staffPermissionForGroup(doc.group));
      if (req.body?.group) needed.add(staffPermissionForGroup(req.body.group));
    }
    const action = actionForRequest(req.method, "/");
    for (const key of needed) {
      if (!key || !req.permissions.has(key) || (action && !req.permissions.has(`${key}:${action}`))) {
        return forbidden(req, next, key || "orgChart");
      }
    }
    next();
  })().catch(next);
}

module.exports = {
  requireAuth,
  attachUser,
  requirePasswordChanged,
  requirePermission,
  requireAction,
  requireActionOn,
  requireAnyPermission,
  requireAnyCatalogPermission,
  requireSuperAdmin,
  requireStaffAccess,
  hasPermission,
};
