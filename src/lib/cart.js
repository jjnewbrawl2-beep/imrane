export const CART_STORAGE_KEY = 'sultrapizza:cart';

export function cartKey(itemId, sizeId) {
  return `${itemId}::${sizeId || ''}`;
}

export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((line) => line && typeof line.itemId === 'string')
      .map((line) => ({
        key: cartKey(line.itemId, line.sizeId),
        itemId: line.itemId,
        sizeId: line.sizeId || null,
        qty: Math.min(20, Math.max(1, Number(line.qty) || 1)),
      }));
  } catch {
    return [];
  }
}

/** Expand raw cart entries into display/pricing lines using the menu from the API. */
export function buildLines(cart, itemsById) {
  return cart
    .map((entry) => {
      const item = itemsById[entry.itemId];
      if (!item) return null;
      const size = item.sizes ? item.sizes.find((s) => s.id === entry.sizeId) || item.sizes[0] : null;
      const unitPrice = Math.round((item.price + (size ? size.priceDelta : 0)) * 100) / 100;
      return {
        key: entry.key,
        itemId: item.id,
        name: item.name,
        sizeId: size ? size.id : null,
        sizeLabel: size ? size.label : null,
        qty: entry.qty,
        unitPrice,
        lineTotal: Math.round(unitPrice * entry.qty * 100) / 100,
      };
    })
    .filter(Boolean);
}

export function buildTotals(lines, fulfillment, deliveryFee, freeFrom) {
  const subtotal = Math.round(lines.reduce((sum, line) => sum + line.lineTotal, 0) * 100) / 100;
  const fee = fulfillment === 'delivery' && subtotal > 0 && subtotal < freeFrom ? deliveryFee : 0;
  return {
    count: lines.reduce((sum, line) => sum + line.qty, 0),
    subtotal,
    deliveryFee: fee,
    total: Math.round((subtotal + fee) * 100) / 100,
    freeFrom,
    missingForFreeDelivery: Math.max(0, Math.round((freeFrom - subtotal) * 100) / 100),
  };
}
