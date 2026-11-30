import { describe, expect, it } from 'vitest'
import { es } from './es'
import { en } from './en'
import { translate, type TKey } from './index'

const params = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')

describe('traducciones', () => {
  it('es y en tienen las mismas claves', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort())
  })
  it('cada clave usa los mismos {parámetros} en ambos idiomas', () => {
    for (const k of Object.keys(es) as TKey[]) expect(params(en[k]), k).toBe(params(es[k]))
  })
  it('sin textos vacíos', () => {
    for (const k of Object.keys(es) as TKey[]) { expect(es[k].trim(), k).not.toBe(''); expect(en[k].trim(), k).not.toBe('') }
  })
  it('plurales y parámetros', () => {
    expect(translate('es', 'dash.payments', { n: 1 })).toBe('1 cobro')
    expect(translate('es', 'dash.payments', { n: 6 })).toBe('6 cobros')
    expect(translate('en', 'dash.payments', { n: 1 })).toBe('1 charge')
    expect(translate('en', 'subs.edit', { name: 'Netflix' })).toBe('Edit Netflix')
  })
})
