import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { PALETTE } from '@/data/constants'
import { useI18n } from '@/hooks/useI18n'
import type { CustomCategory } from '@/types'
import { Button, Confirm, Dialog, Field, IconBtn, inputCls } from './ui'

export default function CategoriesManager() {
  const { customCategories, addCategory, updateCategory, removeCategory } = useApp()
  const { t } = useI18n()
  const [dlg, setDlg] = useState<{ open: boolean; c: CustomCategory | null }>({ open: false, c: null })
  const [del, setDel] = useState<CustomCategory | null>(null)
  const [name, setName] = useState('')
  const [color, setColor] = useState(PALETTE[0])
  const [err, setErr] = useState(false)
  useEffect(() => { if (dlg.open) { setName(dlg.c?.name ?? ''); setColor(dlg.c?.color ?? PALETTE[0]); setErr(false) } }, [dlg])
  const close = () => setDlg({ open: false, c: null })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setErr(true); return }
    if (dlg.c) updateCategory({ ...dlg.c, name, color }); else addCategory(name, color)
    close()
  }
  return (
    <section aria-labelledby="s-cat" className="grid gap-3">
      <div><h2 id="s-cat" className="font-semibold">{t('set.categories')}</h2><p className="text-sm text-mute">{t('set.categoriesNote')}</p></div>
      {customCategories.length === 0 ? <p className="text-sm text-mute">{t('set.catNone')}</p> : (
        <ul className="divide-y divide-line border-y border-line">
          {customCategories.map((c) => (
            <li key={c.id} className="flex items-center gap-3 py-1.5">
              <span aria-hidden="true" className="ml-1 size-3 shrink-0 rounded-full" style={{ background: c.color }} />
              <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
              <IconBtn label={`${t('common.edit')} ${c.name}`} onClick={() => setDlg({ open: true, c })}><Pencil className="size-4" aria-hidden="true" /></IconBtn>
              <IconBtn label={`${t('common.delete')} ${c.name}`} onClick={() => setDel(c)}><Trash2 className="size-4" aria-hidden="true" /></IconBtn>
            </li>
          ))}
        </ul>
      )}
      <Button className="w-fit" onClick={() => setDlg({ open: true, c: null })}><Plus className="size-4" aria-hidden="true" />{t('set.catAdd')}</Button>
      <Dialog open={dlg.open} title={dlg.c ? t('set.catEdit') : t('set.catNew')} onClose={close}>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="cat-name" label={t('set.catName')} error={err ? t('err.name') : undefined}>
            <input id="cat-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} aria-invalid={err} aria-describedby={err ? 'cat-name-err' : undefined} />
          </Field>
          <div role="group" aria-label={t('set.catColor')}>
            <p className="mb-1.5 text-sm font-medium">{t('set.catColor')}</p>
            <div className="flex flex-wrap gap-2">
              {PALETTE.map((c) => (
                <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)}
                  className={`size-9 rounded-full border-2 transition-transform ${color === c ? 'scale-110 border-ink' : 'border-transparent'}`} style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2"><Button onClick={close}>{t('common.cancel')}</Button><Button variant="primary" type="submit">{t('common.save')}</Button></div>
        </form>
      </Dialog>
      <Confirm open={!!del} title={t('set.catDeleteTitle', { name: del?.name ?? '' })} text={t('set.catDeleteText')} action={t('common.delete')}
        onConfirm={() => { if (del) removeCategory(del.id) }} onClose={() => setDel(null)} />
    </section>
  )
}
