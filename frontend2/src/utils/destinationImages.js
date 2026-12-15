import { getDestinationStockImage } from '../data/indiaDestinations'

/**
 * Resolve a destination-specific local stock image.
 * Tries each query in order. Never falls back to a random/unrelated photo.
 */
export function resolveDestinationImage(...queries) {
  const seen = new Set()

  for (const query of queries.flat()) {
    const text = String(query || '').trim()
    if (!text) continue
    const key = text.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)

    const match = getDestinationStockImage(text)
    if (match) {
      return {
        available: true,
        imageUrl: match.imageUrl,
        placeName: match.name,
        message: null,
      }
    }
  }

  return {
    available: false,
    imageUrl: null,
    placeName: null,
    message: 'Destination image unavailable',
  }
}
