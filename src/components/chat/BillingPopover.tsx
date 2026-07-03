import { formatPrice, nextChargeDate, PERIOD_LABEL, planLabel, PLAN_PRICING, type BillingPeriod, type PlanId } from '../../lib/plans'
import { CheckIcon } from '../icons'

const UNLOCKED_FEATURES = ['10x more daily usage', 'Priority access', 'More image generations', 'More Deep Research runs']

interface Props {
  plan: PlanId
  period: BillingPeriod
  onUpgradeClick: () => void
}

export default function BillingPopover({ plan, period, onUpgradeClick }: Props) {
  const price = PLAN_PRICING[plan][period]

  return (
    <div className="w-64 rounded-xl border border-[#e5e5e5] bg-white p-3 shadow-lg">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#a3a3a3]">Plan &amp; billing</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-[#171717]">{planLabel(plan)} plan</span>
        <span className="text-sm font-medium text-[#404040]">
          {formatPrice(price)} / {PERIOD_LABEL[period]}
        </span>
      </div>
      <p className="mt-1 text-xs text-[#737373]">Next charge {nextChargeDate(period)}</p>

      {plan === 'power' ? (
        <ul className="mt-3 flex flex-col gap-1.5 border-t border-[#f0f0f0] pt-3">
          {UNLOCKED_FEATURES.map(item => (
            <li key={item} className="flex items-center gap-2 text-xs text-[#171717]">
              <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[#4f46e5]" />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <button
          onClick={onUpgradeClick}
          className="mt-3 h-9 w-full rounded-lg bg-[#e0e7ff] text-sm font-medium text-[#4f46e5] transition-colors hover:bg-[#d3dcfd]"
        >
          Upgrade to Power
        </button>
      )}
    </div>
  )
}
