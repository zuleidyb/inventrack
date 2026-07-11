# InvenTrack

A layered, fully-typed Node.js + TypeScript inventory and order management API — the core engineering problem is preventing overselling under concurrent load, solved with an atomic database-level stock check rather than application-level locking.

## Features

- **Transactional order processing** — placing an order runs as a single atomic database transaction; if stock is insufficient, the entire order fails cleanly with zero side effects, verified by a concurrency test that fires simultaneous requests against limited stock
- **Role-based access control** — JWT auth with ADMIN/CUSTOMER roles, enforced by composable middleware (`requireAuth`, `requireRole`)
- **Product catalog** with pagination, filtering (category, price range, search), and sorting, using Zod to validate and type-coerce query parameters
- **Order status state machine** — status transitions (PENDING to PAID to SHIPPED to DELIVERED) are validated against an explicit allowed-transitions table, so an order can never skip steps or move backward
- **Typed error hierarchy** — a shared `AppError` base class with subclasses like `NotFoundError`, `ConflictError`, and `ValidationError`, caught centrally by one error-handling middleware and mapped to correct HTTP status codes
- **Automated tests** (Vitest + Supertest) covering auth flows and, critically, a real concurrency stress test proving the overselling-prevention logic under simultaneous requests

## Tech Stack

**Runtime:** Node.js, TypeScript (strict mode)
**Framework:** Express 5
**Database:** PostgreSQL (Neon), Prisma ORM with the `@prisma/adapter-pg` driver adapter
**Validation:** Zod
**Auth:** JWT, bcrypt
**Testing:** Vitest, Supertest

## Architecture

Every feature follows the same layered structure:

    routes/         Wires middleware + controllers together for each endpoint
    controllers/    Thin HTTP layer - reads req, calls a service, sends res
    services/       Business logic and Zod schemas - no Express types allowed here
    middleware/     Auth, role checks, validation, async error wrapping
    errors/         A typed error hierarchy shared across the whole app

Business logic in `services/` never touches `req`/`res` directly, which keeps it testable and framework-agnostic.

## Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database - Neon or Supabase both have free tiers that work well here

### 1. Clone and install

```bash
git clone <your-repo-url>
cd inventrack
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in:

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
JWT_SECRET="a-long-random-string"
JWT_EXPIRES_IN="7d"
PORT=4001
```

### 3. Run migrations

```bash
npx prisma migrate dev
```

### 4. Start the dev server

```bash
npm run dev
```

The API runs at `http://localhost:4001`.

### 5. Run the tests

```bash
npm test
```

This includes a live concurrency test that fires simultaneous order requests against limited stock and asserts the exact number that should succeed vs. fail - the core proof that the overselling-prevention logic actually works under real race conditions.

## How it works

**Atomic overselling prevention.** Instead of reading stock, checking it in application code, and then writing a new value (which has a race-condition window between the read and the write), order creation uses a single SQL statement: `UPDATE products SET stock = stock - N WHERE id = ? AND stock >= N`. If two requests race for the last unit, only one `UPDATE` can match a row - the database itself guarantees this, with zero explicit locking or retry logic needed on the application side.

**State machine for order status.** Valid transitions are defined in an explicit lookup table (e.g. `PENDING` can only move to `PAID` or `CANCELLED`), checked before every status update, so invalid transitions like skipping straight from `PENDING` to `DELIVERED` are rejected with a clear error rather than silently allowed.

**Typed errors, one handler.** Every expected failure (not found, validation, conflict, forbidden) is a subclass of a single `AppError` base class carrying its own HTTP status code. Route handlers just `throw new NotFoundError("Product")` and never manually manage response status codes - one centralized middleware handles the mapping.

## What I'd build next

- Redis-backed seat/stock holds with automatic expiry, for a checkout flow with a time-limited reservation step
- Rate limiting on auth endpoints
- OpenAPI/Swagger documentation generated from the Zod schemas
- Docker Compose for one-command local setup
