import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useCategories } from '@/hooks/useCategories'
import { useI18n } from '@/hooks/useI18n'
import type { Category } from '@/types'

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }
export function Button({ variant = 'ghost', className = '', ...p }: BtnProps) {
  const v = {
    primary: 'bg-accent text-accent-ink hover:opacity-90',
    ghost: 'border border-line bg-surface text-ink hover:bg-sunken',
    danger: 'bg-danger text-white hover:opacity-90',
  }[variant]
  return (
    <button type="button" {...p}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors disabled:opacity-50 ${v} ${className}`} />
  )
}
export const inputCls =
  'min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink placeholder:text-mute md:text-sm'

export function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}

export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="dlg-title"
      className="m-auto w-[min(32rem,calc(100vw-1.5rem))] max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none rounded-2xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/40">
      {open && (
        <div className="max-h-[85dvh] overflow-y-auto overscroll-contain p-5 pb-[max(1.25rem,var(--safe-bottom))]">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="dlg-title" className="text-lg font-semibold">{title}</h2>
            <button type="button" onClick={onClose} aria-label={t('common.close')} className="grid size-10 place-items-center rounded-lg hover:bg-sunken">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Confirm({ open, title, text, action, onConfirm, onClose }: {
  open: boolean; title: string; text: string; action: string; onConfirm: () => void; onClose: () => void
}) {
  const { t } = useI18n()
  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <p className="mb-5 text-sm text-mute">{text}</p>
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onClose() }}>{action}</Button>
      </div>
    </Dialog>
  )
}

/** Identidad visual: monograma sobre el color de la categoría (sin emojis). */
export function Monogram({ name, category }: { name: string; category: Category }) {
  const c = useCategories().colorOf(category)
  return (
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg text-sm font-bold"
      style={{ backgroundColor: `${c}22`, color: c }}>
      {name.trim().slice(0, 2).toUpperCase()}
    </span>
  )
}

export function EmptyState({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <div className="text-mute">{icon}</div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-sm text-sm text-mute">{text}</p>
      {children}
    </div>
  )
}

export function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-10 place-items-center rounded-lg text-mute transition-colors hover:bg-sunken hover:text-ink">{children}</button>
}
