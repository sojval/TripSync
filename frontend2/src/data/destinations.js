import { INDIA_DESTINATIONS, findIndiaDestination, getDestinationStockImage } from './indiaDestinations'

/** Explore India cards — curated subset of the top-50 stock catalog. */
export const DESTINATIONS = [
  'manali',
  'goa',
  'kashmir',
  'jaipur',
  'kerala',
  'meghalaya',
  'rishikesh',
  'lonavala',
].map((id) => {
  const item = INDIA_DESTINATIONS.find((destination) => destination.id === id)
  return {
    id: item.id,
    name: item.name,
    state: item.state,
    country: item.country,
    blurb: item.blurb,
    vibe: item.vibe,
    image: `/images/destinations/${item.id}.jpg`,
  }
})

export function findDestinationMeta(destination = '') {
  return findIndiaDestination(destination) || null
}

export { INDIA_DESTINATIONS, findIndiaDestination, getDestinationStockImage }
