import type { UsageLimit } from '../hooks/useUsageLimit'
import { PERIOD_LABEL, planLabel, type BillingPeriod } from '../lib/plans'

export default function DemoControls({ usage }: { usage: UsageLimit }) {
  return (
    <div className="fixed bottom-4 left-4 z-40 w-60 rounded-xl border border-[#e5e5e5] bg-white/95 p-3 text-xs shadow-lg backdrop-blur">
      <p className="mb-2 flex items-center gap-1.5 font-semibold text-[#171717]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4f46e5]" />
        Demo controls
      </p>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[#737373]">Plan</span>
          <span className="font-medium text-[#171717]">{planLabel(usage.plan)}</span>
        </div>

        <label className="flex items-center justify-between gap-2">
          <span className="text-[#737373]">Pro billing period</span>
          <select
            value={usage.period}
            onChange={e => usage.setPeriod(e.target.value as BillingPeriod)}
            disabled={usage.plan !== 'pro'}
            className="rounded-md border border-[#e5e5e5] px-1 py-0.5 text-[#171717] disabled:opacity-40"
          >
            {(Object.keys(PERIOD_LABEL) as BillingPeriod[]).map(p => (
              <option key={p} value={p}>
                {PERIOD_LABEL[p]}
              </option>
            ))}
          </select>
        </label>

        <button
          onClick={usage.simulateHitLimit}
          disabled={usage.limitReached}
          className="h-8 rounded-lg bg-[#171717] font-medium text-white transition-colors hover:bg-[#333] disabled:opacity-40"
        >
          Simulate: hit daily limit
        </button>

        <label className="flex items-center gap-2 text-[#737373]">
          <input
            type="checkbox"
            checked={usage.failNextUpgrade}
            onChange={e => usage.setFailNextUpgrade(e.target.checked)}
          />
          Simulate payment failure
        </label>

        <button
          onClick={usage.resetDemo}
          className="h-8 rounded-lg border border-[#e5e5e5] font-medium text-[#404040] transition-colors hover:bg-[#f5f5f5]"
        >
          Reset demo
        </button>
      </div>
    </div>
  )
}
