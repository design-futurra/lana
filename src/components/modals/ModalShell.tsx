import type { ReactNode } from 'react'
import { CloseIcon } from '../icons'

interface Props {
  onClose?: () => void
  children: ReactNode
  widthClassName?: string
}

export default function ModalShell({ onClose, children, widthClassName = 'max-w-[440px]' }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`relative max-h-[90vh] w-full ${widthClassName} overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl`}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full text-[#737373] transition-colors hover:bg-[#f5f5f5]"
          >
            <CloseIcon />
          </button>
        )}
        {children}
      </div>
    </div>
  )
}
