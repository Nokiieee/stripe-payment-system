import Link from "next/link";
import { Suspense } from "react";
import { getPaidOrder } from "@/lib/orders";
import { ClearCart } from "@/app/success/clear-cart";

// Stripe sends the browser here after paying: /success?session_id=cs_test_...
// (the success_url in app/actions.ts).
export default function SuccessPage({ searchParams }: PageProps<"/success">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-6 py-20 text-center">
      {/* The order depends on the address, so it can't be prepared ahead of time.
          Suspense shows the fallback while we ask Stripe. */}
      <Suspense
        fallback={
          <p className="text-zinc-600 dark:text-zinc-400">
            Checking your payment…
          </p>
        }
      >
        <OrderDetails searchParams={searchParams} />
      </Suspense>

      <Link href="/" className="font-medium underline underline-offset-4">
        Back to the shop
      </Link>
    </main>
  );
}

async function OrderDetails({
  searchParams,
}: Pick<PageProps<"/success">, "searchParams">) {
  const { session_id } = await searchParams;
  const order =
    typeof session_id === "string" ? await getPaidOrder(session_id) : null;

  if (!order) {
    return (
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Payment not found
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          We couldn&apos;t confirm a completed payment for this page.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      {/* The payment is confirmed, so the cart can be emptied. */}
      <ClearCart />

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Thank you!</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Your payment{order.email && <> from {order.email}</>} went through.
        </p>
      </div>

      <ul className="flex flex-col gap-2 rounded-2xl border border-black/10 p-6 text-left dark:border-white/15">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{item.total}</span>
          </li>
        ))}
        <li className="mt-2 flex justify-between gap-4 border-t border-black/10 pt-4 font-semibold dark:border-white/15">
          <span>Total paid</span>
          <span>{order.total}</span>
        </li>
      </ul>
    </div>
  );
}
