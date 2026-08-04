import { loginAdmin } from '@/features/admin/actions'

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-5 py-12">
      <form
        action={loginAdmin}
        className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-700">
          Administración
        </p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">Ingresar</h1>
        <LoginError searchParams={searchParams} />
        <div className="mt-6 grid gap-4">
          <input
            name="username"
            required
            placeholder="Usuario"
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <input
            name="password"
            required
            type="password"
            placeholder="Contraseña"
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <button className="rounded-full bg-brand-700 px-5 py-3 font-semibold text-white">
            Entrar
          </button>
        </div>
      </form>
    </main>
  )
}

async function LoginError({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams
  if (params.error !== 'invalid') return null
  return (
    <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">Credenciales inválidas.</p>
  )
}
