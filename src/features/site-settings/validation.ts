import { z } from 'zod'

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[1-9]\d{7,14}$/)
const contactLinkSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => new URL(value).protocol === 'https:')
const optionalText = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((value) => value || undefined)

export const siteSettingsInputSchema = z.object({
  businessName: z.string().trim().min(1).max(120),
  whatsappPhone: phoneSchema,
  address: optionalText,
  city: optionalText,
  businessHours: optionalText,
  companyCopy: optionalText,
  phones: z
    .array(phoneSchema)
    .max(5)
    .optional()
    .transform((value) => (value?.length ? value : undefined)),
  contactLinks: z
    .array(contactLinkSchema)
    .max(5)
    .optional()
    .transform((value) => (value?.length ? value : undefined)),
})

export type SiteSettingsInput = z.infer<typeof siteSettingsInputSchema>

export function validateSiteSettings(input: SiteSettingsInput) {
  return siteSettingsInputSchema.parse(input)
}
