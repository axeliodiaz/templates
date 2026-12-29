/** Fictitious revenue analytics fixtures. Headlines follow the public demo; series are generated. */

function wave(length, base, amp, phase) {
  return Array.from({ length }, (_, i) => {
    const t = i / Math.max(length - 1, 1)
    return Math.round(base + Math.sin((t + phase) * Math.PI * 2) * amp + Math.cos(t * Math.PI * 3 + phase) * amp * 0.35)
  })
}

function labelsFor(days, end = new Date('2026-03-09T12:00:00Z')) {
  const out = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end)
    d.setUTCDate(end.getUTCDate() - i)
    out.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }))
  }
  return out
}

const CHANNELS = [
  { id: 'organic', label: 'Organic', color: '#3a5ec4' },
  { id: 'paid', label: 'Paid ads', color: '#c45c7a' },
  { id: 'referral', label: 'Referral', color: '#2a9d8f' },
  { id: 'email', label: 'Email', color: '#7b6bb0' },
]

const RANGES = {
  '7d': {
    id: '7d',
    label: 'Last 7 days',
    days: 7,
    compare: 'This week vs. last week',
    stats: [
      { id: 'gross', label: 'Gross revenue', value: '$96,412', delta: '12.5%', direction: 'up', good: 'up', bars: [42, 48, 45, 52, 58, 61, 66] },
      { id: 'customers', label: 'Active customers', value: '2,847', delta: '8.2%', direction: 'up', good: 'up', bars: [30, 34, 33, 38, 41, 44, 47] },
      { id: 'conversion', label: 'Conversion', value: '3.24%', delta: '0.4%', direction: 'up', good: 'up', bars: [28, 30, 29, 32, 31, 34, 36] },
      { id: 'refund', label: 'Refund rate', value: '1.8%', delta: '0.3%', direction: 'down', good: 'down', bars: [22, 20, 21, 19, 18, 17, 16] },
    ],
    channelTotal: '$96.4k',
    channelDelta: '+$7.9k',
    breakdown: [
      { label: 'Gross sales', value: '$104,210', tone: 'up', spark: [40, 44, 42, 48, 52, 55, 60] },
      { label: 'Discounts', value: '−$4,180', tone: 'down', spark: [18, 20, 19, 22, 21, 24, 23] },
      { label: 'Refunds', value: '−$1,734', tone: 'down', spark: [12, 14, 13, 15, 14, 16, 15] },
      { label: 'Shipping', value: '$2,940', tone: 'up', spark: [16, 17, 18, 17, 19, 20, 21] },
      { label: 'Taxes', value: '$8,316', tone: 'flat', spark: [24, 24, 25, 25, 26, 26, 27] },
      { label: 'Net revenue', value: '$96,412', tone: 'up', spark: [38, 41, 40, 46, 50, 54, 58] },
    ],
    products: [
      { label: 'Annual plan', value: '$38,400', share: 100 },
      { label: 'Team seats', value: '$24,150', share: 63 },
      { label: 'Monthly plan', value: '$18,920', share: 49 },
      { label: 'Add-ons', value: '$9,640', share: 25 },
    ],
    sessions: { value: '16.4k', delta: '+2.3k', current: wave(7, 2100, 280, 0.1), previous: wave(7, 1800, 180, 0.4) },
    aov: { value: '$141', delta: '+$17', current: wave(7, 128, 14, 0.2), previous: wave(7, 116, 10, 0.5) },
    channelSeries: {
      organic: wave(7, 4200, 500, 0.05),
      paid: wave(7, 3600, 420, 0.3),
      referral: wave(7, 1800, 260, 0.55),
      email: wave(7, 1200, 180, 0.8),
    },
  },
  '30d': {
    id: '30d',
    label: 'Last 30 days',
    days: 30,
    compare: 'This period vs. the one before',
    stats: [
      { id: 'gross', label: 'Gross revenue', value: '$414,572', delta: '12.5%', direction: 'up', good: 'up', bars: [40, 46, 44, 50, 55, 60, 64, 68] },
      { id: 'customers', label: 'Active customers', value: '5,904', delta: '8.2%', direction: 'up', good: 'up', bars: [32, 36, 38, 40, 43, 46, 49, 52] },
      { id: 'conversion', label: 'Conversion', value: '3.28%', delta: '0.4%', direction: 'up', good: 'up', bars: [27, 29, 30, 31, 33, 34, 35, 36] },
      { id: 'refund', label: 'Refund rate', value: '1.8%', delta: '0.3%', direction: 'down', good: 'down', bars: [21, 20, 19, 19, 18, 18, 17, 16] },
    ],
    channelTotal: '$414.5k',
    channelDelta: '+$34k',
    breakdown: [
      { label: 'Gross sales', value: '$448,103', tone: 'up', spark: [42, 46, 48, 52, 55, 58, 62, 66] },
      { label: 'Discounts', value: '−$17,974', tone: 'down', spark: [16, 18, 17, 19, 20, 21, 22, 21] },
      { label: 'Refunds', value: '−$7,456', tone: 'down', spark: [11, 12, 13, 12, 14, 13, 15, 14] },
      { label: 'Shipping', value: '$12,642', tone: 'up', spark: [15, 16, 17, 18, 18, 19, 20, 21] },
      { label: 'Taxes', value: '$35,759', tone: 'flat', spark: [22, 23, 23, 24, 24, 25, 25, 26] },
      { label: 'Net revenue', value: '$414,572', tone: 'up', spark: [40, 44, 46, 50, 54, 57, 61, 64] },
    ],
    products: [
      { label: 'Annual plan', value: '$165,120', share: 100 },
      { label: 'Team seats', value: '$103,845', share: 63 },
      { label: 'Monthly plan', value: '$81,356', share: 49 },
      { label: 'Add-ons', value: '$41,452', share: 25 },
    ],
    sessions: { value: '70.5k', delta: '+10.1k', current: wave(30, 2200, 320, 0.12), previous: wave(30, 1900, 200, 0.42) },
    aov: { value: '$141', delta: '+$17', current: wave(30, 130, 12, 0.18), previous: wave(30, 118, 9, 0.48) },
    channelSeries: {
      organic: wave(30, 4300, 620, 0.08),
      paid: wave(30, 3500, 540, 0.28),
      referral: wave(30, 1750, 280, 0.52),
      email: wave(30, 1180, 200, 0.76),
    },
  },
  '90d': {
    id: '90d',
    label: 'Last 90 days',
    days: 90,
    compare: 'This period vs. the one before',
    stats: [
      { id: 'gross', label: 'Gross revenue', value: '$1,186,240', delta: '9.4%', direction: 'up', good: 'up', bars: [36, 40, 44, 48, 52, 55, 58, 62] },
      { id: 'customers', label: 'Active customers', value: '8,412', delta: '6.1%', direction: 'up', good: 'up', bars: [28, 31, 34, 36, 39, 41, 44, 46] },
      { id: 'conversion', label: 'Conversion', value: '3.11%', delta: '0.2%', direction: 'up', good: 'up', bars: [26, 27, 28, 29, 30, 31, 31, 32] },
      { id: 'refund', label: 'Refund rate', value: '1.9%', delta: '0.1%', direction: 'down', good: 'down', bars: [20, 20, 19, 19, 18, 18, 18, 17] },
    ],
    channelTotal: '$1.19M',
    channelDelta: '+$86k',
    breakdown: [
      { label: 'Gross sales', value: '$1,274,880', tone: 'up', spark: [38, 42, 46, 50, 54, 57, 60, 64] },
      { label: 'Discounts', value: '−$48,210', tone: 'down', spark: [15, 16, 17, 18, 18, 19, 20, 20] },
      { label: 'Refunds', value: '−$21,640', tone: 'down', spark: [10, 11, 12, 12, 13, 13, 14, 14] },
      { label: 'Shipping', value: '$36,180', tone: 'up', spark: [14, 15, 16, 17, 18, 18, 19, 20] },
      { label: 'Taxes', value: '$102,410', tone: 'flat', spark: [21, 22, 22, 23, 23, 24, 24, 25] },
      { label: 'Net revenue', value: '$1,186,240', tone: 'up', spark: [36, 40, 44, 48, 51, 55, 58, 62] },
    ],
    products: [
      { label: 'Annual plan', value: '$472,400', share: 100 },
      { label: 'Team seats', value: '$297,180', share: 63 },
      { label: 'Monthly plan', value: '$232,640', share: 49 },
      { label: 'Add-ons', value: '$118,520', share: 25 },
    ],
    sessions: { value: '198.2k', delta: '+18.4k', current: wave(90, 2100, 340, 0.1), previous: wave(90, 1860, 220, 0.4) },
    aov: { value: '$138', delta: '+$11', current: wave(90, 126, 11, 0.16), previous: wave(90, 118, 8, 0.46) },
    channelSeries: {
      organic: wave(90, 4100, 700, 0.06),
      paid: wave(90, 3400, 580, 0.26),
      referral: wave(90, 1680, 300, 0.5),
      email: wave(90, 1120, 210, 0.74),
    },
  },
}

