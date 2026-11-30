"use client";

import { useEffect } from "react";
import { clearCart } from "@/app/cart-store";

// Empties the cart once the payment is confirmed. It shows nothing.
// It's only on the "Thank you!" page, so cancelling at Stripe keeps your cart.
export function ClearCart() {
  useEffect(() => {
    clearCart();
  }, []);

  return null;
}
