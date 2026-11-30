import { describe, expect, it } from 'vitest'
import { decideSync, hasItems, mergeData } from './sync'
import { dueReminders } from './notifications'
import { normalize, emptyData } from './repository'
import type { Subscription } from '@/types'

describe('decideSync', () => {
  it('la demo sin tocar nunca pisa la nube', () => {
    expect(decideSync(null, '2026-05-01T10:00:00Z')).toBe('pull')
    expect(decideSync(null, null)).toBe('none')
  })
  it('sin datos en la nube se sube lo local', () => expect(decideSync('2026-05-01T10:00:00Z', null)).toBe('push'))
  it('gana la escritura más reciente', () => {
    expect(decideSync('2026-05-02T00:00:00Z', '2026-05-01T00:00:00Z')).toBe('push')
    expect(decideSync('2026-05-01T00:00:00Z', '2026-05-02T00:00:00Z')).toBe('pull')
    expect(decideSync('2026-05-01T00:00:00Z', '2026-05-01T00:00:00Z')).toBe('none')
  })
})
const s = (o: Partial<Subscription>): Subscription => ({ id: 'a', profileId: 'p', name: 'A', amount: 5, currency: 'EUR', frequency: 'monthly', nextChargeDate: '2026-06-10', billingDay: 10, category: 'other', status: 'active', createdAt: '2026-01-01', ...o })
describe('avisos de próximo cobro', () => {
  it('avisa dentro del margen y solo una vez', () => {
    expect(dueReminders([s({})], '2026-06-09', 1, []).map((p) => p.date)).toEqual(['2026-06-10'])
    expect(dueReminders([s({})], '2026-06-07', 1, [])).toHaveLength(0)
    expect(dueReminders([s({})], '2026-06-09', 1, ['a:2026-06-10'])).toHaveLength(0)
  })
  it('ignora pausadas y canceladas', () => expect(dueReminders([s({ status: 'inactive' })], '2026-06-10', 3, [])).toHaveLength(0))
})
describe('normalize (migraciones)', () => {
  it('asigna perfil por defecto y reasigna perfiles huérfanos', () => {
    const d = normalize({ subscriptions: [s({ profileId: 'borrado' })] })
    expect(d.profiles).toHaveLength(1)
    expect(d.subscriptions[0].profileId).toBe(emptyData().profiles[0].id)
    expect(d.incomes).toEqual([])
  })
})

describe('limpieza de datos de ejemplo', () => {
  it('elimina lo que venga de la demostración de versiones anteriores y conserva lo real', () => {
    const d = normalize({ subscriptions: [s({ id: 'demo-3' }), s({ id: 'real-1', name: 'Mía' })], incomes: [s({ id: 'demo-inc-0' })] })
    expect(d.subscriptions.map((x) => x.id)).toEqual(['real-1'])
    expect(d.incomes).toEqual([])
  })
})
describe('mergeData (primer enlace de datos locales con una cuenta)', () => {
  const base = emptyData()
  it('conserva lo de ambos lados y, ante el mismo id, gana la nube', () => {
    const local = { ...base, subscriptions: [s({ id: 'a', name: 'Local A' }), s({ id: 'b', name: 'Local B' })] }
    const cloud = { ...base, profiles: [...base.profiles, { id: 'p2', name: 'Pueblo' }], subscriptions: [s({ id: 'b', name: 'Nube B' }), s({ id: 'c', name: 'Nube C' })] }
    const m = mergeData(local, cloud)
    expect(m.subscriptions.map((x) => x.name).sort()).toEqual(['Local A', 'Nube B', 'Nube C'])
    expect(m.profiles).toHaveLength(2)
  })
  it('hasItems distingue datos reales de un estado vacío', () => {
    expect(hasItems(base)).toBe(false)
    expect(hasItems({ ...base, incomes: [s({})] })).toBe(true)
    expect(hasItems({ ...base, profiles: [...base.profiles, { id: 'x', name: 'X' }] })).toBe(true)
  })
})
