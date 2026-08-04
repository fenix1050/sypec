import { CheckoutForm } from '@/features/orders/checkout-form'

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl font-black text-slate-950">Confirmar pedido</h1>
      <p className="mt-3 text-slate-600">
        El pedido se guarda y se abre WhatsApp con el mensaje listo para enviar.
      </p>
      <div className="mt-8">
        <CheckoutForm />
      </div>
    </main>
  )
}
