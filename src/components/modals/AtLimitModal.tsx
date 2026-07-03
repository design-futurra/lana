import type { ModalMode } from '../../hooks/useUsageLimit'
import { PERIOD_LABEL, type BillingPeriod, type PlanId } from '../../lib/plans'
import { AlertTriangleIcon, CheckIcon, GemIcon, SpinnerIcon } from '../icons'
import ModalShell from './ModalShell'
import PowerPlanCard from './PowerPlanCard'

interface Props {
  mode: ModalMode
  plan: PlanId
  period: BillingPeriod
  resetLabel: string
  onClose: () => void
  onUpgrade: () => void
  onTryAgain: () => void
  onUpdatePayment: () => void
  onContinueChatting: () => void
  onContactSupport: () => void
}

export default function AtLimitModal({
  mode,
  plan,
  period,
  resetLabel,
  onClose,
  onUpgrade,
  onTryAgain,
  onUpdatePayment,
  onContinueChatting,
  onContactSupport,
}: Props) {
  if (!mode) return null

  if (mode === 'upgrading') {
    return (
      <ModalShell>
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <SpinnerIcon className="text-[#4f46e5]" />
          <p className="text-sm font-medium text-[#404040]">Upgrading to Power&hellip;</p>
        </div>
      </ModalShell>
    )
  }

  if (mode === 'success') {
    return (
      <ModalShell onClose={onContinueChatting}>
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2ff] text-[#4f46e5]">
            <CheckIcon className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#0a0a0a]">You&rsquo;re on Power now</h2>
            <p className="mt-1.5 text-sm text-[#525252]">
              Your daily limit is now 10x higher. You can continue generating.
            </p>
          </div>
          <button
            onClick={onContinueChatting}
            className="mt-2 h-10 w-full rounded-lg bg-[#4f46e5] text-sm font-medium text-white transition-colors hover:bg-[#433bd6]"
          >
            Continue chatting
          </button>
        </div>
      </ModalShell>
    )
  }

  if (mode === 'failed') {
    return (
      <ModalShell onClose={onClose}>
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangleIcon />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#0a0a0a]">Upgrade failed</h2>
            <p className="mt-1.5 text-sm text-[#525252]">
              We couldn&rsquo;t upgrade your plan. Please try again or use another payment method.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <button
              onClick={onTryAgain}
              className="h-10 w-full rounded-lg bg-[#4f46e5] text-sm font-medium text-white transition-colors hover:bg-[#433bd6]"
            >
              Try again
            </button>
            <button
              onClick={onUpdatePayment}
              className="h-10 w-full rounded-lg border border-[#e5e5e5] text-sm font-medium text-[#171717] transition-colors hover:bg-[#f5f5f5]"
            >
              Update payment method
            </button>
            <button
              onClick={onClose}
              className="h-10 w-full rounded-lg text-sm font-medium text-[#404040] transition-colors hover:bg-black/5"
            >
              Wait until reset
            </button>
          </div>
        </div>
      </ModalShell>
    )
  }

  // mode is 'at-limit' | 'manual-upsell' from here on
  const isLimitTriggered = mode === 'at-limit'

  if (plan === 'power') {
    return (
      <ModalShell onClose={onClose}>
        <div className="flex flex-col gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fafafa] text-[#404040]">
            <AlertTriangleIcon />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#0a0a0a]">Daily limit reached</h2>
            <p className="mt-1.5 text-sm text-[#525252]">
              You&rsquo;ve reached your Power usage limit for today. Your limit resets at {resetLabel}.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={onContactSupport}
              className="h-10 w-full rounded-lg border border-[#e5e5e5] text-sm font-medium text-[#171717] transition-colors hover:bg-[#f5f5f5]"
            >
              Contact support
            </button>
            <button
              onClick={onClose}
              className="h-10 w-full rounded-lg text-sm font-medium text-[#404040] transition-colors hover:bg-black/5"
            >
              Back to chat
            </button>
          </div>
        </div>
      </ModalShell>
    )
  }

  // plan === 'pro'
  return (
    <ModalShell onClose={onClose} widthClassName="max-w-[480px]">
      <div className="flex flex-col gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eef2ff] text-[#4f46e5]">
          <GemIcon />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#0a0a0a]">
            {isLimitTriggered ? 'Daily limit reached' : 'Upgrade to Power'}
          </h2>
          <p className="mt-1.5 text-sm text-[#525252]">
            {isLimitTriggered
              ? "You've used your daily Pro limit. Upgrade to Power to continue generating without waiting."
              : 'Upgrade any time to unlock more daily usage, longer chats, and priority access.'}
          </p>
        </div>

        <div className="rounded-lg border border-[#c7d2fe] bg-[#eef2ff] px-3 py-2.5 text-sm font-semibold text-[#4f46e5]">
          Get 10x more daily usage
        </div>

        <div className="flex flex-col gap-1 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#737373]">Current plan</span>
            <span className="font-medium text-[#171717]">Pro &middot; {PERIOD_LABEL[period]}</span>
          </div>
          {isLimitTriggered && (
            <div className="flex items-center justify-between">
              <span className="text-[#737373]">Reset time</span>
              <span className="font-medium text-[#171717]">Resets at {resetLabel}</span>
            </div>
          )}
        </div>

        <PowerPlanCard period={period} />

        <div className="flex flex-col gap-2">
          <button
            onClick={onUpgrade}
            className="h-11 w-full rounded-lg bg-[#4f46e5] text-sm font-medium text-white transition-colors hover:bg-[#433bd6]"
          >
            Upgrade to Power
          </button>
          <button
            onClick={onClose}
            className="h-10 w-full rounded-lg text-sm font-medium text-[#404040] transition-colors hover:bg-black/5"
          >
            {isLimitTriggered ? 'Wait until reset' : 'Maybe later'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
