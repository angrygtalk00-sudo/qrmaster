export interface AdSlotSize {
  width: number
  height: number
  minHeight?: number
}

export interface AdSlotConfig {
  id: string
  label: string
  sizes: {
    wide: AdSlotSize
    medium?: AdSlotSize
    compact?: AdSlotSize
  }
}

export const adsEnabled = false

export const AD_SLOTS = {
  'top-banner': {
    id: 'qrmaster-top-banner',
    label: 'Top banner advertisement',
    sizes: {
      wide: { width: 728, height: 90 },
      medium: { width: 468, height: 60 },
      compact: { width: 320, height: 50 },
    },
  },
  'left-sidebar-upper': {
    id: 'qrmaster-left-sidebar-upper',
    label: 'Left sidebar upper advertisement',
    sizes: {
      wide: { width: 300, height: 600, minHeight: 600 },
    },
  },
  'left-sidebar-lower': {
    id: 'qrmaster-left-sidebar-lower',
    label: 'Left sidebar lower advertisement',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
  'right-sidebar-upper': {
    id: 'qrmaster-right-sidebar-upper',
    label: 'Right sidebar upper advertisement',
    sizes: {
      wide: { width: 300, height: 600, minHeight: 600 },
    },
  },
  'right-sidebar-lower': {
    id: 'qrmaster-right-sidebar-lower',
    label: 'Right sidebar lower advertisement',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
  'preview-column': {
    id: 'qrmaster-preview-column',
    label: 'Preview column advertisement',
    sizes: {
      wide: { width: 300, height: 100 },
    },
  },
  'features-hub': {
    id: 'qrmaster-features-hub',
    label: 'QR features hero advertisement',
    sizes: {
      wide: { width: 300, height: 100 },
    },
  },
  'feature-article-takeaways': {
    id: 'qrmaster-feature-article-takeaways',
    label: 'Feature article advertisement after key takeaways',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
  'feature-article-related': {
    id: 'qrmaster-feature-article-related',
    label: 'Feature article advertisement before related articles',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
  'how-to-benefits': {
    id: 'qrmaster-how-to-benefits',
    label: 'How to Use guide hero advertisement',
    sizes: {
      wide: { width: 300, height: 100 },
    },
  },
  'how-to-screenshots': {
    id: 'qrmaster-how-to-screenshots',
    label: 'How to Use guide advertisement after screenshot guide',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
} as const satisfies Record<string, AdSlotConfig>

export type AdSlotName = keyof typeof AD_SLOTS
