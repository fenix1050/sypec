## Exploration: site-redesign

### Current State

The public site is a minimal server-rendered catalog: the root route presents one catalog CTA, a sales-assistance panel, and three newest products. The global layout provides only product, cart, and admin navigation plus a text-only footer. `/productos` renders a flat alphabetical product grid; although categories exist in Prisma and product cards display their category name, neither the homepage nor catalog uses category-first navigation.

The app already has a responsive Tailwind visual baseline, a green `brand` token scale, server-side Prisma queries, product image records, and WhatsApp order handoff. It has no public company/contact route or reusable public-site shell. `SiteSetting` currently holds only business name and WhatsApp/order data, so address, city, and hours described in the source spec are not represented by the active schema. Product-image UI is also not yet wired into the current public cards.

### Affected Areas

- `src/app/page.tsx` — replace the minimal homepage with an original commercial landing composition and category-oriented catalog entry.
- `src/app/layout.tsx` — evolve the public navigation and footer; preserve separate admin access behavior.
- `src/app/productos/page.tsx` — add category-led discovery while retaining product listing access.
- `src/features/catalog/product-list.tsx` and `src/features/catalog/product-card.tsx` — adapt the current generic product grid to the redesigned public presentation without moving pricing logic into UI.
- `src/components/ui/` — appropriate location for reusable presentational public-site primitives such as navigation, CTA, section, and placeholder-media components.
- `src/lib/db/prisma.ts`, `prisma/schema.prisma`, and site-settings/admin flows — only if company/contact data needs configurable persistence beyond the currently available name and WhatsApp phone.
- `src/app/globals.css` and `tailwind.config.ts` — establish the original visual system and responsive layout tokens.
- `tests/` — add unit coverage only for any new pure mapping or presentation-selection logic; current public components have no coverage.

### Approaches

1. **Composition-only public redesign** — Build an original commercial homepage from existing product/category data, existing brand colors, replaceable local placeholder media, and a static/company-contact content configuration in the presentation layer.
   - Pros: Delivers the requested first version quickly; does not require a migration; keeps the existing ordering and WhatsApp flow intact.
   - Cons: Company/contact details are duplicated or temporary; future editing requires code changes; public contact information cannot fully come from settings.
   - Effort: Medium

2. **Redesign with editable company/contact settings** — Build the public experience and extend `SiteSetting` plus its admin editing flow for address, city, hours, company copy, and contact links.
   - Pros: Makes public company/contact content operationally maintainable; aligns the implementation with the existing site-settings specification; avoids hard-coded production business data.
   - Cons: Adds schema migration, validation, admin UI, and test scope; likely increases review size beyond the 400-line budget and needs a delivery decision before apply.
   - Effort: High

### Recommendation

Start with the composition-only public redesign, but define a small typed public-content boundary so temporary company/contact copy and media can be replaced without rewriting page structure. Use the existing Category model to query active categories ordered by `sortOrder`, give category discovery equal visual weight to product exploration, and expose paired CTAs: catalog exploration and WhatsApp/contact quotation. Keep all visuals original: use local abstract/product-context placeholder assets with explicit replacement names, never reference or reproduce Casarino branding, copy, imagery, or layout assets.

The proposal should explicitly scope company and contact as first-version public content only; services, projects, brands, and distributors remain out of scope. If stakeholders require admin-editable address/hours before launch, split settings persistence into a separate work unit or resolve the 400-line review risk before implementation.

### Risks

- The current `SiteSetting` schema cannot supply full address, city, or business-hours content, despite the source specification describing those fields; implementation must not silently claim settings-backed footer data without a migration.
- The existing product cards do not render `ProductImage` records, so the redesign needs intentionally replaceable temporary media rather than assuming a ready product-image pipeline.
- A broad redesign across layout, homepage, catalog, reusable UI, and settings can exceed the 400-line review budget; under `ask-on-risk`, implementation must pause for a delivery-slicing decision if the forecast is high.
- Public navigation must keep cart and order paths reachable and must not expose protected admin controls as part of the commercial experience.

### Ready for Proposal

Yes — propose an original public commercial homepage, category-first catalog entry, company/contact content, paired exploration and quotation CTAs, and replaceable temporary visual assets. Confirm whether company/contact details may be temporary presentation content for v1 or must be admin-editable before proposal scope is finalized.
