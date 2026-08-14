export type OriginHeaders = { origin: string | null; host: string | null }

export function isSameOrigin({ origin, host }: OriginHeaders) {
  if (!origin || !host) return false

  try {
    const parsed = new URL(origin)
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.origin === origin &&
      parsed.host === host.toLowerCase()
    )
  } catch {
    return false
  }
}

export function assertSameOrigin(headers: OriginHeaders) {
  if (!isSameOrigin(headers)) throw new Error('Invalid request origin')
}
