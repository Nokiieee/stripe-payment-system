"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MAX_QUANTITY, type CartItem } from "@/lib/cart";
import { getProducts } from "@/lib/products";
import { stripe } from "@/lib/stripe";

// Runs on our server when "Checkout" is clicked in the cart (app/cart.tsx).
export async function createCheckoutSession(cart: CartItem[]) {
  // The cart comes from the browser, so we don't trust it: anyone can send a
  // hand-made request. The TypeScript type isn't checked at runtime either,
  // so we check every line ourselves.
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new Error("Your cart is empty");
  }

  const products = await getProducts();
  const seen = new Set<string>();

  const lineItems = cart.map((item) => {
    // Only price IDs of our own products from Stripe, each one only once.
    const product = products.find((p) => p.priceId === item?.priceId);
    if (!product || seen.has(product.priceId)) {
      throw new Error("Unknown product in cart");
    }
    seen.add(product.priceId);

    // A whole number from 1 to MAX_QUANTITY.
    const { quantity } = item;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new Error("Invalid quantity in cart");
    }

    // No price here: Stripe looks it up from the price ID and works out the total.
    return { price: product.priceId, quantity };
  });

  // The address of our own site (e.g. http://localhost:3000), so Stripe knows where to send people back.
  const origin = (await headers()).get("origin") ?? "http://localhost:3000";

  // Ask Stripe to create ONE payment page for everything in the cart.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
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
