import { computed, reactive } from 'vue'
import { calculateFutureValue, calculateRate } from '../utils/financialMath'

export interface CalculatorInputs {
  /** A6: Valor à vista (R$) */
  cashPrice: number
  /** B6: Nº de Parcelas (inteiro >= 1) */
  installments: number
  /** C6: Valor da Parcela (R$) */
  installmentValue: number
  /** D6 (em %): Rendimento do Investimento (% a.m., ex: 1 para 1% a.m.) */
  investmentRatePercent: number
  /** Cashback editável (% sobre o Total Parcelado, ex: 0.5 para 0,5%) */
  cashbackPercent: number
}

export type VerdictType = 'PARCELAR' | 'PAGAR À VISTA' | 'INDEFINIDO'

export interface ValidationErrors {
  cashPrice?: string
  installments?: string
  installmentValue?: string
  investmentRatePercent?: string
  cashbackPercent?: string
}

export interface CalculatorResult {
  isValid: boolean
  validationErrors: ValidationErrors
  /** A2: B6 * C6 */
  totalInstallment: number
  /** B2: A2 - A6 */
  totalInterest: number
  /** C2: RATE(B6, -C6, A6) as decimal (e.g. 0.02405796) */
  storeRateMonthly: number | null
  /** Equivalent annual compound rate `(1 + r)^12 - 1` */
  storeRateAnnual: number | null
  /** Difference: storeRateMonthly - investmentRateDecimal */
  rateSpreadMonthly: number | null
  /** D2: (cashbackPercent / 100) * A2 */
  cashbackAmount: number
  /** E2: FV(D6, B6, C6, -A6) - (A6 - A2) */
  investmentGain: number
  /** F2: E2 + D2 */
  totalInstallmentGains: number
  /** G2: E2 + D2 - B2 */
  netDifference: number
  /** H2: IF(G2 > 0, "PARCELAR", "PAGAR À VISTA") */
  verdict: VerdictType
  isZeroInterest: boolean
  isDiscountOnInstallment: boolean
}

export const DEFAULT_CALCULATOR_INPUTS: Readonly<CalculatorInputs> = {
  cashPrice: 0,
  installments: 0,
  installmentValue: 0,
  investmentRatePercent: 0,
  cashbackPercent: 0,
}

const MAX_INSTALLMENTS = 360
const MAX_MONTHLY_RATE_PERCENT = 100
const MAX_CASHBACK_PERCENT = 100

function sanitizeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback
}

/**
 * Pure evaluation of all spreadsheet formulas with full edge-case handling.
 */
