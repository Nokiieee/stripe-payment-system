// The cart, kept in the browser's localStorage so it survives a page refresh.
// Only Client Components use this file: localStorage doesn't exist on the server.

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY, type CartItem } from "@/lib/cart";

const STORAGE_KEY = "cart";
const EMPTY_CART: CartItem[] = [];

// Components that are showing the cart. We call them after every change.
const listeners = new Set<() => void>();

// React asks for the cart on every render. We only parse the saved text again
// when it changed, so React gets the very same array back and doesn't re-render.
let savedText: string | null = null;
let savedCart: CartItem[] = EMPTY_CART;

function readCart(): CartItem[] {
  const text = localStorage.getItem(STORAGE_KEY);

  if (text !== savedText) {
    savedText = text;
    savedCart = parseCart(text);
  }
  return savedCart;
}

function parseCart(text: string | null): CartItem[] {
  if (!text) return EMPTY_CART;
  try {
    const value: unknown = JSON.parse(text);
    return Array.isArray(value) ? value : EMPTY_CART;
  } catch {
    // Not valid JSON (someone edited it by hand): start with an empty cart.
    return EMPTY_CART;
  }
}

function saveCart(cart: CartItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // The "storage" event fires when ANOTHER tab changes localStorage,
  // so a cart open in two tabs stays the same in both.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Gives a component the current cart, and re-renders it when the cart changes.
// On the server (while preparing the page) the cart is always empty;
// the real cart shows as soon as the page loads in the browser.
export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, readCart, () => EMPTY_CART);
}

// Sets how many of one item are in the cart. 0 or less removes it.
export function setQuantity(priceId: string, quantity: number) {
  const cart = readCart();
  const capped = Math.min(quantity, MAX_QUANTITY);

  if (capped < 1) {
    saveCart(cart.filter((item) => item.priceId !== priceId));
  } else if (cart.some((item) => item.priceId === priceId)) {
    saveCart(
      cart.map((item) =>
        item.priceId === priceId ? { ...item, quantity: capped } : item,
      ),
    );
  } else {
    saveCart([...cart, { priceId, quantity: capped }]);
  }
}

export function addToCart(priceId: string) {
  const current =
    readCart().find((item) => item.priceId === priceId)?.quantity ?? 0;
  setQuantity(priceId, current + 1);
}

export function clearCart() {
  saveCart(EMPTY_CART);
}
