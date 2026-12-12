export const brandColorPresets = [
  { id: 'brown', label: 'Brown', value: '#6B3A22' },
  { id: 'teal', label: 'Teal', value: '#0E8367' },
  { id: 'blue', label: 'Blue', value: '#1D4ED8' },
  { id: 'purple', label: 'Purple', value: '#6D28D9' },
] as const

export const defaultBranding = {
  cafeName: 'Café NAD',
  arabicName: 'مقهى ناد',
  brandColor: '#6B3A22',
  showPoweredBy: true,
  logoUrl: null as string | null,
}
