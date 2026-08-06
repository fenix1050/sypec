export type ProductRemovalMode = 'delete' | 'deactivate'

export function resolveProductRemovalMode(orderItemCount: number): ProductRemovalMode {
  return orderItemCount > 0 ? 'deactivate' : 'delete'
}
