"use client";

import { createCheckoutSession } from "@/app/actions";
import { setQuantity, useCart } from "@/app/cart-store";
import { CheckoutButton } from "@/app/checkout-button";
import { MAX_QUANTITY } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";

const roundButton =
  "flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:hover:bg-white/10";

// The cart panel under the products. The page gives it the product list from
// Stripe, and the cart (from the browser) says which ones and how many.
export function Cart({ products }: { products: Product[] }) {
  const cart = useCart();

  // Match each cart line with its product. Lines whose product is no longer
  // in the Stripe Dashboard are skipped, so they're never sent to checkout.
  const lines = cart.flatMap((item) => {
    const product = products.find((p) => p.priceId === item.priceId);
    return product ? [{ ...item, product }] : [];
  });

  if (lines.length === 0) {
    return (
      <section className="flex flex-col gap-2 rounded-2xl border border-black/10 p-6 dark:border-white/15">
        <h2 className="text-lg font-medium">Your cart</h2>
        <p className="text-zinc-600 dark:text-zinc-400">Your cart is empty.</p>
      </section>
    );
  }

  // Only for showing. Stripe works out the real total from its own prices.
  const total = lines.reduce(
    (sum, line) => sum + line.product.amount * line.quantity,
    0,
  );
  const currency = lines[0].product.currency;

  // "bind" fixes the first argument of the Server Action, so the form sends
  // the cart: only price IDs and quantities, never prices.
  const checkout = createCheckoutSession.bind(
    null,
    lines.map(({ priceId, quantity }) => ({ priceId, quantity })),
  );

  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-black/10 p-6 dark:border-white/15">
      <h2 className="text-lg font-medium">Your cart</h2>

      <ul className="flex flex-col gap-4">
        {lines.map(({ priceId, quantity, product }) => (
          <li
            key={priceId}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex flex-col">
              <span className="font-medium">{product.name}</span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {product.formattedPrice} each
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity(priceId, quantity - 1)}
                  aria-label={`One less ${product.name}`}
                  className={roundButton}
                >
                  −
                </button>
                <span className="w-6 text-center tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(priceId, quantity + 1)}
                  disabled={quantity >= MAX_QUANTITY}
                  aria-label={`One more ${product.name}`}
                  className={roundButton}
                >
                  +
                </button>
              </div>

              <span className="w-20 text-right tabular-nums">
                {formatPrice(product.amount * quantity, product.currency)}
              </span>

              <button
                type="button"
                onClick={() => setQuantity(priceId, 0)}
                className="text-sm text-zinc-600 underline underline-offset-4 dark:text-zinc-400"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex justify-between border-t border-black/10 pt-4 font-semibold dark:border-white/15">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(total, currency)}</span>
      </div>

      {/* Clicking "Checkout" runs createCheckoutSession on the server with the cart. */}
      <form action={checkout}>
        <CheckoutButton />
      </form>
    </section>
  );
}
