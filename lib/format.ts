// Turns Stripe's cents into text: formatPrice(1200, "usd") gives "$12.00".
// This file has no Stripe import, so the server and the browser
// (the cart in app/cart.tsx) can both use it.
export function formatPrice(amountInCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amountInCents / 100);
}
