import Stripe from "stripe";

// The secret key lives in .env.local. It has no NEXT_PUBLIC_ prefix,
// so Next.js never sends it to the browser.
const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  throw new Error(
    "Missing STRIPE_SECRET_KEY. Add your Stripe test secret key to .env.local and restart `npm run dev`.",
  );
}

// One Stripe client, shared by all our server code.
export const stripe = new Stripe(secretKey);
