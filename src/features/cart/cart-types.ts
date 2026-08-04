export type CartProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
};

export type CartItem = CartProduct & {
  quantity: number;
};
