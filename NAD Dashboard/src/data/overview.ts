export const overviewStats = [
  { id: 'orders', label: 'Orders', value: '186', hint: 'All branches', tone: 'red', icon: 'bag' },
  { id: 'wait', label: 'Avg wait', value: '6m 40s', hint: 'Added → called', tone: 'green', icon: 'timer' },
  { id: 'pickup', label: 'Avg pickup', value: '1m 55s', hint: 'Called → collected', tone: 'green', icon: 'cup' },
  { id: 'again', label: 'Called again', value: '7%', hint: '13 orders', tone: 'red', icon: 'refresh' },
  { id: 'canceled', label: 'Canceled', value: '3', hint: 'Left at store', tone: 'red', icon: 'x' },
  { id: 'phone', label: 'Phone linked', value: '72%', hint: '134 orders', tone: 'red', icon: 'phone' },
  { id: 'wallet', label: 'New Wallet cards', value: '41', hint: '22% of orders', tone: 'red', icon: 'card' },
] as const

export const ordersByHour = [
  { hour: '9 AM', short: '9a', value: 8 },
  { hour: '10 AM', short: '10a', value: 14 },
  { hour: '11 AM', short: '11a', value: 24 },
  { hour: '12 PM', short: '12p', value: 18 },
  { hour: '1 PM', short: '1p', value: 16 },
  { hour: '2 PM', short: '2p', value: 12 },
  { hour: '3 PM', short: '3p', value: 10 },
  { hour: '4 PM', short: '4p', value: 11 },
  { hour: '5 PM', short: '5p', value: 15 },
  { hour: '6 PM', short: '6p', value: 17 },
  { hour: '7 PM', short: '7p', value: 13 },
  { hour: '8 PM', short: '8p', value: 9 },
  { hour: '9 PM', short: '9p', value: 7 },
  { hour: '10 PM', short: '10p', value: 5 },
  { hour: '11 PM', short: '11p', value: 4 },
  { hour: '12 AM', short: '12a', value: 2 },
]

export const orderOutcomes = [
  { label: 'Completed', value: 90, tone: 'brand' },
  { label: 'Canceled', value: 2, tone: 'muted' },
  { label: 'Still active', value: 8, tone: 'muted' },
] as const

export const customerPhones = [
  { id: 'iphone', label: 'iPhone (App Clip)', count: 76, value: 42 },
  { id: 'android', label: 'Android (web page)', count: 55, value: 30 },
  { id: 'none', label: 'No phone linked', count: 52, value: 28 },
] as const

export const orderHistoryRows = [
  { id: '131', date: '8 Nov', wait: '6m', pickup: '2m', calls: 1, status: 'Completed' },
  { id: '132', date: '8 Nov', wait: '—', pickup: '—', calls: 1, status: 'Called' },
  { id: '133', date: '8 Nov', wait: '3m', pickup: '6m', calls: 1, status: 'Completed' },
  { id: '134', date: '8 Nov', wait: '5m', pickup: '1m', calls: 2, status: 'Completed' },
  { id: '135', date: '8 Nov', wait: '—', pickup: '—', calls: 0, status: 'Canceled' },
]
