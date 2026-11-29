import { cacheLife } from "next/cache";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";

// The shape our page needs. Stripe's own objects have many more fields.
export type Product = {
  id: string;
  name: string;
  description: string | null;
  priceId: string;
  amount: number; // in cents: 500 means $5.00
  formattedPrice: string; // e.g. "$5.00"
};

// Reads the products from the Stripe Dashboard.
// "use cache" keeps the result for a while, so we don't call Stripe on every visit.
// cacheLife("minutes") means a change in the dashboard shows up within about a minute.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");

  const { data } = await stripe.products.list({
    active: true,
    // Without "expand", default_price is only an ID. With it, we get the full price.
    expand: ["data.default_price"],
    limit: 10,
  });

  const products: Product[] = [];

  for (const product of data) {
    const price = product.default_price as Stripe.Price | null;

    // Skip products we can't sell with a one-time payment.
    if (!price || price.type !== "one_time" || price.unit_amount === null) {
      continue;
    }

    products.push({
      id: product.id,
      name: product.name,
      description: product.description,
      priceId: price.id,
      amount: price.unit_amount,
      formattedPrice: formatPrice(price.unit_amount, price.currency),
    });
  }

  // Cheapest first.
  return products.sort((a, b) => a.amount - b.amount);
}

// Turns Stripe's cents into text: formatPrice(1200, "usd") gives "$12.00".
export function formatPrice(amountInCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amountInCents / 100);
}
