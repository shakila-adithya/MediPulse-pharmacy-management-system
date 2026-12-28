import { isExpired } from "../lib/presenters.js";

/**
 * Call inside a transaction after an item goes from unavailable to available.
 * Notifies everyone who asked, then clears their alerts so each fires once.
 */
export async function notifyBackInStock(tx, inventoryId) {
  const item = await tx.inventoryItem.findUnique({
    where: { id: inventoryId },
    include: { medicine: true, pharmacy: true, stockAlerts: true },
  });
  if (!item || item.stock <= 0 || isExpired(item) || !item.stockAlerts.length) return;

  await tx.notification.createMany({
    data: item.stockAlerts.map((alert) => ({
      userId: alert.userId,
      type: "STOCK",
      title: `${item.medicine.name} is back in stock`,
      message: `${item.pharmacy.name} now has ${item.stock} available.`,
      link: `/medicines/${item.medicineId}`,
    })),
  });
  await tx.stockAlert.deleteMany({ where: { id: { in: item.stockAlerts.map((alert) => alert.id) } } });
}
