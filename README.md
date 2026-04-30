# Padel E-commerce

A standalone Next.js 14/15 e-commerce project for premium padel gear.

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- shadcn/ui
- Drizzle ORM
- Vercel Postgres (@neondatabase/serverless)
- Stripe (@stripe/stripe-js for client, stripe for server)
- GraphQL Request (for Blink integration)
- Zod for validation

## Setup Instructions

1. **Clone or initialize the project**
   - This project is set up in the `padel` directory.

2. **Install dependencies**
   ```bash
   npm install
   ```
   Note: If you encounter peer dependency issues with React 19, use:
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Environment Variables**
   - Copy `.env.example` to `.env.local`
   - Fill in the required values:
     - `DATABASE_URL`: Your Vercel Postgres connection string
     - `STRIPE_SECRET_KEY`: Stripe secret key
     - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe publishable key
     - `BLINK_API_KEY`: Blink API key
     - `BLINK_WALLET_ID`: Blink wallet ID

4. **Database Setup**
   - The project uses Drizzle ORM with Vercel Postgres.
   - Run migrations if needed: `npx drizzle-kit push`

5. **Run the development server**
   ```bash
   npm run dev
   ```
   - Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `src/app/`: Next.js App Router pages
- `src/lib/`: Database configuration and utilities
- `src/app/api/checkout/`: Secure API proxy for payments
- `drizzle.config.ts`: Drizzle configuration

## Architecture Notes

- All API keys are handled server-side only.
- Functional components with explicit client/server boundaries.
- Minimal UI focused on architecture readiness.
- TypeScript strict mode enabled.

## Deployment

Deploy to Vercel for optimal integration with Vercel Postgres.