import {
  DESTINATIONS,
  findDestinationMeta,
  INDIA_DESTINATIONS,
  findIndiaDestination,
  getDestinationStockImage,
} from '../data/destinations'

export {
  DESTINATIONS,
  findDestinationMeta,
  INDIA_DESTINATIONS,
  findIndiaDestination,
  getDestinationStockImage,
}

/** Parse free-text trip destinations like "Manali, Himachal Pradesh, India". */
export function parseDestinationParts(destination = '') {
  const parts = String(destination || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

  const meta = findDestinationMeta(destination)
  if (parts.length >= 3) {
    return {
      destination: parts[0],
      state: parts[1],
      country: parts[2],
    }
  }
  if (parts.length === 2) {
    return {
      destination: parts[0],
      state: parts[1],
      country: meta?.country || 'India',
    }
  }
  return {
    destination: parts[0] || destination || '',
    state: meta?.state || '',
    country: meta?.country || 'India',
  }
}
