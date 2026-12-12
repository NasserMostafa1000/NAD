export type OrderStatus = 'waiting' | 'called' | 'completed' | 'cancelled' | 'waiting_to_end'

export interface Order {
  id: string
  number: string
  status: OrderStatus
  time: string
  badges?: OrderStatus[]
}

export type DashboardTab = 'orders' | 'reservations'

export type StatusFilter = 'all' | 'called' | 'completed' | 'cancelled' | 'active'
