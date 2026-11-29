"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getProducts } from "@/lib/products";
import { stripe } from "@/lib/stripe";

// Runs on our server when a "Buy" button is clicked.
export async function createCheckoutSession(formData: FormData) {
  const priceId = formData.get("priceId");

  // The browser only tells us WHICH item was clicked. We check that it's one of
  // our own products, so nobody can send a different price in a hand-made request.
  const products = await getProducts();
  const product = products.find((p) => p.priceId === priceId);

  if (!product) {
    throw new Error("Unknown product");
  }

  // The address of our own site (e.g. http://localhost:3000), so Stripe knows where to send people back.
  const origin = (await headers()).get("origin") ?? "http://localhost:3000";

  // Ask Stripe to create a payment page for this one item.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: product.priceId, quantity: 1 }],
    // Stripe replaces {CHECKOUT_SESSION_ID} with this payment's real ID,
    // so the success page can look the payment up.
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/`,
  });

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL");
  }

  // Send the browser to Stripe's payment page.
  redirect(session.url);
}
