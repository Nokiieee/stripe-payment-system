import { io } from "next/cache";
import Stripe from "stripe";
import { formatPrice } from "@/lib/format";
import { stripe } from "@/lib/stripe";

export type Order = {
  sessionId: string;
  email: string | null;
  total: string; // e.g. "$12.00"
  items: { id: string; name: string; quantity: number; total: string }[];
};

// Asks Stripe for one Checkout Session and turns it into an Order.
// Returns null if it isn't a real, paid payment.
// Not cached: every payment is different, and we want its live status.
// Used by the success page (app/success/page.tsx) and the webhook (app/api/webhooks/stripe/route.ts).
export async function getPaidOrder(sessionId: string): Promise<Order | null> {
  // Tells Next.js that a live call to Stripe follows, so it never runs this
  // while preparing pages ahead of time. Without it, Next.js stops on the
  // Stripe library reading the clock (Date.now()). During a real request
  // (a page visit or a webhook) it does nothing.
  await io();

  let session: Stripe.Checkout.Session;

  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, {
      // Without "expand", the session doesn't include what was bought.
      expand: ["line_items"],
    });
  } catch (error) {
    // Stripe answers "no such session" when the ID is made up or mistyped.
    if (error instanceof Stripe.errors.StripeInvalidRequestError) {
      return null;
    }
    // Anything else (wrong API key, Stripe is down) is a real problem: show the error.
    throw error;
  }

  if (session.payment_status !== "paid") {
    return null;
  }

  return {
    sessionId: session.id,
    email: session.customer_details?.email ?? null,
    total: formatPrice(session.amount_total ?? 0, session.currency ?? "usd"),
    items: (session.line_items?.data ?? []).map((item) => ({
      id: item.id,
      name: item.description ?? "Item",
      quantity: item.quantity ?? 1,
      total: formatPrice(item.amount_total, item.currency),
    })),
  };
}
