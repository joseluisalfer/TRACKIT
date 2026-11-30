export type Frequency = 'weekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly' | 'custom'
/** Unidad de un ciclo personalizado ("cada 2 meses", "cada 10 semanas"). */
export type CycleUnit = 'weeks' | 'months' | 'years'
export type Status = 'active' | 'inactive' | 'cancelled'
export type BuiltinCategory =
  | 'streaming' | 'music' | 'software' | 'gaming'
  | 'productivity' | 'storage' | 'fitness' | 'other'
/** Id de una categoría integrada o de una personalizada (`c_…`). */
export type Category = string

/** Fechas como 'YYYY-MM-DD' (sin hora ni zona horaria). */
export type ISODate = string

export interface Subscription {
  id: string
  profileId: string
  name: string
  amount: number
  currency: string
  frequency: Frequency
  /** Solo con frequency === 'custom'. */
  interval?: number
  unit?: CycleUnit
  /** Nº de pagos que quedan contando desde `nextChargeDate`; vacío = sin fin. */
  totalPayments?: number
  /** Próximo cobro conocido; si ya pasó, se avanza según el ciclo. */
  nextChargeDate: ISODate
  /** Día del mes original (1-31) para no arrastrar el 28 tras febrero. */
  billingDay: number
  category: Category
  status: Status
  notes?: string
  createdAt: ISODate
}
/** Un ingreso recurrente usa el mismo motor de ciclos; su categoría no se usa. */
export type Income = Subscription

export interface Profile { id: string; name: string }
export interface CustomCategory { id: string; name: string; color: string }

export interface AppData {
  profiles: Profile[]
  subscriptions: Subscription[]
  incomes: Income[]
  categories: CustomCategory[]
}

export interface Payment {
  subscriptionId: string
  name: string
  amount: number
  currency: string
  category: Category
  date: ISODate
  daysLeft: number
}
