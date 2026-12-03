/**
 * Locale-aware formatting and parsing helpers (pt-BR / BRL).
 */

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats a numeric value as Brazilian Real (`R$ 0,00`).
 */
export function formatCurrencyBRL(value: number): string {
  if (!Number.isFinite(value)) {
    return 'R$ 0,00'
  }
  const normalized = Math.abs(value) < 0.005 ? 0 : value
  return brlFormatter.format(normalized)
}

/**
 * Formats a signed BRL value (`+R$ 10,00` or `−R$ 3,50`).
 */
export function formatSignedCurrencyBRL(value: number): string {
  if (!Number.isFinite(value)) {
    return 'R$ 0,00'
  }
  if (Math.abs(value) < 0.005) {
    return brlFormatter.format(0)
  }
  const absFormatted = brlFormatter.format(Math.abs(value))
  return value > 0 ? `+${absFormatted}` : `−${absFormatted}`
}

/**
 * Formats a decimal rate (e.g. `0.02405796` -> `2,4058%`).
 * Returns `'—'` when `decimalValue` is `null` or non-finite.
 */
export function formatPercent(
  decimalValue: number | null,
  minDigits = 2,
  maxDigits = 4,
): string {
  if (decimalValue === null || !Number.isFinite(decimalValue)) {
    return '—'
  }

  const pct = decimalValue * 100
  const normalized = Math.abs(pct) < 1e-9 ? 0 : pct

  return `${new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  }).format(normalized)}%`
}

/**
 * Formats a raw number for unfocused input display in pt-BR.
 */
export function formatInputNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) {
    return ''
  }
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/**
 * Parses user-typed currency, percent, or integer strings supporting both `,` and `.`
 * decimal separators (e.g. `"1.250,50"`, `"391,97"`, `"391.97"`).
 */
export function parseLocaleNumber(
  raw: string,
  mode: 'currency' | 'percent' | 'integer',
): number {
  const cleaned = raw.trim().replace(/[^\d.,-]/g, '')
  if (!cleaned || cleaned === '-' || cleaned === '.' || cleaned === ',') {
    return 0
  }

  if (mode === 'integer') {
    const digitsOnly = cleaned.replace(/[^\d]/g, '')
    if (!digitsOnly) {
      return 0
    }
    const parsedInt = Number.parseInt(digitsOnly, 10)
    return Number.isFinite(parsedInt) ? Math.max(0, parsedInt) : 0
  }

  const lastComma = cleaned.lastIndexOf(',')
  const lastDot = cleaned.lastIndexOf('.')
  let normalized = cleaned

  if (lastComma !== -1 && lastDot !== -1) {
    // Whichever appears last is the decimal separator; the other is thousands grouping
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.')
    } else {
      normalized = cleaned.replace(/,/g, '')
    }
  } else if (lastComma !== -1) {
    // Only comma present -> decimal separator
    normalized = cleaned.replace(',', '.')
  } else if (lastDot !== -1) {
    // Only dots present: if multiple dots, treat as thousands separators
    const dotCount = (cleaned.match(/\./g) ?? []).length
    if (dotCount > 1) {
      normalized = cleaned.replace(/\./g, '')
    }
  }

  const parsed = Number.parseFloat(normalized)
  if (!Number.isFinite(parsed)) {
    return 0
  }
  return Math.max(0, parsed)
}