export function evaluateInstallmentScenario(rawInputs: CalculatorInputs): CalculatorResult {
  const cashPrice = sanitizeNumber(rawInputs.cashPrice, 0)
  const installments = Math.floor(sanitizeNumber(rawInputs.installments, 0))
  const installmentValue = sanitizeNumber(rawInputs.installmentValue, 0)
  const investmentRatePercent = sanitizeNumber(rawInputs.investmentRatePercent, 0)
  const cashbackPercent = sanitizeNumber(rawInputs.cashbackPercent, 0)

  const validationErrors: ValidationErrors = {}

  if (cashPrice <= 0) {
    validationErrors.cashPrice = 'Informe um valor à vista maior que zero.'
  }
  if (installments < 1) {
    validationErrors.installments = 'Informe pelo menos 1 parcela.'
  } else if (installments > MAX_INSTALLMENTS) {
    validationErrors.installments = `Máximo de ${MAX_INSTALLMENTS} parcelas.`
  }
  if (installmentValue <= 0) {
    validationErrors.installmentValue = 'Informe um valor de parcela maior que zero.'
  }
  if (investmentRatePercent < 0) {
    validationErrors.investmentRatePercent = 'O rendimento não pode ser negativo.'
  } else if (investmentRatePercent > MAX_MONTHLY_RATE_PERCENT) {
    validationErrors.investmentRatePercent = `Máximo de ${MAX_MONTHLY_RATE_PERCENT}% a.m.`
  }
  if (cashbackPercent < 0) {
    validationErrors.cashbackPercent = 'O cashback não pode ser negativo.'
  } else if (cashbackPercent > MAX_CASHBACK_PERCENT) {
    validationErrors.cashbackPercent = `Máximo de ${MAX_CASHBACK_PERCENT}%.`
  }

  const isValid = Object.keys(validationErrors).length === 0

  if (!isValid) {
    return {
      isValid: false,
      validationErrors,
      totalInstallment: 0,
      totalInterest: 0,
      storeRateMonthly: null,
      storeRateAnnual: null,
      rateSpreadMonthly: null,
      cashbackAmount: 0,
      investmentGain: 0,
      totalInstallmentGains: 0,
      netDifference: 0,
      verdict: 'INDEFINIDO',
      isZeroInterest: false,
      isDiscountOnInstallment: false,
    }
  }

  // A2 = B6 * C6
  const totalInstallment = installments * installmentValue

  // B2 = A2 - A6
  const totalInterest = totalInstallment - cashPrice

  // C2 = RATE(B6, -C6, A6)
  const storeRateMonthly = calculateRate(installments, -installmentValue, cashPrice)
  const storeRateAnnual =
    storeRateMonthly !== null && storeRateMonthly > -1
      ? Math.pow(1 + storeRateMonthly, 12) - 1
      : null

  const investmentRateDecimal = investmentRatePercent / 100
  const rateSpreadMonthly =
    storeRateMonthly !== null ? storeRateMonthly - investmentRateDecimal : null

  // D2 = (cashbackPercent / 100) * A2
  const cashbackDecimal = cashbackPercent / 100
  const cashbackAmount = cashbackDecimal * totalInstallment

  // E2 = FV(D6, B6, C6, -A6) - (A6 - A2)
  const rawFv = calculateFutureValue(
    investmentRateDecimal,
    installments,
    installmentValue,
    -cashPrice,
    0,
  )
  const investmentGain = Number.isFinite(rawFv) ? rawFv - (cashPrice - totalInstallment) : 0

  // F2 = E2 + D2
  const totalInstallmentGains = investmentGain + cashbackAmount

  // G2 = E2 + D2 - B2
  const netDifference = investmentGain + cashbackAmount - totalInterest

  // H2 = IF(G2 > 0, "PARCELAR", "PAGAR À VISTA")
  const verdict: VerdictType = netDifference > 0 ? 'PARCELAR' : 'PAGAR À VISTA'

  const isZeroInterest = storeRateMonthly !== null && Math.abs(storeRateMonthly) < 1e-7
  const isDiscountOnInstallment = storeRateMonthly !== null && storeRateMonthly < -1e-7

  return {
    isValid: true,
    validationErrors,
    totalInstallment,
    totalInterest,
    storeRateMonthly,
    storeRateAnnual,
    rateSpreadMonthly,
    cashbackAmount,
    investmentGain,
    totalInstallmentGains,
    netDifference,
    verdict,
    isZeroInterest,
    isDiscountOnInstallment,
  }
}

/**
 * Reactive Vue 3 composable managing calculator inputs and real-time results.
 */
export function useInstallmentCalculator(initial?: Partial<CalculatorInputs>) {
  const inputs = reactive<CalculatorInputs>({
    ...DEFAULT_CALCULATOR_INPUTS,
    ...initial,
  })

  const result = computed<CalculatorResult>(() => evaluateInstallmentScenario(inputs))

  function clearInputs() {
    inputs.cashPrice = 0
    inputs.installments = 0
    inputs.installmentValue = 0
    inputs.investmentRatePercent = 0
    inputs.cashbackPercent = 0
  }

  function setCashbackPercent(value: number) {
    inputs.cashbackPercent = Math.max(0, sanitizeNumber(value, 0))
  }

  return {
    inputs,
    result,
    clearInputs,
    setCashbackPercent,
  }
}
