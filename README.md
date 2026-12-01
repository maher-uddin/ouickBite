# QuickBite — full-stack food ordering app

A starter online food ordering application built with React, Vite, plain CSS, Express and MongoDB.

## Features
- Browse menu items from MongoDB
- Search and filter by category
- Add/remove items and change quantities in cart
- Checkout with customer details and delivery address
- Create orders in MongoDB (cash on delivery demo)
- View recent orders and update order status through a simple admin endpoint

## Requirements
- Node.js 18+
- MongoDB local installation or MongoDB Atlas connection string

## Setup

1. Install root dependencies:
   ```bash
   npm install
   ```
2. Install client and server dependencies:
   ```bash
   npm run install:all
   ```
3. Create `server/.env` based on `server/.env.example` and set `MONGO_URI`.
4. Seed starter menu data:
   ```bash
   npm run seed
   ```
5. Start both apps:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5173

The API runs on http://localhost:5000.

## Environment
`server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quickbite
CLIENT_URL=http://localhost:5173
ADMIN_KEY=change-this-admin-key
```

## API
- `GET /api/health` — health check
- `GET /api/products` — menu items; optional `?category=Pizza&q=cheese`
- `POST /api/orders` — place an order
- `GET /api/orders/:id` — retrieve one order
- `GET /api/admin/orders` — list orders; requires `x-admin-key`
- `PATCH /api/admin/orders/:id/status` — update status; requires `x-admin-key`

## Important production work
This is a learning/MVP project, not a production-ready commerce system. Before deploying publicly:
- Add authentication and authorization for customers and staff.
- Replace the demo admin-key header with proper role-based authentication.
- Integrate a payment provider; the current checkout is cash-on-delivery only.
- Validate delivery zones, prices and stock on the server, add rate limiting, logging and tests.
- Use HTTPS, secure secrets, backups, monitoring and a managed MongoDB deployment.
