import {
  MENU_INDEX,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
} from '../shared/menu.js';

export class ValidationError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
    this.field = field;
  }
}

const round = (value) => Math.round(value * 100) / 100;

function sanitizeText(value, { field, label, min = 1, max = 120, required = true }) {
  const text = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  if (!text) {
    if (!required) return null;
    throw new ValidationError(`${label} is required.`, field);
  }
  if (text.length < min) throw new ValidationError(`${label} looks too short.`, field);
  if (text.length > max) throw new ValidationError(`${label} must be ${max} characters or fewer.`, field);
  return text;
}

/** Price a single cart line against the authoritative menu. */
export function resolveLine(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new ValidationError('Each order line must be an object.', 'items');
  }
  const item = MENU_INDEX[raw.itemId];
  if (!item) throw new ValidationError('One of the items is no longer on the menu.', 'items');

  const qty = Number(raw.qty ?? 1);
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
    throw new ValidationError('Quantity must be a whole number between 1 and 20.', 'items');
  }

  let size = null;
  if (item.sizes) {
    const wanted = raw.sizeId || item.sizes[0].id;
    size = item.sizes.find((entry) => entry.id === wanted);
    if (!size) throw new ValidationError(`Unknown size selected for ${item.name}.`, 'items');
  }

  const unitPrice = round(item.price + (size ? size.priceDelta : 0));
  return {
    itemId: item.id,
    name: item.name,
    sizeId: size ? size.id : null,
    sizeLabel: size ? size.label : null,
    qty,
    unitPrice,
    lineTotal: round(unitPrice * qty),
  };
}

/** Price a whole cart: lines, subtotal, delivery fee and total. */
export function priceOrder(rawItems, fulfillment = 'delivery') {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new ValidationError('Your cart is empty.', 'items');
  }
  if (rawItems.length > 40) {
    throw new ValidationError('That is more order lines than we can take online — please call us.', 'items');
  }
  if (fulfillment !== 'delivery' && fulfillment !== 'pickup') {
    throw new ValidationError('Choose delivery or pickup.', 'fulfillment');
  }

  const lines = rawItems.map(resolveLine);
  const subtotal = round(lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const deliveryFee =
    fulfillment === 'delivery' && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;

  return {
    fulfillment,
    lines,
    subtotal,
    deliveryFee,
    total: round(subtotal + deliveryFee),
    freeDeliveryFrom: FREE_DELIVERY_THRESHOLD,
  };
}

export function validateCustomer(customer = {}, fulfillment = 'delivery') {
  const source = customer && typeof customer === 'object' ? customer : {};
  const name = sanitizeText(source.name, { field: 'name', label: 'Name', min: 2, max: 60 });
  const phone = sanitizeText(source.phone, { field: 'phone', label: 'Phone number', min: 6, max: 30 });
  if (!/^[+0-9][0-9 ().-]{5,29}$/.test(phone)) {
    throw new ValidationError('Enter a phone number we can reach you on.', 'phone');
  }
  const address =
    fulfillment === 'delivery'
      ? sanitizeText(source.address, { field: 'address', label: 'Delivery address', min: 8, max: 160 })
      : null;
  const notes = sanitizeText(source.notes, { field: 'notes', label: 'Notes', max: 300, required: false });

  return { name, phone, address, notes };
}

export function validateReservation(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const name = sanitizeText(source.name, { field: 'name', label: 'Name', min: 2, max: 60 });
  const phone = sanitizeText(source.phone, { field: 'phone', label: 'Phone number', min: 6, max: 30 });
  const date = sanitizeText(source.date, { field: 'date', label: 'Date', min: 10, max: 10 });
  const time = sanitizeText(source.time, { field: 'time', label: 'Time', min: 5, max: 5 });

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    throw new ValidationError('Choose a valid date for your table.', 'date');
  }
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) throw new ValidationError('Please pick today or a future date.', 'date');

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new ValidationError('Choose a valid time.', 'time');
  }
  if (time < '12:00' || time > '22:30') {
    throw new ValidationError('We seat guests between 12:00 and 22:30.', 'time');
  }

  const guests = Number(source.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 12) {
    throw new ValidationError('Tables are for 1 to 12 guests online — call us for larger groups.', 'guests');
  }

  const notes = sanitizeText(source.notes, { field: 'notes', label: 'Notes', max: 300, required: false });

  return { name, phone, date, time, guests, notes };
}

export function orderCode(seq) {
  return `SP-${String(seq).padStart(4, '0')}`;
}

export function reservationCode(seq) {
  return `TBL-${String(seq).padStart(4, '0')}`;
}

export function estimateReadyIn(fulfillment) {
  return fulfillment === 'pickup' ? 25 : 40;
}
