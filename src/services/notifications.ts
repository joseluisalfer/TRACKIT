import type { ISODate, Payment, Subscription } from '@/types'
import { addDays } from '@/utils/dates'
import { paymentsBetween } from '@/utils/finance'

const KEY = 'trackit:reminders-sent:v1'
export const remindersSupported = () => typeof window !== 'undefined' && 'Notification' in window
export const permission = (): NotificationPermission => (remindersSupported() ? Notification.permission : 'denied')
export async function requestPermission(): Promise<NotificationPermission> {
  return remindersSupported() ? Notification.requestPermission() : 'denied'
}

const keyOf = (p: Payment) => `${p.subscriptionId}:${p.date}`
const readSent = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }

/** Cobros que entran en el margen de aviso y aún no se han avisado. */
export function dueReminders(subs: Subscription[], today: ISODate, daysBefore: number, sent: string[]): Payment[] {
  return paymentsBetween(subs, today, addDays(today, daysBefore), today).filter((p) => !sent.includes(keyOf(p)))
}

export async function show(title: string, body: string, tag: string) {
  const opts: NotificationOptions = { body, tag, icon: '/pwa-192x192.png', badge: '/pwa-192x192.png' }
  const reg = await navigator.serviceWorker?.getRegistration()
  if (reg) await reg.showNotification(title, opts)
  else new Notification(title, opts)
}

/** Avisa de los cobros próximos (una sola vez por cobro) y devuelve cuántos avisó. */
export async function runReminders(subs: Subscription[], today: ISODate, daysBefore: number, text: (p: Payment) => [string, string]): Promise<number> {
  if (permission() !== 'granted') return 0
  const sent = readSent().filter((k) => k.slice(-10) >= addDays(today, -1))   // limpia avisos antiguos
  const due = dueReminders(subs, today, daysBefore, sent)
  for (const p of due) { const [title, body] = text(p); await show(title, body, keyOf(p)); sent.push(keyOf(p)) }
  localStorage.setItem(KEY, JSON.stringify(sent))
  return due.length
}
