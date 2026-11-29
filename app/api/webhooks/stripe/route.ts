import Stripe from "stripe";
import { getPaidOrder } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

// Stripe sends a POST request here whenever something happens in your account,
// like a finished checkout. Locally, the Stripe CLI forwards those requests to us.
export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error(
      "Missing STRIPE_WEBHOOK_SECRET. Add the whsec_... value from `stripe listen` to .env.local and restart `npm run dev`.",
    );
    return new Response("Webhook secret not configured", { status: 500 });
  }

  // The signature is checked against the exact text Stripe sent,
  // so we read the body as raw text, not as JSON.
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  // Prove the request really came from Stripe. Without this, anyone could
  // send us a fake "payment completed" message.
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
      console.warn(`Webhook rejected: ${error.message}`);
      return new Response("Invalid signature", { status: 400 });
    }
    throw error;
  }

  switch (event.type) {
    case "checkout.session.completed": {
      // The event includes the session but not what was bought,
      // so we look the order up the same way the success page does.
      const order = await getPaidOrder(event.data.object.id);

      if (!order) {
        console.log(
          `Checkout finished but not paid yet: ${event.data.object.id}`,
        );
        break;
      }

      const items = order.items
        .map((item) => `${item.name} × ${item.quantity}`)
        .join(", ");
      // This is where a real shop would save the order, send an email, etc.
      console.log(
        `Payment received: ${items}, ${order.total}, ${order.email ?? "no email"}`,
      );
      break;
    }

    default:
      // Stripe sends many kinds of events. We only act on the one above.
      console.log(`Ignored event: ${event.type}`);
  }

  // Tell Stripe we got it. Any other answer makes Stripe try again later.
  return new Response(null, { status: 200 });
}
