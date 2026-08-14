import Link from 'next/link'
import { readPublicSiteSettings } from '@/features/site-settings/public-data'
import { resolveCommercialActions } from '@/features/site-settings/public-commercial-experience'

export const dynamic = 'force-dynamic'

export default async function ContactPage() {
  const settings = await readPublicSiteSettings()
  const actions = resolveCommercialActions(settings)
  const name = settings.businessName ?? 'Sypec'

  return (
    <main className="mx-auto max-w-5xl px-5 py-14">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-700">Contacto</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">
        Hablemos de tu próxima obra.
      </h1>
      {settings.companyCopy ? (
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{settings.companyCopy}</p>
      ) : null}
      <section className="mt-10 grid gap-5 sm:grid-cols-2">
        {settings.address || settings.city ? (
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-950">Ubicación</h2>
            <p className="mt-3 text-slate-600">
              {[settings.address, settings.city].filter(Boolean).join(', ')}
            </p>
          </article>
        ) : null}
        {settings.businessHours ? (
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-950">Horarios</h2>
            <p className="mt-3 text-slate-600">{settings.businessHours}</p>
          </article>
        ) : null}
      </section>
      {actions.hasContactMethod ? (
        <section className="mt-5 rounded-3xl bg-brand-900 p-7 text-white">
          <h2 className="text-2xl font-bold">Consultá con {name}</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {actions.quoteHref ? (
              <a
                href={actions.quoteHref}
                className="rounded-full bg-white px-5 py-3 font-semibold text-brand-900"
              >
                WhatsApp
              </a>
            ) : null}
            {(settings.phones ?? []).map((phone) => (
              <a
                key={phone}
                href={`tel:${phone}`}
                className="rounded-full border border-brand-100 px-5 py-3 font-semibold"
              >
                {phone}
              </a>
            ))}
            {actions.contactLinks.map((link, index) => (
              <a
                key={link}
                href={link}
                className="rounded-full border border-brand-100 px-5 py-3 font-semibold"
              >
                Enlace de contacto {index + 1}
              </a>
            ))}
          </div>
        </section>
      ) : (
        <p className="mt-8 rounded-3xl border border-dashed border-slate-300 p-6 text-slate-600">
          Estamos actualizando nuestros canales de contacto. Volvé a consultar pronto.
        </p>
      )}
      <Link
        href={actions.catalogHref}
        className="mt-8 inline-flex font-semibold text-brand-700 hover:text-brand-900"
      >
        Ver materiales disponibles
      </Link>
    </main>
  )
}
