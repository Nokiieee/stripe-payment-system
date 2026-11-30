"use client";

import { useEffect } from "react";
import { useFormStatus } from "react-dom";

// The cart's "Checkout" button. It must sit inside a <form>: useFormStatus reads that form's state.
export function CheckoutButton() {
  // "pending" is true from the click until the browser leaves for Stripe.
  const { pending } = useFormStatus();

  // If you press the browser's back button on Stripe's page, the browser may restore
  // this page exactly as you left it, still saying "Redirecting…". Reload it instead.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <button
      type="submit"
      disabled={pending}
      className="h-11 w-full rounded-full bg-foreground font-medium text-background transition-opacity hover:opacity-80 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Redirecting…" : "Checkout"}
    </button>
  );
}
