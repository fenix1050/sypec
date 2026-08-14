import { saveSiteSettings } from './actions'

type SettingsManagementProps = {
  settings: {
    businessName: string
    whatsappPhone: string
    address: string | null
    city: string | null
    businessHours: string | null
    companyCopy: string | null
    phones: unknown
    contactLinks: unknown
  }
}

function textLines(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string').join('\n')
    : ''
}

export function SettingsManagement({ settings }: SettingsManagementProps) {
  return (
    <section className="max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-950">Datos del sitio</h2>
      <form action={saveSiteSettings} className="mt-5 grid gap-4">
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Nombre comercial
          <input
            name="businessName"
            required
            defaultValue={settings.businessName}
            className="rounded-lg border p-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          WhatsApp
          <input
            name="whatsappPhone"
            required
            defaultValue={settings.whatsappPhone}
            className="rounded-lg border p-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Dirección
          <input
            name="address"
            defaultValue={settings.address ?? ''}
            className="rounded-lg border p-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Ciudad
          <input name="city" defaultValue={settings.city ?? ''} className="rounded-lg border p-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Horario
          <input
            name="businessHours"
            defaultValue={settings.businessHours ?? ''}
            className="rounded-lg border p-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Descripción
          <textarea
            name="companyCopy"
            defaultValue={settings.companyCopy ?? ''}
            className="rounded-lg border p-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Teléfonos adicionales, uno por línea
          <textarea
            name="phones"
            defaultValue={textLines(settings.phones)}
            className="rounded-lg border p-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-slate-700">
          Enlaces de contacto HTTPS, uno por línea
          <textarea
            name="contactLinks"
            defaultValue={textLines(settings.contactLinks)}
            className="rounded-lg border p-2"
          />
        </label>
        <button className="w-fit rounded-full bg-slate-950 px-4 py-2 font-semibold text-white">
          Guardar
        </button>
      </form>
    </section>
  )
}
