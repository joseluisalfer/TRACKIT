import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useI18n } from '@/hooks/useI18n'
import type { Profile } from '@/types'
import { Button, Confirm, Dialog, Field, IconBtn, inputCls } from './ui'

export default function ProfilesManager() {
  const { profiles, addProfile, renameProfile, removeProfile, notify } = useApp()
  const { t } = useI18n()
  const [dlg, setDlg] = useState<{ open: boolean; p: Profile | null }>({ open: false, p: null })
  const [del, setDel] = useState<Profile | null>(null)
  const [name, setName] = useState('')
  const [err, setErr] = useState(false)
  useEffect(() => { if (dlg.open) { setName(dlg.p?.name ?? ''); setErr(false) } }, [dlg])
  const close = () => setDlg({ open: false, p: null })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) { setErr(true); return }
    if (dlg.p) renameProfile(dlg.p.id, n)
    else { addProfile(n); notify(t('set.profileCreated', { name: n })) }
    close()
  }
  return (
    <section aria-labelledby="s-prof" className="grid gap-3">
      <div><h2 id="s-prof" className="font-semibold">{t('set.profiles')}</h2><p className="text-sm text-mute">{t('set.profilesNote')}</p></div>
      <ul className="divide-y divide-line border-y border-line">
        {profiles.map((p) => (
          <li key={p.id} className="flex items-center gap-2 py-1.5">
            <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
            <IconBtn label={`${t('common.edit')} ${p.name}`} onClick={() => setDlg({ open: true, p })}><Pencil className="size-4" aria-hidden="true" /></IconBtn>
            <IconBtn label={`${t('common.delete')} ${p.name}`} onClick={() => (profiles.length > 1 ? setDel(p) : notify(t('set.profileLast'), 'error'))}><Trash2 className="size-4" aria-hidden="true" /></IconBtn>
          </li>
        ))}
      </ul>
      <Button className="w-fit" onClick={() => setDlg({ open: true, p: null })}><Plus className="size-4" aria-hidden="true" />{t('set.profileAdd')}</Button>
      <Dialog open={dlg.open} title={dlg.p ? t('set.profileEdit') : t('set.profileNew')} onClose={close}>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="pf-name" label={t('set.profileName')} error={err ? t('err.name') : undefined}>
            <input id="pf-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} aria-invalid={err} aria-describedby={err ? 'pf-name-err' : undefined} />
          </Field>
          <div className="flex justify-end gap-2"><Button onClick={close}>{t('common.cancel')}</Button><Button variant="primary" type="submit">{t('common.save')}</Button></div>
        </form>
      </Dialog>
      <Confirm open={!!del} title={t('set.profileDeleteTitle', { name: del?.name ?? '' })} text={t('set.profileDeleteText')} action={t('common.delete')}
        onConfirm={() => { if (del) removeProfile(del.id) }} onClose={() => setDel(null)} />
    </section>
  )
}
