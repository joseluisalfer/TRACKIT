export type Frequency = 'weekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly'
export type Status = 'active' | 'inactive' | 'cancelled'
export type Category =
  | 'streaming' | 'music' | 'software' | 'gaming'
  | 'productivity' | 'storage' | 'fitness' | 'other'

/** Fechas como 'YYYY-MM-DD' (sin hora ni zona horaria). */
export type ISODate = string

export interface Subscription {
  id: string
  name: string
  amount: number
  currency: string
  frequency: Frequency
  /** Próximo cobro conocido; si ya pasó, se avanza según la frecuencia. */
  nextChargeDate: ISODate
  /** Día del mes original (1-31) para no arrastrar el 28 tras febrero. */
  billingDay: number
  category: Category
  status: Status
  notes?: string
  createdAt: ISODate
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
