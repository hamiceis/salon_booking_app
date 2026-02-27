# Salon Booking System - Backend

This is the backend API for the Salon Booking System, built with **Fastify**, **TypeScript**, **Drizzle ORM**, and **PostgreSQL**.

## 🛠️ Tech Stack

- **Framework**: [Fastify](https://www.fastify.io/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: PostgreSQL
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Validation**: [Zod](https://zod.dev/)
- **Payments**: [Stripe](https://stripe.com/)
- **Websockets**: [Socket.io](https://socket.io/)

## 🚀 Getting Started

### Prerequisites

- Node.js (v20+)
- pnpm
- PostgreSQL (running locally or via Docker)

### Installation

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Configure Environment Variables:
   Copy `.env.example` to `.env` and fill in the values.

   ```bash
   cp .env.example .env
   ```

   **Required Variables:**
   - `DATABASE_URL`: Connection string for PostgreSQL
   - `JWT_SECRET`: Secret key for signing tokens
   - `STRIPE_SECRET_KEY`: Stripe Secret Key
   - `STRIPE_WEBHOOK_SECRET`: Stripe Webhook Secret
   - `FRONTEND_URL`: URL of the frontend application (for CORS and redirects)

### Database Setup

Run the migrations to set up your database schema:

```bash
# Generate migrations
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Seed the database (optional)
pnpm db:seed
```

> **Note**: If running Postgres via docker-compose (as defined in `docker-compose.yml`), it binds to port `5434` to avoid conflicts. Ensure your `DATABASE_URL` in `.env` uses `5434` instead of the default `5432`.

### Running the Server

**Development Mode:**

```bash
pnpm dev
```

Server runs on `http://localhost:3000` by default.

**Production Build (powered by tsup):**

```bash
pnpm build
pnpm start
```

## 📡 API Endpoints

The API is structured into the following modules. Documentation is available via Swagger at `/docs` when the server is running.

### Auth (`/api/auth`)

- `POST /register`: Create a new user account
- `POST /login`: Authenticate user
- `POST /logout`: Clear session
- `GET /me`: Get current user profile

### Bookings (`/api/bookings`)

- Manage appointments and schedules.
- Support for server-side pagination and optimized indexed queries.

### Payments (`/api/payments`)

- Handle Stripe checkout sessions and webhooks.
- Dynamic booking fee calculation per service.

### Reports (`/api/reports`)

- Admin dashboard statistics and reporting.

## 📂 Project Structure

```
backend/
├── src/
│   ├── config/         # Environment configuration
│   ├── modules/        # Feature modules (Auth, Bookings, etc.)
│   ├── shared/         # Shared utilities and types
│   ├── app.ts          # App configuration
│   └── server.ts       # Entry point
├── drizzle/            # Database migrations
└── seed.ts             # Database seeder
```

## 🔒 Security

- **CORS**: Configured to restrict access to `FRONTEND_URL` in production.
- **Cookies**: HttpOnly, Secure (in production), and SameSite policies applied.
- **Validation**: Strict input validation using Zod.
