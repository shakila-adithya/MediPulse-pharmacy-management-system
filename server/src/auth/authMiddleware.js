import { getSessionUser, SESSION_COOKIE } from "./session.js";

export async function requireAuth(request, response, next) {
  const session = await getSessionUser(request.cookies[SESSION_COOKIE]);
  if (!session || session.user.status === "DISABLED") return response.status(401).json({ message: "Authentication required." });
  request.user = session.user;
  request.sessionId = session.session.id;
  next();
}

/** Use after requireAuth. */
export function requireRole(...roles) {
  return (request, response, next) => {
    if (!roles.includes(request.user.accountType)) {
      return response.status(403).json({ message: "Your account does not have access to this." });
    }
    next();
  };
}

/** Blocks accounts that are still waiting for an administrator's approval. */
export function requireActive(request, response, next) {
  if (request.user.status !== "ACTIVE") {
    return response.status(403).json({ message: "Your account is waiting for administrator approval." });
  }
  next();
}
