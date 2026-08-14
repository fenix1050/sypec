'use client'

/* eslint-disable @next/next/no-img-element -- legacy image hosts are intentionally unrestricted. */
import { useState } from 'react'

type PublicProductImageProps = {
  alt: string
  className?: string
  url?: string
}

export function PublicProductImage({ alt, className, url }: PublicProductImageProps) {
  const [unavailable, setUnavailable] = useState(!url)

  if (unavailable || !url) {
    return (
      <div className={className} role="img" aria-label={`Imagen no disponible: ${alt}`}>
        Imagen no disponible
      </div>
    )
  }

  return <img src={url} alt={alt} className={className} onError={() => setUnavailable(true)} />
}
