import { useState } from 'react'
import { planLabel, type BillingPeriod, type PlanId } from '../../lib/plans'
import { ChevronDownIcon } from '../icons'
import BillingPopover from './BillingPopover'

const NAV_ITEMS = ['New chat', 'Search', 'Images', 'Apps', 'Projects']
const CHAT_HISTORY = [
  'Essay writing',
  'Utility bills calculation',
  'Design of professional logo for “Text Validate”',
  'Monthly financial report',
]

interface Props {
  plan: PlanId
  period: BillingPeriod
  onUpgradeClick: () => void
}

export default function Sidebar({ plan, period, onUpgradeClick }: Props) {
  const [billingOpen, setBillingOpen] = useState(false)

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col border-r border-[#e5e5e5] bg-[#fafafa]">
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 pt-2">
        <div>
          <div className="flex h-8 items-center px-3 py-3 text-sm font-medium text-[#171717]">unify.ai</div>
          <nav className="flex flex-col">
            {NAV_ITEMS.map(item => (
              <button
                key={item}
                className="flex h-8 items-center rounded-md px-3 text-left text-sm text-[#404040] transition-colors hover:bg-black/5"
              >
                {item}
              </button>
            ))}
          </nav>
        </div>

        <div>
          <div className="px-3 py-2 text-xs font-semibold text-[#737373]">Chat history</div>
          <div className="flex flex-col gap-0.5">
            {CHAT_HISTORY.map((item, i) => (
              <button
                key={item}
                className={`truncate rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  i === 0 ? 'bg-[#f5f5f5] text-[#171717]' : 'text-[#171717] hover:bg-black/5'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-t border-[#e5e5e5] p-2">
        {billingOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setBillingOpen(false)} />
            <div className="absolute bottom-full left-2 z-20 mb-2">
              <BillingPopover
                plan={plan}
                period={period}
                onUpgradeClick={() => {
                  setBillingOpen(false)
                  onUpgradeClick()
                }}
              />
            </div>
          </>
        )}
        <button
          onClick={() => setBillingOpen(v => !v)}
          className="flex w-full items-center gap-2 rounded-md p-2 text-left transition-colors hover:bg-black/5"
        >
          <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-[#c7d2fe] to-[#4f46e5]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-[#0a0a0a]">User Name</p>
            <p className="text-xs text-[#737373]">{planLabel(plan)}</p>
          </div>
          <ChevronDownIcon className="shrink-0 text-[#a3a3a3]" />
        </button>
      </div>
    </aside>
  )
}
