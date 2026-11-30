// Cart rules shared by the browser (app/cart-store.ts, app/cart.tsx)
// and the server (app/actions.ts). No Stripe import, so the browser can load it.

// One line in the cart. We only keep the price ID and how many.
// Names and prices always come from Stripe, never from the cart.
export type CartItem = {
  priceId: string;
  quantity: number;
};

// The most of one item a buyer can put in the cart.
export const MAX_QUANTITY = 10;
