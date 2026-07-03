import { useEffect } from 'react'
import { CheckIcon } from './icons'

interface Props {
  message: string
  onDismiss: () => void
  durationMs?: number
}

export default function Toast({ message, onDismiss, durationMs = 4000 }: Props) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, durationMs)
    return () => window.clearTimeout(id)
  }, [onDismiss, durationMs])

  return (
    <div className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#e5e5e5] bg-[#171717] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
      <CheckIcon className="shrink-0 text-[#4ade80]" />
      {message}
    </div>
  )
}
