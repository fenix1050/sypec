import Link from 'next/link'
import { redirect } from 'next/navigation'
import { logoutAdmin } from '@/features/admin/actions'
import { getCurrentAdminUser } from '@/lib/auth/admin'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentAdminUser()
  if (!user) redirect('/admin/login')

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 flex flex-col gap-4 rounded-3xl bg-slate-950 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Panel</p>
          <h1 className="text-2xl font-black">Administración Sypec</h1>
        </div>
        <div className="flex items-center gap-4 text-sm font-semibold">
          {user.role === 'ADMIN' ? <Link href="/admin">Resumen</Link> : null}
          {user.role === 'ADMIN' ? <Link href="/admin/users">Usuarios</Link> : null}
          {user.role === 'ADMIN' ? <Link href="/admin/settings">Configuración</Link> : null}
          <Link href="/admin/products">Productos</Link>
          <form action={logoutAdmin}>
            <button className="rounded-full bg-white px-4 py-2 text-slate-950">Salir</button>
          </form>
        </div>
      </div>
      {children}
    </main>
  )
}
