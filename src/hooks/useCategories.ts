import { useMemo } from 'react'
import { useApp } from '@/context/AppContext'
import { CATEGORIES } from '@/data/constants'
import { useI18n } from './useI18n'

export interface CategoryInfo { id: string; label: string; color: string; custom: boolean }

/** Categorías integradas (traducidas) más las personalizadas del usuario. */
export function useCategories() {
  const { customCategories } = useApp()
  const { t } = useI18n()
  return useMemo(() => {
    const list: CategoryInfo[] = [
      ...CATEGORIES.map((c) => ({ id: c.id, label: t(`cat.${c.id}`), color: c.color, custom: false })),
      ...customCategories.map((c) => ({ id: c.id, label: c.name, color: c.color, custom: true })),
    ]
    const byId = new Map(list.map((c) => [c.id, c]))
    const get = (id: string) => byId.get(id) ?? byId.get('other')!
    return { list, labelOf: (id: string) => get(id).label, colorOf: (id: string) => get(id).color }
  }, [customCategories, t])
}
