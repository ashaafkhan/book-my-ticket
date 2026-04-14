# Book My Ticket

Book My Ticket is a full-stack seat booking system built for a backend + database assignment. It supports user registration/login with JWT authentication, protected booking APIs, transaction-safe seat booking, and a responsive frontend that switches between auth and seat selection flows.

## Live Demo

- App URL: https://book-my-ticket-axqr.onrender.com
- Repository: https://github.com/ashaafkhan/book-my-ticket

## Features

- User registration with validation and password hashing
- User login with JWT token issuance
- JWT-protected booking endpoints
- Concurrency-safe booking flow using PostgreSQL transactions and FOR UPDATE row locking
- Personal booking history for each logged-in user
- Legacy booking endpoint preserved for backward compatibility
- Dockerized setup for local full-stack execution

## Tech Stack

- Node.js (ES Modules)
- Express 5
- PostgreSQL with pg Pool
- bcryptjs for password hashing
- jsonwebtoken for auth
- Vanilla HTML + Tailwind CSS (CDN)
- Docker + Docker Compose

## Project Structure

```text
.
├── config/
│   └── db.mjs
├── controllers/
│   ├── authController.mjs
│   └── bookingController.mjs
├── db/
│   ├── init.sql
│   └── seed.sql
├── middleware/
│   └── auth.mjs
├── routes/
│   ├── auth.mjs
│   └── booking.mjs
├── Dockerfile
├── docker-compose.yml
├── index.html
├── index.mjs
└── README.md
```

## Database Schema

### seats

- id: serial primary key
- name: varchar(255), nullable (stores booked username)
- isbooked: int default 0

### users

- id: serial primary key
- username: unique, required
- email: unique, required
- password_hash: text, required
- created_at: timestamp default now()

## Environment Variables

| Variable | Required | Description | Example |
|---|---|---|---|
| PORT | Yes | Port for Express server | 8080 |
| DB_URL | Recommended for production | Full PostgreSQL connection string (used first if present) | postgresql://user:pass@host/db?sslmode=require |
| DB_HOST | Yes for local split config | PostgreSQL host | localhost or db |
| DB_PORT | Yes for local split config | PostgreSQL port | 5432 |
| DB_USER | Yes for local split config | PostgreSQL user | postgres |
| DB_PASSWORD | Yes for local split config | PostgreSQL password | postgres |
| DB_NAME | Yes for local split config | PostgreSQL database name | sql_class_2_db |
| JWT_SECRET | Yes | Secret key for JWT signing and verification | change_me_to_a_long_random_secret |

Notes:

- If DB_URL is set, the app uses it (with SSL enabled in pool config).
- If DB_URL is not set, the app falls back to DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME.

## Local Setup (Without Docker)

### Prerequisites

- Node.js 18+ (Node 20 recommended)
- PostgreSQL installed and running

### Steps

1. Clone this repo.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create environment file:

   ```bash
   cp .env.example .env
   ```

   Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edit .env with your DB values and JWT_SECRET.
5. Create the database (if needed) and initialize schema/data:

   ```bash
   psql -U postgres -d sql_class_2_db -f db/init.sql
   ```

6. Start server:

   ```bash
   node index.mjs
   ```

7. Open in browser:

   ```text
   http://localhost:8080
   ```

## Docker Setup

### Prerequisites

- Docker Desktop installed and running

### Steps

1. Create environment file:

   ```bash
   cp .env.example .env
   ```

2. Update JWT_SECRET in .env.
3. Start services:

   ```bash
   docker compose up --build
   ```

4. Open app:

   ```text
   http://localhost:8080
   ```

Important:

- PostgreSQL init scripts run only the first time the volume is created.
- If you need a clean DB bootstrap again:

  ```bash
  docker compose down -v
  docker compose up --build
  ```

## Deployment (Render + Neon)

1. Push latest code to GitHub (main branch).
2. Create Neon PostgreSQL project and copy connection string.
3. In Neon SQL editor, run db/init.sql once.
4. Create Render Web Service from this repo.
5. Use either Docker deploy (Dockerfile) or Node runtime.
6. Set Render environment variables:

   ```text
   PORT=8080
   DB_URL=<your neon connection string>
   JWT_SECRET=<strong random secret>
   ```

7. Deploy and validate endpoints.

## API Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | / | No | Serves frontend UI |
| GET | /seats | No | Returns all seats |
| PUT | /:id/:name | No | Legacy booking endpoint (kept for compatibility) |
| POST | /auth/register | No | Register new user |
| POST | /auth/login | No | Login and receive JWT |
| POST | /booking/book | Yes (Bearer JWT) | Book a seat for logged-in user |
| GET | /booking/my-bookings | Yes (Bearer JWT) | Get current user's booked seats |

## Request and Response Examples

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "username": "ash",
  "email": "ash@example.com",
  "password": "secret123"
}
```

Success:

```json
{
  "message": "User registered successfully",
  "userId": 1
}
```

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "ash@example.com",
  "password": "secret123"
}
```

Success:

```json
{
  "token": "<jwt>",
  "user": {
    "id": 1,
    "username": "ash",
    "email": "ash@example.com"
  }
}
```

### Book Seat (Protected)

```http
POST /booking/book
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "seatId": 3
}
```

Success:

```json
{
  "message": "Seat booked successfully",
  "seatId": 3,
  "bookedBy": "ash"
}
```

## Authentication Flow

1. User registers via /auth/register.
2. User logs in via /auth/login and receives a JWT.
3. Frontend stores token and sends it as Authorization: Bearer <token>.
4. verifyToken middleware validates token and injects payload into req.user.
5. Protected routes use req.user for authorization and booking ownership.

## Concurrency and Data Integrity

- Booking endpoints use a transaction + FOR UPDATE row lock before update.
- This prevents race conditions where multiple users attempt to book the same seat at the same time.
- If seat is already booked, API returns a conflict response.

## Legacy Compatibility

The original endpoint PUT /:id/:name remains active and unchanged in backend logic to satisfy backward compatibility requirements. The frontend uses the new authenticated flow, but legacy integrations still work.

## Available Scripts

- npm run dev: run server in watch mode
- node index.mjs: run server normally

## Troubleshooting

### /seats returns 500 in production

- Verify DB_URL is set correctly in Render.
- Ensure db/init.sql has been executed on production database.
- Check service logs for PostgreSQL auth/connection errors.

### Auth endpoints return 404 in production

- Ensure correct branch is deployed.
- Clear build cache and redeploy.
- Confirm service points to this repository.

### JWT errors on protected routes

- Ensure JWT_SECRET is set.
- Ensure client sends Authorization header as Bearer token.

## Security Notes

- Never commit .env.
- Rotate DB credentials and JWT secret if exposed.
- Use long random JWT_SECRET in production.
