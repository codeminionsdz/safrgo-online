import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format price with a clear currency suffix.
 * Keeps display consistent across the premium marketplace UI.
 */
export function formatPrice(price: number, currency: string = 'DZD'): string {
  const formattedAmount = price.toLocaleString('en-DZ')

  switch (currency) {
    case 'DZD':
      return `${formattedAmount} DZD`
    case 'USD':
      return `$${formattedAmount}`
    case 'SAR':
      return `${formattedAmount} SAR`
    case 'AED':
      return `${formattedAmount} AED`
    case 'EUR':
      return `€${formattedAmount}`
    default:
      return `${formattedAmount} ${currency}`
  }
}

/**
 * Generate a deterministic pseudo-rating for offers without real reviews.
 * This keeps marketplace cards feeling alive before the review system is fully populated.
 */
export function getPseudoRating(id: string, reviewsCount: number = 0): {
  rating: number
  label: string | null
} {
  if (reviewsCount > 0) {
    return { rating: 0, label: null }
  }

  let hash = 0
  for (let i = 0; i < id.length; i++) {
    const char = id.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }

  const normalized = Math.abs(hash % 100) / 100
  const rating = 4.0 + (normalized * 0.9)
  const roundedRating = Math.round(rating * 10) / 10

  return {
    rating: roundedRating,
    label: 'Trusted',
  }
}