export const REVENUE_RANGES = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
]

export const REVENUE_NAV = [
  { id: 'home', label: 'Home', group: 'main' },
  { id: 'revenue', label: 'Revenue', group: 'main' },
  { id: 'invoices', label: 'Invoices', group: 'main', badge: '12' },
  { id: 'payouts', label: 'Payouts', group: 'main' },
  { id: 'customers', label: 'Customers', group: 'main' },
  { id: 'online', label: 'Online store', group: 'channels' },
  { id: 'marketplace', label: 'Marketplace', group: 'channels' },
  { id: 'wholesale', label: 'Wholesale', group: 'channels' },
  { id: 'subscriptions', label: 'Subscriptions', group: 'channels' },
]

export const REVENUE_CHANNELS = CHANNELS

export function revenueDataset(rangeId) {
  const range = RANGES[rangeId] || RANGES['7d']
  return {
    ...range,
    labels: labelsFor(range.days),
    channels: CHANNELS.map((channel) => ({
      ...channel,
      values: range.channelSeries[channel.id],
    })),
  }
}

export const REVENUE_DEFINITION = {
  type: 'revenue-analytics',
  workspace: 'Northline',
  user: { name: 'Jordan Hale', email: 'jordan@northline.example' },
  defaultRange: '7d',
  ranges: REVENUE_RANGES,
}
