/**
 * Pure financial math functions matching Excel's FV and RATE behavior.
 */

const MAX_ITERATIONS = 100
const RATE_TOLERANCE = 1e-12

/**
 * Computes Excel-compatible Future Value: `FV(rate, nper, pmt, pv, type)`.
 * Solves `fv = -pv * (1 + r)^n - pmt * (1 + r * type) * (((1 + r)^n - 1) / r)`.
 */
export function calculateFutureValue(
  rate: number,
  nper: number,
  pmt: number,
  pv: number,
  type: 0 | 1 = 0,
): number {
  if (
    !Number.isFinite(rate) ||
    !Number.isFinite(nper) ||
    !Number.isFinite(pmt) ||
    !Number.isFinite(pv) ||
    nper < 0 ||
    rate <= -1
  ) {
    return Number.NaN
  }

  if (nper === 0) {
    return -pv
  }

  if (Math.abs(rate) < 1e-12) {
    return -pv - pmt * nper
  }

  const compound = Math.pow(1 + rate, nper)
  if (!Number.isFinite(compound)) {
    return Number.NaN
  }

  return -pv * compound - pmt * (1 + rate * type) * ((compound - 1) / rate)
}

/**
 * Annuity present-value factor `((1 - (1 + r)^(-n)) / r)` with Taylor expansion near r = 0
 * to avoid catastrophic cancellation.
 */
function annuityFactor(rate: number, nper: number): { value: number; derivative: number } {
  if (Math.abs(rate) < 1e-7) {
    const n = nper
    // Series expansion of (1 - (1+r)^(-n)) / r around r = 0:
    // n - n*(n+1)/2 * r + n*(n+1)*(n+2)/6 * r^2 - n*(n+1)*(n+2)*(n+3)/24 * r^3
    const c0 = n
    const c1 = -(n * (n + 1)) / 2
    const c2 = (n * (n + 1) * (n + 2)) / 6
    const c3 = -(n * (n + 1) * (n + 2) * (n + 3)) / 24

    const value = c0 + rate * (c1 + rate * (c2 + rate * c3))
    const derivative = c1 + rate * (2 * c2 + 3 * rate * c3)
    return { value, derivative }
  }

  const invFactor = Math.pow(1 + rate, -nper)
  const value = (1 - invFactor) / rate
  const derivative = (nper * (invFactor / (1 + rate)) * rate - (1 - invFactor)) / (rate * rate)
  return { value, derivative }
}

/**
 * Computes Excel-compatible `RATE(nper, pmt, pv)` for ordinary annuities (type = 0).
 * Solves `pv + pmt * ((1 - (1 + r)^(-nper)) / r) = 0` for `r > -1`.
 *
 * Returns `null` when inputs cannot produce a valid rate (e.g., non-positive cash price,
 * non-positive installment amount, nper < 1, or non-finite values).
 */
export function calculateRate(nper: number, pmt: number, pv: number): number | null {
  if (!Number.isFinite(nper) || !Number.isFinite(pmt) || !Number.isFinite(pv)) {
    return null
  }

  if (nper < 1 || pv <= 0 || pmt >= 0) {
    return null
  }

  const payment = -pmt

  if (nper === 1) {
    return payment / pv - 1
  }

  const totalPaid = payment * nper
  if (Math.abs(totalPaid - pv) <= RATE_TOLERANCE * Math.max(1, pv)) {
    return 0
  }

  // f(r) = payment * annuityFactor(r, nper) - pv
  // Strictly decreasing in r for r > -1 when payment > 0 and nper >= 2.
  const evaluate = (r: number) => {
    const { value, derivative } = annuityFactor(r, nper)
    return {
      f: payment * value - pv,
      df: payment * derivative,
    }
  }

  // Establish bracket [low, high] where f(low) > 0 and f(high) < 0
  let low = totalPaid > pv ? 0 : -0.999999
  let high = totalPaid > pv ? 0.1 : 0

  if (totalPaid > pv) {
    while (evaluate(high).f > 0 && high < 1e6) {
      low = high
      high *= 2
    }
  } else {
    // Negative implied rate (installment total is less than cash price)
    let fLow = evaluate(low).f
    while (fLow < 0 && low > -0.999999999) {
      low = -1 + (1 + low) * 0.1
      fLow = evaluate(low).f
    }
  }

  if (evaluate(low).f < 0 || evaluate(high).f > 0) {
    return null
  }

  let r = (low + high) / 2

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const { f, df } = evaluate(r)

    if (Math.abs(f) <= RATE_TOLERANCE * Math.max(1, pv)) {
      return r
    }

    if (f > 0) {
      low = r
    } else {
      high = r
    }

    // Safeguarded Newton-Raphson step; fallback to bisection if step leaves bracket
    let next = Number.NaN
    if (Number.isFinite(df) && Math.abs(df) > 1e-18) {
      next = r - f / df
    }

    if (!Number.isFinite(next) || next <= low || next >= high) {
      next = (low + high) / 2
    }

    if (Math.abs(next - r) <= RATE_TOLERANCE * Math.max(1, Math.abs(next))) {
      return next
    }

    r = next
  }

  return (low + high) / 2
}
