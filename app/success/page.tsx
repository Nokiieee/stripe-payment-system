import Link from "next/link";

// Stripe sends the browser here after a successful payment (the success_url in app/actions.ts).
export default function SuccessPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Thank you!</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Your payment went through.
      </p>
      <Link href="/" className="font-medium underline underline-offset-4">
        Back to the shop
      </Link>
    </main>
  );
}
