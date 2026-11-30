import type { AppData } from '@/types'

export type SyncAction = 'push' | 'pull' | 'none'

/**
 * Decide qué hacer al sincronizar (última escritura gana).
 * `localUpdatedAt === null` = solo hay datos de demostración sin tocar: nunca deben pisar la nube.
 */
export function decideSync(localUpdatedAt: string | null, cloudUpdatedAt: string | null): SyncAction {
  if (cloudUpdatedAt === null) return localUpdatedAt === null ? 'none' : 'push'
  if (localUpdatedAt === null) return 'pull'
  const l = Date.parse(localUpdatedAt), c = Date.parse(cloudUpdatedAt)
  return c > l ? 'pull' : l > c ? 'push' : 'none'
}

const unionById = <T extends { id: string }>(a: T[], b: T[]): T[] => {
  const m = new Map(a.map((x) => [x.id, x]))
  b.forEach((x) => m.set(x.id, x))   // ante el mismo id gana `b` (la nube)
  return [...m.values()]
}
/** Une datos locales sueltos con los de la nube sin perder nada de ninguna parte. */
export const mergeData = (local: AppData, cloud: AppData): AppData => ({
  profiles: unionById(local.profiles, cloud.profiles), subscriptions: unionById(local.subscriptions, cloud.subscriptions),
  incomes: unionById(local.incomes, cloud.incomes), categories: unionById(local.categories, cloud.categories),
})
export const hasItems = (d: AppData) => d.subscriptions.length + d.incomes.length + d.categories.length > 0 || d.profiles.length > 1
