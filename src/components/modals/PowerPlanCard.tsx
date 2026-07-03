import { formatPrice, formatTokens, PERIOD_LABEL, PLAN_PRICING, TOKEN_LIMITS, type BillingPeriod } from '../../lib/plans'
import { CheckIcon } from '../icons'

const BENEFITS = [
  '10x more daily usage',
  'Longer chats',
  'More image generations',
  'More Deep Research runs',
  'Priority access',
  'Continue immediately',
]

export default function PowerPlanCard({ period }: { period: BillingPeriod }) {
  const proPrice = PLAN_PRICING.pro[period]
  const powerPrice = PLAN_PRICING.power[period]
  const periodLabel = PERIOD_LABEL[period]

  return (
    <div className="flex flex-col gap-4">
      {/* Same-period price comparison */}
      <div className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#737373]">Current</span>
          <span className="font-medium text-[#404040]">
            {periodLabel} Pro &middot; {formatPrice(proPrice)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-sm">
          <span className="text-[#4f46e5]">Upgrade</span>
          <span className="font-semibold text-[#171717]">
            {periodLabel} Power &middot; {formatPrice(powerPrice)}
          </span>
        </div>
        <p className="mt-2 text-xs font-medium text-[#737373]">Same billing period. 10x more usage.</p>
      </div>

      {/* Power plan feature card */}
      <div className="rounded-lg border border-[#c7d2fe] bg-[#eef2ff] p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[#171717]">Power</span>
          <span className="rounded-full bg-[#4f46e5] px-2.5 py-0.5 text-xs font-medium text-white">
            {formatTokens(TOKEN_LIMITS.power)} tokens / 24h
          </span>
        </div>
        <p className="mt-1 text-sm font-medium text-[#4f46e5]">10x more usage than Pro</p>
        <p className="mt-1 text-sm text-[#525252]">
          Best for heavy AI use, image generation and deep research.
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {BENEFITS.map(item => (
            <li key={item} className="flex items-center gap-2 text-sm text-[#171717]">
              <CheckIcon className="shrink-0 text-[#4f46e5]" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
