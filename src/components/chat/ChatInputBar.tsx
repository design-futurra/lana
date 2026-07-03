import type { KeyboardEvent } from 'react'
import type { PlanId } from '../../lib/plans'
import { ArrowUpIcon, MicIcon, PlusIcon } from '../icons'

interface Props {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  limitReached: boolean
  plan: PlanId
  resetLabel: string
  onOpenLimitModal: () => void
}

export default function ChatInputBar({ value, onChange, onSend, limitReached, plan, resetLabel, onOpenLimitModal }: Props) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        className={`flex min-h-[56px] w-full items-center gap-1 rounded-full border bg-white px-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors ${
          limitReached ? 'border-[#e5e5e5] bg-[#fafafa]' : 'border-[#e5e5e5]'
        }`}
      >
        <button
          onClick={limitReached ? onOpenLimitModal : undefined}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
            limitReached ? 'text-[#a3a3a3] hover:bg-[#f0f0f0]' : 'text-[#737373] hover:bg-[#f5f5f5]'
          }`}
          aria-label="Attach"
        >
          <PlusIcon />
        </button>

        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          readOnly={limitReached}
          placeholder={limitReached ? `Daily limit reached. Resets at ${resetLabel}` : 'Message unify.ai...'}
          onFocus={limitReached ? onOpenLimitModal : undefined}
          className={`min-w-0 flex-1 border-none bg-transparent py-2 text-base leading-6 outline-none ${
            limitReached ? 'cursor-not-allowed text-[#a3a3a3] placeholder:text-[#a3a3a3]' : 'text-[#0a0a0a] placeholder:text-[#737373]'
          }`}
        />

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={limitReached ? onOpenLimitModal : undefined}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              limitReached ? 'text-[#a3a3a3] hover:bg-[#f0f0f0]' : 'text-[#737373] hover:bg-[#f5f5f5]'
            }`}
            aria-label="Voice message"
          >
            <MicIcon />
          </button>
          <button
            onClick={onSend}
            disabled={limitReached || !value.trim()}
            className={`flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white transition-colors ${
              limitReached || !value.trim() ? 'cursor-not-allowed opacity-40' : 'hover:bg-[#333]'
            }`}
            aria-label="Send"
          >
            <ArrowUpIcon />
          </button>
        </div>
      </div>

      {limitReached && (
        <button
          onClick={onOpenLimitModal}
          className="text-xs font-medium text-[#4f46e5] hover:underline"
        >
          {plan === 'pro' ? 'Upgrade to continue' : 'Contact support'}
        </button>
      )}
    </div>
  )
}
