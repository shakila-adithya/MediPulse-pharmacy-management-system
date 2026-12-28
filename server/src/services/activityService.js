import prisma from "../db.js";

export function logActivity(actorId, action, detail, db = prisma) {
  return db.activityLog.create({ data: { actorId, action, detail } });
}
