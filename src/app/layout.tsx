import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sypec',
  description: 'Catálogo y pedidos para Paraguay',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-PY">
      <body>
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link href="/" className="text-xl font-black tracking-tight text-brand-900">
              Sypec
            </Link>
            <div className="flex items-center gap-4 text-sm font-semibold text-slate-700">
              <Link href="/productos">Productos</Link>
              <Link href="/carrito">Carrito</Link>
              <Link href="/admin">Administración</Link>
            </div>
          </nav>
        </header>
        {children}
        <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-slate-500">
          Sypec Paraguay
        </footer>
      </body>
    </html>
  )
}
