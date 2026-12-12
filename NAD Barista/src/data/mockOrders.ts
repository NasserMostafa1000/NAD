import type { Order } from '@/types'

export const mockOrders: Order[] = [
  { id: '1', number: '124', status: 'waiting', time: '10:00 Am' },
  { id: '2', number: '123', status: 'waiting', time: '10:00 Am' },
  { id: '3', number: '142', status: 'waiting', time: '10:00 Am' },
  { id: '4', number: '141', status: 'called', time: '09:58 Am' },
  { id: '5', number: '140', status: 'called', time: '09:55 Am' },
  { id: '6', number: '139', status: 'completed', time: '09:50 Am' },
  { id: '7', number: '138', status: 'cancelled', time: '09:45 Am' },
]

export const reservationOrders: Order[] = [
  { id: 'r1', number: '144', status: 'waiting', time: '10:08 AM' },
  { id: 'r2', number: '143', status: 'waiting', time: '10:08 AM' },
  { id: 'r3', number: '142', status: 'waiting', time: '10:06 AM' },
  { id: 'r4', number: '141', status: 'waiting', time: '10:05 AM' },
  { id: 'r5', number: '140', status: 'waiting', time: '10:04 AM' },
]

export const offlineOrders: Order[] = [
  {
    id: 'o1',
    number: '123',
    status: 'called',
    time: '10:00 Am',
    badges: ['called', 'waiting_to_end'],
  },
  { id: 'o2', number: '123', status: 'waiting', time: '10:00 Am' },
  { id: 'o3', number: '123', status: 'waiting', time: '10:00 Am' },
]

export const filterCounts = {
  all: 10,
  called: 3,
  completed: 12,
  cancelled: 1,
  active: 8,
  reservationCalled: 5,
  reservationCompleted: 12,
  reservationCancelled: 3,
}
