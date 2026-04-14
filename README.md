# Book My Ticket

A full-stack seat booking app with JWT authentication, PostgreSQL persistence, and Docker support. Users can register, log in, book seats securely, and view their own bookings, while legacy booking support remains available for backward compatibility.

## Tech Stack

- Node.js (ESM)
- Express 5
- PostgreSQL (`pg` pool)
- JWT (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- Vanilla HTML + Tailwind CSS (CDN)
- Docker + Docker Compose

## Setup (Local, Without Docker)

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create environment file from example:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, you can use:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Update `.env` values for your local PostgreSQL (especially `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`).
5. Create the database and run initialization script:

   ```bash
   psql -U postgres -d sql_class_2_db -f db/init.sql
   ```

6. Start the server:

   ```bash
   node index.mjs
   ```

7. Open the app:

   ```
   http://localhost:8080
   ```

## Setup (Docker)

1. Create `.env` from example and update `JWT_SECRET`:

   ```bash
   cp .env.example .env
   ```

2. Start full stack:

   ```bash
   docker compose up --build
   ```

3. Open app:

   ```
   http://localhost:8080
   ```

## API Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | / | No | Frontend UI |
| GET | /seats | No | All seats |
| PUT | /:id/:name | No | Book seat (legacy) |
| POST | /auth/register | No | Register user |
| POST | /auth/login | No | Login and get JWT |
| POST | /booking/book | Yes (JWT) | Book seat (authenticated) |
| GET | /booking/my-bookings | Yes (JWT) | Get bookings for logged-in user |

## Auth Flow

- User registers via `/auth/register` and logs in via `/auth/login`.
- Login returns a JWT token that must be sent as `Authorization: Bearer <token>`.
- Protected endpoints validate this token and use decoded user details from it.

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| PORT | Server port | 8080 |
| DB_HOST | PostgreSQL host | db |
| DB_PORT | PostgreSQL port | 5432 |
| DB_USER | PostgreSQL username | postgres |
| DB_PASSWORD | PostgreSQL password | postgres |
| DB_NAME | PostgreSQL database name | sql_class_2_db |
| JWT_SECRET | Secret key for signing/verifying JWTs | your_super_secret_key_change_this |

## Useful Scripts

- `npm run dev` - Run server in watch mode
- `node index.mjs` - Run server normally
