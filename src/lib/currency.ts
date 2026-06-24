const BASE_URL = "https://api.frankfurter.app"

// Cache rates for 1 hour to avoid hammering the API
const rateCache = new Map<string, { rate: number; ts: number }>()

export async function getExchangeRate(from: string, to: string): Promise<number> {
  if (from === to) return 1

  const key = `${from}-${to}`
  const cached = rateCache.get(key)
  if (cached && Date.now() - cached.ts < 60 * 60 * 1000) return cached.rate

  const res = await fetch(`${BASE_URL}/latest?from=${from}&to=${to}`)
  if (!res.ok) throw new Error(`Currency API error: ${res.status}`)
  const data = await res.json()
  const rate: number = data.rates[to]
  rateCache.set(key, { rate, ts: Date.now() })
  return rate
}

export function formatAmount(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
