# SultraPizza 🍕

Wood-fired pizza restaurant website with online ordering, table reservations and order tracking.

## Stack

- **Server** — Node.js + Express 5 (`server/index.js`). Serves the built client from `dist/` and the JSON API.
- **Client** — React 19 + Vite 8 (`src/`), plain CSS (`src/styles.css`), no UI framework.
- **Menu data** — `shared/menu.js` is the single source of truth for items, sizes and prices. The API prices every order from it, so the browser can never invent a price.

## Run locally

```bash
npm install
npm run build      # build the client into dist/
npm start          # http://localhost:3000
```

For UI development with hot reload (proxies `/api` to port 3000):

```bash
npm start          # terminal 1
npm run dev        # terminal 2 → http://localhost:5173
```

## Tests

```bash
npm test           # node:test unit tests for pricing, validation, order codes
```

## API

| Method | Path                | Description                                                        |
| ------ | ------------------- | ------------------------------------------------------------------ |
| GET    | `/api/health`       | Liveness probe with in-memory counters                             |
| GET    | `/api/menu`         | Categories, items, sizes, delivery fee and free-delivery threshold |
| POST   | `/api/orders`       | Create an order; totals are recomputed server-side                 |
| GET    | `/api/orders/:code` | Order status by code (e.g. `SP-1001`)                              |
| POST   | `/api/reservations` | Book a table between 12:00 and 22:30 for 1–12 guests               |

Order request body:

```json
{
  "fulfillment": "delivery",
  "items": [{ "itemId": "margherita", "sizeId": "grande", "qty": 2 }],
  "customer": {
    "name": "Giulia Rossi",
    "phone": "+39 333 123 4567",
    "address": "Via Roma 12, Lecce",
    "notes": "Ring twice"
  }
}
```

Delivery costs €3.50 and is free from €25; pickup is always free.

## Features

- Menu with category tabs, pizza sizes (Classica 32 cm / Grande 40 cm) and dietary tags
- Cart drawer with quantity controls, delivery/pickup switch and live totals, persisted in `localStorage`
- Checkout with server-side validation and an order code (payment on delivery or at the counter)
- Order tracking by code
- Table reservation form with opening-hours validation
- Responsive layout, keyboard-closable drawer, reduced-motion support

## Deployment

The `Dockerfile` builds the client, prunes dev dependencies and runs `npm start` as a non-root user on
port 3000 (`0.0.0.0:$PORT`). Orders and reservations are stored in memory, so they reset when the
container restarts — swap in a database before taking real bookings.
