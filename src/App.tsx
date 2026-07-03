import { useState } from 'react'
import './index.css'
import VoiceRecorder, { type VoiceState } from './components/VoiceRecorder'
import ChatPage from './pages/ChatPage'

const presets = [
  {
    label: 'Help me write',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2 12.5V14h1.5l8.06-8.06-1.5-1.5L2 12.5ZM13.71 4.29a1 1 0 0 0 0-1.41L12.63 1.8a1 1 0 0 0-1.41 0L10.08 2.94l2.49 2.49 1.14-1.14Z" fill="currentColor"/>
      </svg>
    ),
  },
  {
    label: 'Generate image',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.25"/>
        <circle cx="5.5" cy="6.5" r="1" fill="currentColor"/>
        <path d="M1.5 10.5l3.5-3 3 3 2-2 3.5 3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    label: 'Summarize text',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 4h10M3 7h8M3 10h6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    label: 'Analyze data',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2 13V8h3v5H2ZM6.5 13V5h3v8H6.5ZM11 13V3h3v10H11Z" fill="currentColor"/>
      </svg>
    ),
  },
]

export default function App() {
  const [text, setText] = useState('')
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [signedIn, setSignedIn] = useState(false)

  const isVoiceActive = voiceState !== 'idle'

  if (signedIn) {
    return <ChatPage />
  }

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#0a0a0a] font-sans">
      {/* ── Navigation ─────────────────────────────────── */}
      <nav className="flex items-center justify-between px-6 py-4 w-full shrink-0">
        <button className="flex items-center gap-2 h-9 pl-1 pr-4 py-1 rounded-full hover:bg-[#f5f5f5] transition-colors">
          <div className="flex items-center justify-center w-7 h-7 border border-[#d4d4d4] rounded-full bg-white overflow-hidden shrink-0">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="8" fill="#10a37f"/>
              <path d="M9 5.5A1.75 1.75 0 0 1 10.75 7.25v2a1.75 1.75 0 0 1-3.5 0v-2A1.75 1.75 0 0 1 9 5.5Z" fill="white"/>
              <path d="M5.5 12A3.5 3.5 0 0 1 9 10.5h0A3.5 3.5 0 0 1 12.5 14H5.5Z" fill="white"/>
            </svg>
          </div>
          <span className="text-sm font-medium text-[#404040]">OpenAI GPT-5.5</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M5 7l3 3 3-3" stroke="#737373" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <button
          onClick={() => setSignedIn(true)}
          className="flex items-center justify-center h-9 px-4 rounded-full bg-[#171717] text-[#fafafa] text-sm font-medium hover:bg-[#333] transition-colors"
        >
          Sign in
        </button>
      </nav>

      {/* ── Content ────────────────────────────────────── */}
      <main className="flex flex-1 flex-col items-center pt-[170px] px-6">
        <div className="flex flex-col gap-8 items-center w-full max-w-[710px]">
          <h1 className="text-[26px] font-semibold text-black tracking-[-0.04em] text-center leading-tight">
            Hi there. How can I help?
          </h1>

          {/* ── Input area ─────────────────────────────── */}
          <div className="flex flex-col gap-4 items-center w-full">
            {/* Input bar */}
            <div
              className={`flex items-center gap-1 w-full bg-white border rounded-full px-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)] min-h-[44px] transition-colors ${
                voiceState === 'recording'
                  ? 'border-red-300'
                  : 'border-[#e5e5e5]'
              }`}
            >
              {isVoiceActive ? (
                /* ── Voice active: recorder fills bar ─── */
                <VoiceRecorder
                  onSend={(_blob, _dur) => {
                    // handle sending voice message
                  }}
                  onStateChange={setVoiceState}
                />
              ) : (
                /* ── Idle: normal text input ─────────── */
                <>
                  {/* Left attach */}
                  <button className="flex items-center justify-center w-8 h-8 rounded-full text-[#737373] hover:bg-[#f5f5f5] transition-colors shrink-0">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </button>

                  {/* Text */}
                  <input
                    type="text"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 min-w-0 text-base text-[#0a0a0a] placeholder:text-[#737373] outline-none border-none bg-transparent py-2 leading-6"
                  />

                  {/* Right: mic + send */}
                  <div className="flex items-center gap-1 shrink-0">
                    <VoiceRecorder
                      onSend={(_blob, _dur) => {}}
                      onStateChange={setVoiceState}
                    />
                    <button
                      onClick={() => text.trim() && setSignedIn(true)}
                      className={`flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                        text.trim()
                          ? 'bg-[#171717] text-white hover:bg-[#333] cursor-pointer'
                          : 'bg-[#171717] text-white opacity-40 cursor-not-allowed'
                      }`}
                      disabled={!text.trim()}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 13V3M8 3L4 7M8 3l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* ── Preset chips ──────────────────────────── */}
            <div className="flex flex-wrap gap-2 justify-center">
              {presets.map(p => (
                <button
                  key={p.label}
                  className="flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#d4d4d4] bg-white text-sm font-medium text-[#0a0a0a] shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#f5f5f5] transition-colors"
                >
                  <span className="text-[#737373]">{p.icon}</span>
                  {p.label}
                </button>
              ))}
              <button className="flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#d4d4d4] bg-white text-sm font-medium text-[#0a0a0a] shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#f5f5f5] transition-colors">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#737373]">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                See more
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="flex items-center justify-center px-5 py-4 shrink-0">
        <p className="text-xs text-[#737373] text-center">
          © 2026 Appslux Media Limited. All rights reserved. This website has no affiliation with the owners or developers of any LLM models made available here.
        </p>
      </footer>
    </div>
  )
}
