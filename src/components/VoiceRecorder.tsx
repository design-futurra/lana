import { useState, useRef, useEffect, useCallback } from 'react'

export type VoiceState = 'idle' | 'recording' | 'playback'

interface Props {
  onSend?: (blob: Blob, durationSec: number) => void
  onStateChange?: (state: VoiceState) => void
}

const MicIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="5.5" y="1.5" width="5" height="8" rx="2.5" fill="currentColor"/>
    <path d="M3 7.5a5 5 0 0 0 10 0" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
    <path d="M8 13v2M6 15h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
  </svg>
)

const StopIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <rect x="1.5" y="1.5" width="9" height="9" rx="2" fill="currentColor"/>
  </svg>
)

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M3 4h10M6 4V2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5V4M5 4v8.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5V4"
      stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const PlayIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M3 2.5L11 6.5L3 10.5V2.5Z" fill="currentColor"/>
  </svg>
)

const PauseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <rect x="2.5" y="2" width="3" height="9" rx="1" fill="currentColor"/>
    <rect x="7.5" y="2" width="3" height="9" rx="1" fill="currentColor"/>
  </svg>
)

const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 13V3M8 3L4 7M8 3l4 4"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

function formatTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = Math.floor(sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

const BAR_COUNT = 32

function WaveformBars({
  live, progress, amplitudes,
}: {
  live: boolean
  progress?: number
  amplitudes: number[]
}) {
  return (
    <div className="flex items-center gap-[2.5px] h-7 w-full">
      {Array.from({ length: BAR_COUNT }).map((_, i) => {
        const amp = amplitudes[i] ?? 0.4
        const pct = i / BAR_COUNT
        const isFilled = progress !== undefined && pct <= progress
        const baseH = Math.max(3, amp * 28)
        return (
          <div
            key={i}
            className="flex-1 rounded-full origin-center transition-colors"
            style={{
              height: live ? '28px' : `${baseH}px`,
              backgroundColor: live
                ? '#ef4444'
                : isFilled
                ? '#171717'
                : '#d4d4d4',
              animation: live
                ? `wave-bar 0.8s ease-in-out infinite`
                : undefined,
              animationDelay: live ? `${(i / BAR_COUNT) * 0.7}s` : undefined,
            }}
          />
        )
      })}
    </div>
  )
}

export default function VoiceRecorder({ onSend, onStateChange }: Props) {
  const [state, setState] = useState<VoiceState>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [playPos, setPlayPos] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [amplitudes, setAmplitudes] = useState<number[]>(
    Array.from({ length: BAR_COUNT }, () => 0.3 + Math.random() * 0.4)
  )

  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const blobRef = useRef<Blob | null>(null)
  const durationRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number | null>(null)
  const recordedAmpsRef = useRef<number[]>([])
  const liveAmpsRef = useRef<number[]>(Array(BAR_COUNT).fill(0.3))

  const changeState = useCallback((s: VoiceState) => {
    setState(s)
    onStateChange?.(s)
  }, [onStateChange])

  const stopAnalyser = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
  }, [])

  const runAnalyser = useCallback(() => {
    if (!analyserRef.current) return
    const buf = new Uint8Array(analyserRef.current.fftSize)
    const tick = () => {
      if (!analyserRef.current) return
      analyserRef.current.getByteTimeDomainData(buf)
      const rms = Math.sqrt(buf.reduce((s, v) => s + (v - 128) ** 2, 0) / buf.length) / 128
      recordedAmpsRef.current.push(rms)
      // Shift live bars
      liveAmpsRef.current = [...liveAmpsRef.current.slice(1), Math.min(1, rms * 5 + 0.1)]
      setAmplitudes([...liveAmpsRef.current])
      animFrameRef.current = requestAnimationFrame(tick)
    }
    animFrameRef.current = requestAnimationFrame(tick)
  }, [])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const src = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      src.connect(analyser)
      analyserRef.current = analyser
      recordedAmpsRef.current = []
      liveAmpsRef.current = Array(BAR_COUNT).fill(0.15)

      const mr = new MediaRecorder(stream)
      chunksRef.current = []
      mr.ondataavailable = e => e.data.size && chunksRef.current.push(e.data)
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        blobRef.current = blob
        stream.getTracks().forEach(t => t.stop())

        // Build playback waveform from recorded amplitudes
        const amps = recordedAmpsRef.current
        if (amps.length > 0) {
          const step = Math.max(1, Math.floor(amps.length / BAR_COUNT))
          const sampled = Array.from({ length: BAR_COUNT }, (_, i) => {
            const sl = amps.slice(i * step, (i + 1) * step)
            return sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : 0.3
          })
          const max = Math.max(...sampled, 0.01)
          setAmplitudes(sampled.map(v => Math.max(0.05, v / max)))
        }
      }
      mr.start(100)
      mediaRef.current = mr

      setElapsed(0)
      timerRef.current = window.setInterval(() => setElapsed(s => s + 1), 1000)
      changeState('recording')
      runAnalyser()
    } catch {
      alert('Microphone access denied. Please allow microphone permission.')
    }
  }, [runAnalyser, changeState])

  const stopRecording = useCallback(() => {
    stopAnalyser()
    if (timerRef.current) clearInterval(timerRef.current)
    durationRef.current = elapsed
    mediaRef.current?.stop()
    setPlayPos(0)
    setIsPlaying(false)
    changeState('playback')
  }, [elapsed, stopAnalyser, changeState])

  const discard = useCallback(() => {
    audioRef.current?.pause()
    audioRef.current = null
    blobRef.current = null
    setElapsed(0)
    setPlayPos(0)
    setIsPlaying(false)
    changeState('idle')
  }, [changeState])

  const togglePlay = useCallback(() => {
    if (!blobRef.current) return
    if (!audioRef.current) {
      audioRef.current = new Audio(URL.createObjectURL(blobRef.current))
      audioRef.current.ontimeupdate = () => {
        const a = audioRef.current!
        if (a.duration) setPlayPos(a.currentTime / a.duration)
      }
      audioRef.current.onended = () => {
        setIsPlaying(false)
        setPlayPos(0)
      }
    }
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }, [isPlaying])

  const scrub = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !blobRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    audioRef.current.currentTime = pct * (audioRef.current.duration || 0)
    setPlayPos(pct)
  }, [])

  const handleSend = useCallback(() => {
    if (!blobRef.current) return
    onSend?.(blobRef.current, durationRef.current)
    audioRef.current?.pause()
    audioRef.current = null
    blobRef.current = null
    setElapsed(0)
    setPlayPos(0)
    setIsPlaying(false)
    changeState('idle')
  }, [onSend, changeState])

  useEffect(() => () => {
    stopAnalyser()
    if (timerRef.current) clearInterval(timerRef.current)
    audioRef.current?.pause()
  }, [stopAnalyser])

  // ── IDLE ─────────────────────────────────────────────────────
  if (state === 'idle') {
    return (
      <button
        onClick={startRecording}
        className="flex items-center justify-center w-8 h-8 rounded-full text-[#737373] hover:bg-[#f5f5f5] transition-colors"
        title="Record voice message"
      >
        <MicIcon />
      </button>
    )
  }

  // ── RECORDING ────────────────────────────────────────────────
  if (state === 'recording') {
    return (
      <>
        {/* Pulse dot */}
        <div className="relative flex items-center justify-center shrink-0 w-5 h-5">
          <span className="absolute inset-0 rounded-full bg-red-500 opacity-40 animate-ping" />
          <span className="relative w-3 h-3 rounded-full bg-red-500" />
        </div>

        {/* Live waveform */}
        <div className="flex-1 min-w-0 px-1">
          <WaveformBars live={true} amplitudes={amplitudes} />
        </div>

        {/* Timer */}
        <span className="text-sm font-medium text-[#171717] tabular-nums shrink-0">
          {formatTime(elapsed)}
        </span>

        {/* Stop */}
        <button
          onClick={stopRecording}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-[#171717] text-white hover:bg-[#333] transition-colors shrink-0"
          title="Stop recording"
        >
          <StopIcon />
        </button>
      </>
    )
  }

  // ── PLAYBACK ─────────────────────────────────────────────────
  return (
    <>
      {/* Discard */}
      <button
        onClick={discard}
        className="flex items-center justify-center w-8 h-8 rounded-full text-[#ef4444] hover:bg-red-50 transition-colors shrink-0"
        title="Delete recording"
      >
        <TrashIcon />
      </button>

      {/* Play / Pause */}
      <button
        onClick={togglePlay}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-[#171717] text-white hover:bg-[#333] transition-colors shrink-0"
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      {/* Playback waveform */}
      <div
        className="flex-1 min-w-0 px-1 cursor-pointer"
        onClick={scrub}
        title="Seek"
      >
        <WaveformBars live={false} progress={playPos} amplitudes={amplitudes} />
      </div>

      {/* Duration */}
      <span className="text-sm font-medium text-[#171717] tabular-nums shrink-0">
        {formatTime(durationRef.current)}
      </span>

      {/* Send */}
      <button
        onClick={handleSend}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-[#171717] text-white hover:bg-[#333] transition-colors shrink-0"
        title="Send voice message"
      >
        <SendIcon />
      </button>
    </>
  )
}
