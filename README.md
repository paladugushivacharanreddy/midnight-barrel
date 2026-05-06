# Midnight Barrel

Midnight Barrel is a production-leaning luxury bar and lounge platform with premium drink discovery, reservations, QR ordering, loyalty, payments, AI-assisted recommendations, and a multi-surface admin console.

## Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, Chart.js, lucide-react
- Backend: Python Flask, SQLAlchemy, Flask-JWT-Extended, Flask-CORS, Waitress
- Database: MySQL with schema, seed, and migration SQL
- Payments: Razorpay-ready flow with demo-safe local capture
- AI: mood-aware recommendations, smart search suggestions, AI bartender endpoint

## Project Structure

```text
midnight-barrel/
  assets/
  backend/
    app/
      routes/
      services/
      utils/
    requirements.txt
    run.py
    render.yaml
  database/
    migrations/
    schema.sql
    seed.sql
  frontend/
    src/
      components/
      context/
      pages/
      services/
    .env.example
    package.json
    vercel.json
  Dockerfile
  docker-compose.yml
```

## Core Features

- Cinematic homepage with video hero, premium typography, glassmorphism, animated stats, testimonials, and newsletter block
- Drink discovery with ratings, 3D hover cards, quick add, favorites, and detail pages
- Guest authentication, dashboard, orders, loyalty, notifications, AI bartender, payments, and booking history
- Table booking workflow with admin approval
- QR table menu foundation with table tokens and mobile ordering path
- Loyalty points, membership tiers, coupons, and broadcast notifications
- Demo-safe Razorpay flow with payment creation, capture, failure handling, and invoice endpoint
- Expanded admin operations for bookings, payments, tables, coupons, inventory, users, and broadcasts
- Rich analytics for revenue, top drinks, peak hours, inventory alerts, payment mix, and booking mix
- Security upgrades: role-aware JWT usage, rate limiting, secure headers, password reset, email verification hooks, audit logging

## Demo Accounts

```text
Guest
Email: guest@midnightbarrel.com
Password: Guest@12345
```

```text
Admin
Email: admin@midnightbarrel.com
Password: Admin@12345
```

## Database Setup

Fresh install:

```powershell
mysql -u root -p < database/schema.sql
mysql -u root -p midnight_barrel < database/seed.sql
```

Upgrade an earlier database:

```powershell
mysql -u root -p midnight_barrel < database/migrations/001_startup_upgrade.sql
```

Flask-based setup is also available:

```powershell
cd backend
python -m flask --app run.py init-db
python -m flask --app run.py seed
```

## Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python run.py
```

Recommended `backend/.env` values:

```text
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your-password
MYSQL_DATABASE=midnight_barrel
SECRET_KEY=use-a-long-random-secret
JWT_SECRET_KEY=use-another-long-random-secret-that-is-even-longer
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
FRONTEND_URL=http://localhost:5173
FORCE_HTTPS=false
RATE_LIMIT_REQUESTS=180
RATE_LIMIT_WINDOW_SECONDS=60
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
AI_PROVIDER=local
AI_API_KEY=
```

Backend health check:

```text
http://localhost:5000/api/health
```

## Frontend Setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend env:

```text
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=
```

Frontend URL:

```text
http://localhost:5173
```

Network/LAN URL from another device on the same Wi-Fi:

```text
http://10.168.64.122:5173
```

The frontend automatically rewrites API calls from `localhost:5000` to the same host used in the browser, so opening `http://10.168.64.122:5173` calls `http://10.168.64.122:5000/api`. If another device still cannot connect, allow inbound traffic for ports `5173` and `5000` in Windows Firewall.

## API Overview

Authentication:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/admin/login`
- `GET /api/auth/me`
- `POST /api/auth/verify-email`
- `POST /api/auth/password-reset/request`
- `POST /api/auth/password-reset/confirm`

Drinks and orders:

- `GET /api/categories`
- `GET /api/drinks`
- `GET /api/drinks/trending`
- `GET /api/drinks/:id`
- `POST /api/drinks/:id/reviews`
- `POST /api/drinks/:id/favorite`
- `DELETE /api/drinks/:id/favorite`
- `GET /api/orders`
- `GET /api/orders/:id`
- `POST /api/orders`

Guest experience:

- `GET /api/users/dashboard`
- `PUT /api/users/profile`
- `GET /api/favorites`
- `GET /api/recommendations`
- `POST /api/bookings`
- `GET /api/bookings`
- `POST /api/payments/create`
- `POST /api/payments/success`
- `POST /api/payments/failure`
- `GET /api/payments/history`
- `GET /api/loyalty`
- `GET /api/coupons`
- `POST /api/coupons/validate`
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `GET /api/qr/tables`
- `GET /api/qr/tables/:token`
- `POST /api/ai/recommendations`
- `GET /api/ai/suggestions`
- `POST /api/ai/bartender`

Admin:

- `GET /api/admin/summary`
- `GET /api/admin/drinks`
- `POST /api/admin/drinks`
- `PUT /api/admin/drinks/:id`
- `DELETE /api/admin/drinks/:id`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:id/status`
- `GET /api/admin/users`
- `GET /api/admin/inventory`
- `PUT /api/admin/inventory/:id`
- `GET /api/admin/bookings`
- `PATCH /api/admin/bookings/:id/status`
- `GET /api/admin/payments`
- `GET /api/admin/coupons`
- `POST /api/admin/coupons`
- `GET /api/admin/tables`
- `POST /api/admin/tables`
- `POST /api/admin/notifications/broadcast`

Analytics:

- `GET /api/analytics/summary`

## Deployment

Vercel frontend:

- Use [frontend/vercel.json](/D:/bar/frontend/vercel.json) for SPA rewrites.
- Set `VITE_API_URL` and `VITE_RAZORPAY_KEY_ID` in the Vercel project settings.

Render backend:

- Use [backend/render.yaml](/D:/bar/backend/render.yaml).
- Set `DATABASE_URL` or MySQL variables plus `SECRET_KEY`, `JWT_SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `FORCE_HTTPS=true`.

Docker:

- Use [Dockerfile](/D:/bar/Dockerfile) for a combined container build.
- Use [docker-compose.yml](/D:/bar/docker-compose.yml) for local orchestration with MySQL.

Database hosting:

- PlanetScale or Railway both work well for MySQL.
- Run `database/schema.sql` and `database/seed.sql`, or apply the migration if upgrading.

## Verification

Validated in this workspace:

- `python -m compileall backend\app`
- Flask smoke checks for health, drinks, dashboard, bookings, loyalty, notifications, payments, AI recommendations, and admin summary
- `vite build`

Current build note:

- The frontend production bundle is working, but Vite warns that the main JS chunk is above 500 kB. Code-splitting would be the next optimization pass.
# midnight-barrel
