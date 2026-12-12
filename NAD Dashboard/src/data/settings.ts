export const defaultSettings = {
  qrExpiry: '4 hours',
  orderRestart: 'Every day at 4:00 AM',
  callAgain: '2 minutes',
  autoComplete: '15 minutes',
  readySound: 'Chime',
  screenLanguage: 'Follow the phone (Arabic / English)',
  offerWallet: true,
  notifyTabletOffline: true,
  notifyDailySummary: true,
  notifyLongWait: false,
}

export const qrExpiryOptions = ['1 hour', '2 hours', '4 hours', '8 hours', '12 hours', '24 hours']
export const orderRestartOptions = [
  'Every day at 4:00 AM',
  'Every day at 12:00 AM',
  'Every week',
  'Never',
]
export const callAgainOptions = ['1 minute', '2 minutes', '5 minutes', '10 minutes']
export const autoCompleteOptions = ['5 minutes', '10 minutes', '15 minutes', '30 minutes', 'Never']
export const readySoundOptions = ['Chime', 'Bell', 'Ping', 'Silent']
export const screenLanguageOptions = [
  'Follow the phone (Arabic / English)',
  'English',
  'Arabic',
]
