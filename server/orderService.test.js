import test from 'node:test';
import assert from 'node:assert/strict';

import {
  priceOrder,
  validateCustomer,
  validateReservation,
  orderCode,
  ValidationError,
} from './orderService.js';

test('prices a classic pizza at its base price', () => {
  const priced = priceOrder([{ itemId: 'margherita', qty: 1 }], 'pickup');
  assert.equal(priced.lines[0].unitPrice, 8.5);
  assert.equal(priced.lines[0].sizeId, 'classica');
  assert.equal(priced.subtotal, 8.5);
});

test('applies the size surcharge and multiplies by quantity', () => {
  const priced = priceOrder([{ itemId: 'margherita', sizeId: 'grande', qty: 2 }], 'pickup');
  assert.equal(priced.lines[0].unitPrice, 13);
  assert.equal(priced.lines[0].lineTotal, 26);
  assert.equal(priced.total, 26);
});

test('charges delivery below the free-delivery threshold and waives it above', () => {
  const small = priceOrder([{ itemId: 'marinara', qty: 1 }], 'delivery');
  assert.equal(small.deliveryFee, 3.5);
  assert.equal(small.total, 11);

  const big = priceOrder([{ itemId: 'sultra', qty: 2 }], 'delivery');
  assert.equal(big.deliveryFee, 0);
  assert.equal(big.total, 28);
});

test('never charges delivery on pickup', () => {
  const priced = priceOrder([{ itemId: 'espresso', qty: 1 }], 'pickup');
  assert.equal(priced.deliveryFee, 0);
  assert.equal(priced.total, 1.5);
});

test('rejects unknown items, bad quantities and empty carts', () => {
  assert.throws(() => priceOrder([{ itemId: 'pineapple', qty: 1 }]), ValidationError);
  assert.throws(() => priceOrder([{ itemId: 'margherita', qty: 0 }]), ValidationError);
  assert.throws(() => priceOrder([{ itemId: 'margherita', qty: 2.5 }]), ValidationError);
  assert.throws(() => priceOrder([], 'delivery'), /cart is empty/);
  assert.throws(() => priceOrder([{ itemId: 'margherita', qty: 1 }], 'drone'), /delivery or pickup/);
  assert.throws(() => priceOrder([{ itemId: 'margherita', sizeId: 'colossale', qty: 1 }]), ValidationError);
});

test('requires a delivery address but not for pickup', () => {
  const pickup = validateCustomer({ name: 'Giulia', phone: '+39 333 1234567' }, 'pickup');
  assert.equal(pickup.address, null);

  assert.throws(
    () => validateCustomer({ name: 'Giulia', phone: '+39 333 1234567' }, 'delivery'),
    /Delivery address is required/,
  );
  assert.throws(() => validateCustomer({ name: 'G', phone: '+39 333 1234567' }, 'pickup'), /too short/);
  assert.throws(() => validateCustomer({ name: 'Giulia', phone: 'call me' }, 'pickup'), /phone number/);
});

test('validates reservations against opening hours and party size', () => {
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const ok = validateReservation({ name: 'Marco', phone: '3331234567', date: tomorrow, time: '20:00', guests: 4 });
  assert.equal(ok.guests, 4);

  assert.throws(() => validateReservation({ name: 'Marco', phone: '3331234567', date: tomorrow, time: '20:00', guests: 20 }), /1 to 12/);
  assert.throws(() => validateReservation({ name: 'Marco', phone: '3331234567', date: tomorrow, time: '09:00', guests: 2 }), /12:00 and 22:30/);
  assert.throws(() => validateReservation({ name: 'Marco', phone: '3331234567', date: '2020-01-01', time: '20:00', guests: 2 }), /future date/);
});

test('formats order codes with four digits', () => {
  assert.equal(orderCode(1001), 'SP-1001');
});
