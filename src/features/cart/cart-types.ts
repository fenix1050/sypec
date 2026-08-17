export type CartProduct = {
  id: string
  name: string
  slug: string
  price: number
  imageUrl: string | null
  imageAlt: string
}

export type CartItem = CartProduct & {
  quantity: number
}
