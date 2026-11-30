"use client";

import { addToCart, useCart } from "@/app/cart-store";
import { MAX_QUANTITY } from "@/lib/cart";

// The "Add to cart" button on each item. It runs only in the browser:
// nothing is sent to the server until you click "Checkout" in the cart.
export function AddToCartButton({ priceId }: { priceId: string }) {
  const quantity =
    useCart().find((item) => item.priceId === priceId)?.quantity ?? 0;
  const full = quantity >= MAX_QUANTITY;

  let label = "Add to cart";
  if (full) label = `Limit reached (${MAX_QUANTITY})`;
  else if (quantity > 0) label = `Add another (${quantity} in cart)`;

  return (
    <button
      type="button"
      onClick={() => addToCart(priceId)}
      disabled={full}
      className="h-11 w-full rounded-full bg-foreground font-medium text-background transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {label}
    </button>
  );
}
