const baselineSecurityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
]

const hstsHeader = {
  key: 'Strict-Transport-Security',
  value: 'max-age=31536000; includeSubDomains; preload',
}

export function securityHeaders(nodeEnv = process.env.NODE_ENV) {
  return nodeEnv === 'production'
    ? [...baselineSecurityHeaders, hstsHeader]
    : [...baselineSecurityHeaders]
}
