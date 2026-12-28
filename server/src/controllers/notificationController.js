import prisma from "../db.js";

export async function listNotifications(request, response) {
  const where = { userId: request.user.id };
  const [items, unread] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: "desc" }, take: 50, omit: { userId: true } }),
    prisma.notification.count({ where: { ...where, readAt: null } }),
  ]);
  response.json({ items, unread });
}

export async function markRead(request, response) {
  const id = request.params.id; // undefined for "mark all"
  await prisma.notification.updateMany({ where: { userId: request.user.id, readAt: null, id }, data: { readAt: new Date() } });
  response.status(204).send();
}
