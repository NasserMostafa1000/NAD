export const subscriptionPlans = [
  {
    id: 'basic',
    name: 'Basic',
    icon: 'store',
    price: 'AED 1,900',
    unit: '/ branch / year',
    current: false,
    features: [
      'Unlimited orders and alerts',
      'Customer screen with NAD logo',
      'Wallet card in NAD design',
      'Dashboard and order history',
    ],
    cta: 'Switch at renewal',
    ctaTone: 'outline',
  },
  {
    id: 'branded',
    name: 'Branded',
    icon: 'crown',
    price: 'AED 2,900',
    unit: '/ branch / year',
    current: true,
    features: [
      'Everything in Basic',
      'Your logo, name and colour on customer screens',
      'Wallet card in your brand',
      'Custom welcome message',
    ],
    cta: 'Add a Branch',
    ctaTone: 'primary',
  },
] as const

export const invoices = [
  {
    id: 'INV-0012',
    date: '26 Oct 2025',
    plan: 'Branded',
    branches: 2,
    amount: 'AED 5,800',
    status: 'Paid',
  },
  {
    id: 'INV-0007',
    date: '26 Oct 2024',
    plan: 'Branded',
    branches: 1,
    amount: 'AED 2,900',
    status: 'Paid',
  },
] as const

export const paymentMethod = {
  label: 'Card ending •••• 4242',
  hint: 'charged yearly',
}
