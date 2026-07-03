import { useCallback, useEffect, useState } from 'react'
import type { BillingPeriod, PlanId } from '../lib/plans'

/**
 * Real rolling window is 24h; shortened here so the at-limit -> reset
 * transition (spec section 8) is actually observable in a demo session.
 */
const DEMO_RESET_MS = 30_000

export type ModalMode =
  | null
  | 'at-limit' // triggered by a blocked send attempt (429)
  | 'manual-upsell' // triggered by the always-on nav/sidebar "Upgrade to Power" entry point
  | 'upgrading'
  | 'success'
  | 'failed'

export function useUsageLimit() {
  const [plan, setPlan] = useState<PlanId>('pro')
  const [period, setPeriod] = useState<BillingPeriod>('4w')
  const [limitReached, setLimitReached] = useState(false)
  const [resetAt, setResetAt] = useState<number | null>(null)
  const [modal, setModal] = useState<ModalMode>(null)
  const [bannerVisible, setBannerVisible] = useState(false)
  const [resetToast, setResetToast] = useState(false)
  const [failNextUpgrade, setFailNextUpgrade] = useState(false)

  const clearLimit = useCallback(() => {
    setLimitReached(false)
    setResetAt(null)
    setBannerVisible(false)
  }, [])

  // Auto-clears the limit once resetAt passes while the tab stays open.
  useEffect(() => {
    if (!limitReached || resetAt === null) return
    const id = window.setInterval(() => {
      if (Date.now() >= resetAt) {
        clearLimit()
        setModal(null)
        setResetToast(true)
      }
    }, 500)
    return () => window.clearInterval(id)
  }, [limitReached, resetAt, clearLimit])

  // Covers "if the FE didn't auto-refresh, re-check status on the next send".
  const recheckReset = useCallback((): boolean => {
    if (limitReached && resetAt !== null && Date.now() >= resetAt) {
      clearLimit()
      setModal(null)
      setResetToast(true)
      return true
    }
    return false
  }, [limitReached, resetAt, clearLimit])

  const simulateHitLimit = useCallback(() => {
    setResetAt(Date.now() + DEMO_RESET_MS)
    setLimitReached(true)
    setBannerVisible(true)
    setModal('at-limit')
  }, [])

  /** Call before optimistically sending. Returns false if the send should be blocked. */
  const attemptSend = useCallback((): boolean => {
    if (recheckReset()) return true
    if (limitReached) {
      setBannerVisible(true)
      setModal('at-limit')
      return false
    }
    return true
  }, [limitReached, recheckReset])

  const openLimitModal = useCallback(() => {
    if (recheckReset()) return
    setModal(limitReached ? 'at-limit' : 'manual-upsell')
  }, [limitReached, recheckReset])

  const closeModal = useCallback(() => setModal(null), [])

  const upgradeToPower = useCallback(
    (opts?: { forceSuccess?: boolean }) => {
      setModal('upgrading')
      const willFail = !opts?.forceSuccess && failNextUpgrade
      window.setTimeout(() => {
        if (willFail) {
          setModal('failed')
        } else {
          setPlan('power')
          clearLimit()
          setFailNextUpgrade(false)
          setModal('success')
        }
      }, 1100)
    },
    [failNextUpgrade, clearLimit],
  )

  const fixPaymentAndRetry = useCallback(() => upgradeToPower({ forceSuccess: true }), [upgradeToPower])

  const dismissResetToast = useCallback(() => setResetToast(false), [])

  const resetDemo = useCallback(() => {
    setPlan('pro')
    setModal(null)
    setFailNextUpgrade(false)
    setResetToast(false)
    clearLimit()
  }, [clearLimit])

  return {
    plan,
    period,
    setPeriod,
    limitReached,
    resetAt,
    bannerVisible,
    modal,
    resetToast,
    failNextUpgrade,
    setFailNextUpgrade,
    simulateHitLimit,
    attemptSend,
    openLimitModal,
    closeModal,
    upgradeToPower,
    fixPaymentAndRetry,
    dismissResetToast,
    resetDemo,
  }
}

export type UsageLimit = ReturnType<typeof useUsageLimit>
