import { AddToCartButton } from "@/app/add-to-cart-button";
import { Cart } from "@/app/cart";
import { getProducts } from "@/lib/products";

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-6 py-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Shop</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Add items to your cart, then pay for all of them at once on
          Stripe&apos;s secure checkout page.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">
          No products yet. Add some in the Stripe Dashboard (test mode).
        </p>
      ) : (
        <>
          <ul className="grid gap-6 sm:grid-cols-3">
            {products.map((product) => (
              <li
                key={product.id}
                className="flex flex-col gap-4 rounded-2xl border border-black/10 p-6 dark:border-white/15"
              >
                <div className="flex flex-1 flex-col gap-1">
                  <h2 className="text-lg font-medium">{product.name}</h2>
                  {product.description && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {product.description}
                    </p>
                  )}
                </div>
                <p className="text-2xl font-semibold">
                  {product.formattedPrice}
                </p>
                <AddToCartButton priceId={product.priceId} />
              </li>
            ))}
          </ul>

          {/* The cart needs the products to show names and prices. */}
          <Cart products={products} />
        </>
      )}
    </main>
  );
}
