import type { CartItem } from "./cart-types";

export function getCartItemSubtotal(item: Pick<CartItem, "price" | "quantity">) {
  return item.price * item.quantity;
}

export function getCartTotal(items: Pick<CartItem, "price" | "quantity">[]) {
  return items.reduce((total, item) => total + getCartItemSubtotal(item), 0);
}

export function getCartCount(items: Pick<CartItem, "quantity">[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}
