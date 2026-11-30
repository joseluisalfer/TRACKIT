import { useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { runReminders } from '@/services/notifications'
import { todayISO } from '@/utils/dates'
import { useI18n } from './useI18n'

const EVERY = 30 * 60 * 1000

/** Comprueba los cobros próximos al abrir la app, al volver a ella y cada 30 minutos. */
export function useReminders() {
  const { allSubs, settings } = useApp()
  const { t, fmt } = useI18n()
  const { enabled, daysBefore } = settings.reminders
  useEffect(() => {
    if (!enabled) return
    const check = () => {
      if (document.visibilityState !== 'visible') return
      void runReminders(allSubs, todayISO(), daysBefore, (p) => [
        t('rem.title1', { name: p.name }),
        t('rem.body', { amount: fmt.money(p.amount, p.currency), when: fmt.daysLabel(p.daysLeft) }),
      ]).catch(() => {})
    }
    check()
    document.addEventListener('visibilitychange', check)
    const id = setInterval(check, EVERY)
    return () => { document.removeEventListener('visibilitychange', check); clearInterval(id) }
  }, [allSubs, enabled, daysBefore, t, fmt])
}
