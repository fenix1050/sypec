export type PricedOrderItem = {
  productId: string
  name: string
  unitPrice: number
  quantity: number
}

export function calculateOrderTotal(items: Array<Pick<PricedOrderItem, 'unitPrice' | 'quantity'>>) {
  return items.reduce((total, item) => total + item.unitPrice * item.quantity, 0)
}
