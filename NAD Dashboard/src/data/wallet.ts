export const walletStats = [
  {
    id: 'wallets',
    label: "Cards in customers' wallets",
    value: '1,284',
    icon: 'wallet',
    tone: 'red',
  },
  {
    id: 'added',
    label: 'Added this month',
    value: '305',
    icon: 'userPlus',
    tone: 'pink',
  },
  {
    id: 'return',
    label: 'Come back with a card',
    value: '38%',
    icon: 'refresh',
    tone: 'red',
  },
  {
    id: 'split',
    label: 'Apple / Google',
    value: '58 / 42%',
    icon: 'devices',
    tone: 'pink',
  },
] as const

export const defaultWalletSettings = {
  welcomeEn: 'Welcome back! Your card is ready.',
  welcomeAr: 'أهلاً بعودتك. بطاقتك جاهزة.',
  showVisits: true,
  showLastVisit: true,
  showMemberSince: false,
}
