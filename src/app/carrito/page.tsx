import { CartSummary } from "@/features/cart/cart-summary";

export default function CartPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-black text-slate-950">Carrito</h1>
      <div className="mt-8">
        <CartSummary />
      </div>
    </main>
  );
}
