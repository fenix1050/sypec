import type { Metadata } from 'next'
import Link from 'next/link'
import { CartLink } from '@/features/cart/cart-link'
import { publicNavigation } from '@/features/site-settings/public-commercial-experience'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sypec',
  description: 'Catálogo y pedidos para Paraguay',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-PY">
      <body>
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
          <nav
            className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-4"
            aria-label="Navegación principal"
          >
            <Link href="/" className="text-xl font-black tracking-tight text-brand-900">
              Sypec
            </Link>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-slate-700">
              {publicNavigation.map((item) =>
                item.href === '/carrito' ? (
                  <CartLink key={item.href} className="hover:text-brand-700" />
                ) : (
                  <Link key={item.href} href={item.href} className="hover:text-brand-700">
                    {item.label}
                  </Link>
                )
              )}
            </div>
          </nav>
        </header>
        {children}
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-slate-600">
            <p>Sypec | Materiales confiables para construir.</p>
            <Link href="/contacto" className="font-semibold text-brand-700 hover:text-brand-900">
              Consultar disponibilidad
            </Link>
          </div>
        </footer>
      </body>
    </html>
  )
}
