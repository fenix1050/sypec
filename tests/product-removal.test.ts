import { describe, expect, it } from 'vitest'
import { resolveProductRemovalMode } from '@/features/admin/product-removal'

describe('resolveProductRemovalMode', () => {
  it('hard deletes products without order history', () => {
    expect(resolveProductRemovalMode(0)).toBe('delete')
  })

  it('deactivates products with order history', () => {
    expect(resolveProductRemovalMode(1)).toBe('deactivate')
    expect(resolveProductRemovalMode(12)).toBe('deactivate')
  })
})
