/**
 * Downloads destination-specific photos into public/images/destinations
 * using Wikipedia page summaries (no API key required).
 *
 * Usage: node scripts/download-destination-images.mjs
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'public', 'images', 'destinations')
const catalogPath = path.join(root, 'src', 'data', 'indiaDestinations.js')

const USER_AGENT = 'TripSyncDestinationImages/1.0 (local project; educational use)'

const DESTINATIONS = [
  { id: 'agra', wiki: 'Agra' },
  { id: 'jaipur', wiki: 'Jaipur' },
  { id: 'delhi', wiki: 'Delhi' },
  { id: 'varanasi', wiki: 'Varanasi' },
  { id: 'ladakh', wiki: 'Ladakh' },
  { id: 'rishikesh', wiki: 'Rishikesh' },
  { id: 'kashmir', wiki: 'Srinagar' },
  { id: 'manali', wiki: 'Manali,_Himachal_Pradesh' },
  { id: 'shimla', wiki: 'Shimla' },
  { id: 'amritsar', wiki: 'Amritsar' },
  { id: 'jim-corbett', wiki: 'Jim_Corbett_National_Park' },
  { id: 'haridwar', wiki: 'Haridwar' },
  { id: 'jaisalmer', wiki: 'Jaisalmer' },
  { id: 'udaipur', wiki: 'Udaipur' },
  { id: 'ranthambore', wiki: 'Ranthambore_National_Park' },
  { id: 'mathura', wiki: 'Mathura' },
  { id: 'spiti', wiki: 'Spiti_Valley' },
  { id: 'kerala', wiki: 'Kerala_backwaters' },
  { id: 'munnar', wiki: 'Munnar' },
  { id: 'goa', wiki: 'Goa' },
  { id: 'hampi', wiki: 'Hampi' },
  { id: 'mysore', wiki: 'Mysore_Palace' },
  { id: 'coorg', wiki: 'Kodagu' },
  { id: 'andaman', wiki: 'Andaman_and_Nicobar_Islands' },
  { id: 'mahabalipuram', wiki: 'Mamallapuram' },
  { id: 'pondicherry', wiki: 'Pondicherry' },
  { id: 'ooty', wiki: 'Ooty' },
  { id: 'hyderabad', wiki: 'Charminar' },
  { id: 'kochi', wiki: 'Kochi' },
  { id: 'darjeeling', wiki: 'Darjeeling' },
  { id: 'kolkata', wiki: 'Victoria_Memorial,_Kolkata' },
  { id: 'puri', wiki: 'Puri' },
  { id: 'bhubaneswar', wiki: 'Lingaraja_Temple' },
  { id: 'gangtok', wiki: 'Gangtok' },
  { id: 'sundarbans', wiki: 'Sundarbans' },
  { id: 'kaziranga', wiki: 'Kaziranga_National_Park' },
  { id: 'mumbai', wiki: 'Gateway_of_India' },
  { id: 'rann-of-kutch', wiki: 'Rann_of_Kutch' },
  { id: 'ajanta-ellora', wiki: 'Ajanta_Caves' },
  { id: 'jodhpur', wiki: 'Jodhpur' },
  { id: 'ahmedabad', wiki: 'Ahmedabad' },
  { id: 'lonavala', wiki: 'Lonavala' },
  { id: 'dwarka', wiki: 'Dwarka' },
  { id: 'meghalaya', wiki: 'Living_root_bridges' },
  { id: 'shillong', wiki: 'Shillong' },
  { id: 'tawang', wiki: 'Tawang_Monastery' },
  { id: 'nainital', wiki: 'Nainital' },
  { id: 'dharamshala', wiki: 'Dharamshala' },
  { id: 'khajuraho', wiki: 'Khajuraho' },
  { id: 'gokarna', wiki: 'Gokarna' },
]

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchWithRetry(url, init = {}, attempts = 6) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const response = await fetch(url, {
      ...init,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: init.accept || '*/*',
        ...(init.headers || {}),
      },
    })
    if (response.ok) return response
    lastError = new Error(`HTTP ${response.status} for ${url}`)
    if (response.status === 429 || response.status >= 500) {
      await sleep(1500 * attempt * attempt)
      continue
    }
    throw lastError
  }
  throw lastError
}

async function fetchJson(url) {
  const response = await fetchWithRetry(url, { accept: 'application/json' })
  return response.json()
}

async function resolveImageUrl(wikiTitle) {
  const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`
  const summary = await fetchJson(summaryUrl)
  const fromSummary = summary?.originalimage?.source || summary?.thumbnail?.source
  if (fromSummary) return fromSummary

  // Fallback: Commons search for a photo file related to the place name.
  const searchTerm = wikiTitle.replaceAll('_', ' ')
  const commonsUrl =
    'https://commons.wikimedia.org/w/api.php'
    + `?action=query&format=json&origin=*`
    + `&generator=search&gsrnamespace=6&gsrlimit=5`
    + `&gsrsearch=${encodeURIComponent(searchTerm)}`
    + `&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1600`

  const commons = await fetchJson(commonsUrl)
  const pages = Object.values(commons?.query?.pages || {})
  const photo = pages.find((page) => {
    const mime = page?.imageinfo?.[0]?.mime || ''
    return mime.startsWith('image/') && !mime.includes('svg')
  })
  return photo?.imageinfo?.[0]?.thumburl || photo?.imageinfo?.[0]?.url || null
}

async function downloadFile(url, destination) {
  const response = await fetchWithRetry(url)
  const buffer = Buffer.from(await response.arrayBuffer())
  await fs.writeFile(destination, buffer)
  return buffer.length
}

async function main() {
  await fs.mkdir(outDir, { recursive: true })
  const results = []

  for (const item of DESTINATIONS) {
    const target = path.join(outDir, `${item.id}.jpg`)
    try {
      const existing = await fs.stat(target).catch(() => null)
      if (existing && existing.size > 10_000) {
        console.log(`SKIP  ${item.id} (already present)`)
        results.push({ id: item.id, ok: true, skipped: true })
        continue
      }

      const imageUrl = await resolveImageUrl(item.wiki)
      if (!imageUrl) {
        throw new Error('No image URL found')
      }

      const bytes = await downloadFile(imageUrl, target)
      console.log(`OK    ${item.id} (${Math.round(bytes / 1024)} KB) <- ${item.wiki}`)
      results.push({ id: item.id, ok: true, bytes })
      await sleep(1200)
    } catch (error) {
      console.error(`FAIL  ${item.id}: ${error.message}`)
      results.push({ id: item.id, ok: false, error: error.message })
    }
  }

  const failed = results.filter((r) => !r.ok)
  const ok = results.filter((r) => r.ok)
  console.log(`\nDone: ${ok.length}/${results.length} images ready`)
  if (failed.length) {
    console.log('Failed:', failed.map((f) => f.id).join(', '))
    process.exitCode = 1
  }

  // Touch catalog so Vite picks up that assets exist.
  await fs.access(catalogPath)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
