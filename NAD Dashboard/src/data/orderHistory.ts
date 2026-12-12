export type HistoryStatus = 'Completed' | 'Called' | 'Canceled'

export type TimelineTone = 'dark' | 'muted' | 'amber' | 'green' | 'red'

export interface TimelineEvent {
  id: string
  label: string
  time: string
  detail: string
  tone: TimelineTone
}

export interface HistoryOrder {
  id: string
  date: string
  wait: string
  pickup: string
  calls: number
  status: HistoryStatus
  branch: string
  addedBy: string
  fullDate: string
  phoneLinked: boolean
  note?: string
  waitFull: string
  pickupFull: string
  timeline: TimelineEvent[]
}

export const historyOrders: HistoryOrder[] = [
  {
    id: '131',
    date: '8 Nov',
    wait: '6m',
    pickup: '2m',
    calls: 1,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '6m 12s',
    pickupFull: '2m 05s',
    timeline: [
      { id: 'a1', label: 'Added', time: '09:42:10', detail: 'by Omar', tone: 'dark' },
      { id: 'a2', label: 'QR shown', time: '09:42:12', detail: 'scanned', tone: 'muted' },
      { id: 'a3', label: 'Called', time: '09:48:20', detail: 'on phone', tone: 'amber' },
      { id: 'a4', label: 'Completed', time: '09:50:25', detail: 'by Omar', tone: 'green' },
    ],
  },
  {
    id: '132',
    date: '8 Nov',
    wait: '—',
    pickup: '—',
    calls: 1,
    status: 'Called',
    branch: 'Branch 1',
    addedBy: 'Sara',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '—',
    pickupFull: '—',
    timeline: [
      { id: 'b1', label: 'Added', time: '09:55:01', detail: 'by Sara', tone: 'dark' },
      { id: 'b2', label: 'QR shown', time: '09:55:03', detail: 'not scanned', tone: 'muted' },
      { id: 'b3', label: 'Called', time: '10:01:40', detail: 'waiting for pickup', tone: 'amber' },
    ],
  },
  {
    id: '133',
    date: '8 Nov',
    wait: '3m',
    pickup: '6m',
    calls: 1,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '3m 40s',
    pickupFull: '6m 10s',
    timeline: [
      { id: 'c1', label: 'Added', time: '10:02:11', detail: 'by Omar', tone: 'dark' },
      { id: 'c2', label: 'Called', time: '10:05:51', detail: 'on phone', tone: 'amber' },
      { id: 'c3', label: 'Completed', time: '10:12:01', detail: 'by Omar', tone: 'green' },
    ],
  },
  {
    id: '134',
    date: '8 Nov',
    wait: '5m',
    pickup: '1m',
    calls: 2,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: false,
    note: 'No phone was linked, so the barista called it out twice.',
    waitFull: '5m 20s',
    pickupFull: '1m 10s',
    timeline: [
      { id: 'd1', label: 'Added', time: '10:05:00', detail: 'by Omar', tone: 'dark' },
      { id: 'd2', label: 'Called', time: '10:10:10', detail: 'out of the phone', tone: 'amber' },
      { id: 'd3', label: 'Called again', time: '10:12:00', detail: '', tone: 'muted' },
      { id: 'd4', label: 'Completed', time: '10:13:10', detail: 'by Omar', tone: 'green' },
    ],
  },
  {
    id: '135',
    date: '8 Nov',
    wait: '—',
    pickup: '—',
    calls: 0,
    status: 'Canceled',
    branch: 'Branch 1',
    addedBy: 'Sara',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: false,
    waitFull: '—',
    pickupFull: '—',
    timeline: [
      { id: 'e1', label: 'Added', time: '10:08:22', detail: 'by Sara', tone: 'dark' },
      { id: 'e2', label: 'Canceled', time: '10:11:05', detail: 'left at store', tone: 'red' },
    ],
  },
  {
    id: '136',
    date: '8 Nov',
    wait: '4m',
    pickup: '3m',
    calls: 1,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '4m 05s',
    pickupFull: '3m 12s',
    timeline: [
      { id: 'f1', label: 'Added', time: '10:10:00', detail: 'by Omar', tone: 'dark' },
      { id: 'f2', label: 'Called', time: '10:14:05', detail: 'on phone', tone: 'amber' },
      { id: 'f3', label: 'Completed', time: '10:17:17', detail: 'by Omar', tone: 'green' },
    ],
  },
  {
    id: '137',
    date: '8 Nov',
    wait: '—',
    pickup: '—',
    calls: 1,
    status: 'Called',
    branch: 'Branch 2',
    addedBy: 'Sara',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '—',
    pickupFull: '—',
    timeline: [
      { id: 'g1', label: 'Added', time: '10:12:40', detail: 'by Sara', tone: 'dark' },
      { id: 'g2', label: 'Called', time: '10:18:02', detail: 'waiting for pickup', tone: 'amber' },
    ],
  },
  {
    id: '138',
    date: '8 Nov',
    wait: '8m',
    pickup: '2m',
    calls: 1,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '8m 00s',
    pickupFull: '2m 20s',
    timeline: [
      { id: 'h1', label: 'Added', time: '10:14:00', detail: 'by Omar', tone: 'dark' },
      { id: 'h2', label: 'Called', time: '10:22:00', detail: 'on phone', tone: 'amber' },
      { id: 'h3', label: 'Completed', time: '10:24:20', detail: 'by Omar', tone: 'green' },
    ],
  },
  {
    id: '139',
    date: '8 Nov',
    wait: '—',
    pickup: '—',
    calls: 0,
    status: 'Canceled',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: false,
    waitFull: '—',
    pickupFull: '—',
    timeline: [
      { id: 'i1', label: 'Added', time: '10:16:30', detail: 'by Omar', tone: 'dark' },
      { id: 'i2', label: 'Canceled', time: '10:19:00', detail: 'customer left', tone: 'red' },
    ],
  },
  {
    id: '140',
    date: '8 Nov',
    wait: '2m',
    pickup: '4m',
    calls: 1,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Sara',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: true,
    waitFull: '2m 30s',
    pickupFull: '4m 00s',
    timeline: [
      { id: 'j1', label: 'Added', time: '10:17:10', detail: 'by Sara', tone: 'dark' },
      { id: 'j2', label: 'Called', time: '10:19:40', detail: 'on phone', tone: 'amber' },
      { id: 'j3', label: 'Completed', time: '10:23:40', detail: 'by Sara', tone: 'green' },
    ],
  },
  {
    id: '141',
    date: '8 Nov',
    wait: '7m',
    pickup: '5m',
    calls: 2,
    status: 'Completed',
    branch: 'Branch 1',
    addedBy: 'Omar',
    fullDate: 'Sun, 8 Nov 2026',
    phoneLinked: false,
    note: 'No phone was linked, so the barista called it out twice.',
    waitFull: '7m 10s',
    pickupFull: '5m 02s',
    timeline: [
      { id: 'k1', label: 'Added', time: '10:19:04', detail: 'by Omar', tone: 'dark' },
      { id: 'k2', label: 'QR shown', time: '10:19:05', detail: 'not scanned', tone: 'muted' },
      { id: 'k3', label: 'Called', time: '10:24:14', detail: '(but out of the phone)', tone: 'amber' },
      { id: 'k4', label: 'Called again', time: '10:26:40', detail: '', tone: 'muted' },
      { id: 'k5', label: 'Completed', time: '10:27:14', detail: 'by Omar', tone: 'green' },
    ],
  },
]
