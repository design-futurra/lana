import type { PlanId } from '../../lib/plans'
import { ChevronDownIcon, GemIcon } from '../icons'

interface Props {
  plan: PlanId
  onUpgradeClick: () => void
}

export default function NavigationMenu({ plan, onUpgradeClick }: Props) {
  return (
    <div className="flex h-[68px] items-center justify-between gap-3 border-b border-[#f0f0f0] px-6 py-4">
      <button className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-[#f5f5f5]">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#d4d4d4] bg-white">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" fill="#10a37f" />
            <path d="M9 5.5A1.75 1.75 0 0 1 10.75 7.25v2a1.75 1.75 0 0 1-3.5 0v-2A1.75 1.75 0 0 1 9 5.5Z" fill="white" />
            <path d="M5.5 12A3.5 3.5 0 0 1 9 10.5h0A3.5 3.5 0 0 1 12.5 14H5.5Z" fill="white" />
          </svg>
        </div>
        <span className="text-sm font-medium text-[#404040]">OpenAI GPT-5.5</span>
        <ChevronDownIcon className="text-[#737373]" />
      </button>

      {plan === 'pro' ? (
        <button
          onClick={onUpgradeClick}
          className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-[#e0e7ff] px-4 text-sm font-medium text-[#4f46e5] transition-colors hover:bg-[#d3dcfd]"
        >
          <GemIcon />
          Get Power
        </button>
      ) : (
        <div className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-[#e0e7ff] px-4 text-sm font-medium text-[#4f46e5]">
          <GemIcon />
          Power plan
        </div>
      )}
    </div>
  )
}
