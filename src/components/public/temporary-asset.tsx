'use client'

/* eslint-disable @next/next/no-img-element -- local placeholders need a runtime error fallback. */
import { useState } from 'react'
import { resolveTemporaryAsset } from '@/features/site-settings/public-commercial-experience'

type TemporaryAssetProps = {
  alt: string
  src?: string
}

export function TemporaryAsset({ alt, src }: TemporaryAssetProps) {
  const [unavailable, setUnavailable] = useState(false)
  const asset = resolveTemporaryAsset(unavailable ? undefined : src)

  if (!asset.src) {
    return <p className="p-8 text-center text-sm font-semibold text-brand-100">{asset.fallback}</p>
  }

  return (
    <img
      src={asset.src}
      alt={alt}
      className="h-full w-full object-cover"
      onError={() => setUnavailable(true)}
    />
  )
}
