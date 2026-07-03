export type PlanId = 'pro' | 'power'
export type BillingPeriod = '2w' | '4w' | '12w'

export const TOKEN_LIMITS: Record<PlanId, number> = {
  pro: 300_000,
  power: 3_000_000,
}

export const PLAN_PRICING: Record<PlanId, Record<BillingPeriod, number>> = {
  pro: { '2w': 19.99, '4w': 29.99, '12w': 59.99 },
  power: { '2w': 59.99, '4w': 89.99, '12w': 179.99 },
}

export const PERIOD_WEEKS: Record<BillingPeriod, number> = {
  '2w': 2,
  '4w': 4,
  '12w': 12,
}

export const PERIOD_LABEL: Record<BillingPeriod, string> = {
  '2w': '2 weeks',
  '4w': '4 weeks',
  '12w': '12 weeks',
}

export function planLabel(plan: PlanId): string {
  return plan === 'pro' ? 'Pro' : 'Power'
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`
}

export function formatTokens(tokens: number): string {
  return tokens.toLocaleString('en-US')
}

export function formatResetTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function nextChargeDate(period: BillingPeriod, from: Date = new Date()): string {
  const date = new Date(from)
  date.setDate(date.getDate() + PERIOD_WEEKS[period] * 7)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
