import { useState } from 'react'
import DemoControls from '../components/DemoControls'
import ChatInputBar from '../components/chat/ChatInputBar'
import LimitBanner from '../components/chat/LimitBanner'
import NavigationMenu from '../components/chat/NavigationMenu'
import Sidebar from '../components/chat/Sidebar'
import AtLimitModal from '../components/modals/AtLimitModal'
import Toast from '../components/Toast'
import { useUsageLimit } from '../hooks/useUsageLimit'
import { formatResetTime } from '../lib/plans'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const SEED_MESSAGES: Message[] = [
  { id: 'seed-1', role: 'user', content: 'Help me write an essay' },
  {
    id: 'seed-2',
    role: 'assistant',
    content:
      "I'd be happy to help. What is the essay topic, and do you have any requirements?\n\nPlease tell me:\n- Topic or prompt\n- Length (e.g., 500 words, 1000 words, 5 paragraphs)\n- Academic level (middle school, high school, college, etc.)\n- Formatting style (MLA, APA, Chicago, or none)\n- Any specific points, sources, or arguments to include",
  },
]

function MessageBubble({ message }: { message: Message }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[600px] whitespace-pre-line rounded-lg bg-[#f5f5f5] px-3 py-2 text-base text-[#171717]">
          {message.content}
        </div>
      </div>
    )
  }
  return <div className="max-w-[600px] whitespace-pre-line text-base text-[#171717]">{message.content}</div>
}

export default function ChatPage() {
  const usage = useUsageLimit()
  const [messages, setMessages] = useState<Message[]>(SEED_MESSAGES)
  const [input, setInput] = useState('')

  const resetLabel = usage.resetAt ? formatResetTime(usage.resetAt) : ''

  const handleSend = () => {
    if (!input.trim()) return
    const ok = usage.attemptSend()
    if (!ok) return // 429 — action is not retried, banner + modal already surfaced by the hook

    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', content: input.trim() }
    setMessages(m => [...m, userMessage])
    setInput('')

    window.setTimeout(() => {
      setMessages(m => [...m, { id: crypto.randomUUID(), role: 'assistant', content: 'Got it — working on that now.' }])
    }, 600)
  }

  const handleContactSupport = () => {
    window.open('mailto:support@unify.ai?subject=Power%20plan%20support', '_blank')
  }

  return (
    <div className="flex h-screen w-full bg-white text-[#0a0a0a]">
      <Sidebar plan={usage.plan} period={usage.period} onUpgradeClick={usage.openLimitModal} />

      <div className="flex min-w-0 flex-1 flex-col">
        <NavigationMenu plan={usage.plan} onUpgradeClick={usage.openLimitModal} />

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-4">
          <div className="mx-auto flex w-full max-w-[756px] flex-1 flex-col gap-4">
            {messages.map(message => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {usage.bannerVisible && usage.limitReached && (
              <LimitBanner
                plan={usage.plan}
                resetLabel={resetLabel}
                onPrimary={usage.plan === 'pro' ? usage.openLimitModal : handleContactSupport}
                onWait={usage.closeModal}
              />
            )}
          </div>
        </div>

        <div className="flex justify-center border-t border-[#f0f0f0] px-6 py-4">
          <div className="w-full max-w-[756px]">
            <ChatInputBar
              value={input}
              onChange={setInput}
              onSend={handleSend}
              limitReached={usage.limitReached}
              plan={usage.plan}
              resetLabel={resetLabel}
              onOpenLimitModal={usage.openLimitModal}
            />
          </div>
        </div>
      </div>

      <AtLimitModal
        mode={usage.modal}
        plan={usage.plan}
        period={usage.period}
        resetLabel={resetLabel}
        onClose={usage.closeModal}
        onUpgrade={() => usage.upgradeToPower()}
        onTryAgain={() => usage.upgradeToPower()}
        onUpdatePayment={usage.fixPaymentAndRetry}
        onContinueChatting={usage.closeModal}
        onContactSupport={handleContactSupport}
      />

      {usage.resetToast && (
        <Toast message="Your daily limit has reset. You can continue now." onDismiss={usage.dismissResetToast} />
      )}

      <DemoControls usage={usage} />
    </div>
  )
}
