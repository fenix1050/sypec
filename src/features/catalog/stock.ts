export type StockedProduct = {
  stock: number
  trackStock: boolean
}

export function applyStockDecrement(product: StockedProduct, quantity: number) {
  if (!product.trackStock) return product.stock

  const nextStock = product.stock - quantity
  if (nextStock < 0) throw new Error('Insufficient stock for product.')

  return nextStock
}

export function applyStockRestoration(product: StockedProduct, quantity: number) {
  if (!product.trackStock) return product.stock

  return product.stock + quantity
}
