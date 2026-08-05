export type SecurityHeader = {
  key: string
  value: string
}

export function securityHeaders(nodeEnv?: string): SecurityHeader[]
