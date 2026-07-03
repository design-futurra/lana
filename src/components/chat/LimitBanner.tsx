import type { PlanId } from '../../lib/plans'
import { AlertTriangleIcon } from '../icons'

interface Props {
  plan: PlanId
  resetLabel: string
  onPrimary: () => void
  onWait: () => void
}

export default function LimitBanner({ plan, resetLabel, onPrimary, onWait }: Props) {
  const isPro = plan === 'pro'

  return (
    <div
      className={`flex flex-col gap-3 rounded-lg border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
        isPro ? 'border-[#c7d2fe] bg-[#eef2ff]' : 'border-[#e5e5e5] bg-[#fafafa]'
      }`}
      role="alert"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <AlertTriangleIcon className={`mt-0.5 shrink-0 ${isPro ? 'text-[#4f46e5]' : 'text-[#737373]'}`} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#0a0a0a]">
            {isPro ? (
              <>
                You&rsquo;ve reached your daily Pro limit. Upgrade to Power to continue now, or wait until reset at{' '}
                {resetLabel}.
              </>
            ) : (
              <>
                You&rsquo;ve reached today&rsquo;s usage limit. Your limit resets at {resetLabel}. Need more capacity?
                Contact support.
              </>
            )}
          </p>
          <p className="mt-1 text-xs font-medium text-[#737373]">Resets at {resetLabel}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
        <button
          onClick={onPrimary}
          className="h-9 whitespace-nowrap rounded-lg bg-[#4f46e5] px-4 text-sm font-medium text-white transition-colors hover:bg-[#433bd6]"
        >
          {isPro ? 'Upgrade to Power' : 'Contact support'}
        </button>
        <button
          onClick={onWait}
          className="h-9 whitespace-nowrap rounded-lg px-4 text-sm font-medium text-[#404040] transition-colors hover:bg-black/5"
        >
          Wait until reset
        </button>
      </div>
    </div>
  )
}
