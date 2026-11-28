import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  CATEGORIES,
  MENU,
  CURRENCY,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
} from '../shared/menu.js';
import {
  priceOrder,
  validateCustomer,
  validateReservation,
  orderCode,
  reservationCode,
  estimateReadyIn,
  ValidationError,
} from './orderService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');
const port = Number(process.env.PORT) || 3000;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

const orders = new Map();
const reservations = new Map();
let orderSeq = 1000;
let reservationSeq = 500;

const hits = new Map();
function rateLimited(req, max = 30, windowMs = 60_000) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function fail(res, error) {
  if (error instanceof ValidationError) {
    return res.status(400).json({ error: error.message, field: error.field });
  }
  console.error('[sultrapizza] unexpected error', error);
  return res.status(500).json({ error: 'Something went wrong in the kitchen. Please try again.' });
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'sultrapizza', orders: orders.size, reservations: reservations.size });
});

app.get('/api/menu', (req, res) => {
  res.json({
    currency: CURRENCY,
    deliveryFee: DELIVERY_FEE,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    categories: CATEGORIES,
    items: MENU,
  });
});

app.post('/api/orders', (req, res) => {
  if (rateLimited(req, 20)) {
    return res.status(429).json({ error: 'Too many orders from this connection. Please wait a moment.' });
  }
  try {
    const body = req.body || {};
    const priced = priceOrder(body.items, body.fulfillment || 'delivery');
    const customer = validateCustomer(body.customer, priced.fulfillment);
    const code = orderCode(++orderSeq);

    const order = {
      code,
      status: 'received',
      ...priced,
      customer,
      notes: customer.notes,
      readyInMinutes: estimateReadyIn(priced.fulfillment),
      createdAt: new Date().toISOString(),
    };
    orders.set(code, order);
    res.status(201).json({ order });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/orders/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const order = orders.get(code);
  if (!order) {
    return res.status(404).json({ error: 'We could not find an order with that code.' });
  }
  res.json({ order });
});

app.post('/api/reservations', (req, res) => {
  if (rateLimited(req, 20)) {
    return res.status(429).json({ error: 'Too many requests from this connection. Please wait a moment.' });
  }
  try {
    const details = validateReservation(req.body || {});
    const code = reservationCode(++reservationSeq);
    const reservation = {
      code,
      status: 'confirmed',
      ...details,
      createdAt: new Date().toISOString(),
    };
    reservations.set(code, reservation);
    res.status(201).json({ reservation });
  } catch (error) {
    fail(res, error);
  }
});

app.use(express.static(distDir, { index: false, maxAge: '1h' }));

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  const indexFile = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexFile)) {
    return res
      .status(503)
      .type('text/plain')
      .send('SultraPizza client is not built yet. Run "npm run build" first.');
  }
  return res.sendFile(indexFile);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`SultraPizza server listening on http://0.0.0.0:${port}`);
});
