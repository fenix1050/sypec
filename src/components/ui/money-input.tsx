'use client'

import { useState, type ComponentProps } from 'react'
import { formatGs } from '@/utils/currency'

type MoneyInputProps = Pick<
  ComponentProps<'input'>,
  'name' | 'required' | 'placeholder' | 'defaultValue' | 'className'
>

function formatMoneyInputValue(value: MoneyInputProps['defaultValue']) {
  const digits = String(value ?? '').replace(/\D/g, '')

  return digits ? formatGs(Number(digits)) : ''
}

export function MoneyInput({ defaultValue, ...props }: MoneyInputProps) {
  const [displayValue, setDisplayValue] = useState(() => formatMoneyInputValue(defaultValue))

  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={(event) => setDisplayValue(formatMoneyInputValue(event.target.value))}
    />
  )
}
