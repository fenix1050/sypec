import { describe, expect, it } from 'vitest'
import { getCartItemImage } from '@/features/cart/cart-item-image'

describe('cart item image presentation', () => {
  it('keeps an available image with its product-specific alternative text', () => {
    expect(
      getCartItemImage({
        slug: 'mezcladora-industrial',
        imageUrl: 'https://storage.example/mezcladora.webp',
        imageAlt: 'Mezcladora industrial naranja',
      })
    ).toEqual({
      url: 'https://storage.example/mezcladora.webp',
      alt: 'Mezcladora industrial naranja',
      fallbackLabel: 'Ref.: mezcladora-industrial',
    })
  })

  it('uses the product reference when no image is available', () => {
    expect(
      getCartItemImage({
        slug: 'guante-de-obra',
        imageUrl: null,
        imageAlt: 'Guante de obra',
      })
    ).toEqual({
      url: null,
      alt: 'Guante de obra',
      fallbackLabel: 'Ref.: guante-de-obra',
    })
  })
})
