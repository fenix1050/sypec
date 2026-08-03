export type PricedOrderItem = {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
};

export function calculateOrderTotal(items: PricedOrderItem[]) {
  return items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
}
