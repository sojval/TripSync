/**
 * Fills missing destination images via Wikimedia Commons Special:FilePath
 * (direct file names, no Wikipedia REST rate limits).
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, '../public/images/destinations')
const USER_AGENT = 'TripSyncDestinationImages/1.0 (local project; educational use)'

/** Destination-specific Commons file names (one photo per place). */
const FILES = {
  delhi: 'India_Gate_in_New_Delhi_03-2016.jpg',
  varanasi: 'Varanasi_Ghats.jpg',
  kashmir: 'Dal_Lake,_Srinagar.jpg',
  manali: 'Mountains,_Manali,_Himachal_Pradesh.jpg',
  kerala: 'House_Boat_on_Kerala_Backwaters.jpg',
  pondicherry: 'Promenade_Beach,_Pondicherry.jpg',
  hyderabad: 'Charminar_Hyderabad_India.jpg',
  kolkata: 'Victoria_Memorial_Kolkata_panorama.jpg',
  puri: 'Jagannath_Temple,_Puri.jpg',
  bhubaneswar: 'Lingaraja_Temple,_Bhubaneswar.jpg',
  gangtok: 'Gangtok_view.jpg',
  kaziranga: 'One_horned_Rhino,_Kaziranga_National_Park.jpg',
  'rann-of-kutch': 'White_Rann_of_Kutch.jpg',
  'ajanta-ellora': 'Ajanta_Caves,_Maharashtra.jpg',
  ahmedabad: 'Sabarmati_Ashram_Ahmedabad.jpg',
  lonavala: 'Lonavala_Lake.jpg',
  dwarka: 'Dwarkadhish_Temple.jpg',
  meghalaya: 'Living_Root_Bridge,_Nongriat,_Meghalaya.jpg',
  shillong: 'Shillong_Peak_View.jpg',
  tawang: 'Tawang_Monastery.jpg',
  nainital: 'Nainital_Lake.jpg',
  dharamshala: 'McLeod_Ganj.jpg',
  khajuraho: 'Khajuraho_Temples.jpg',
  gokarna: 'Om_Beach,_Gokarna.jpg',
}

// Alternate filenames if the primary one 404s.
const ALTERNATES = {
  delhi: ['India_Gate.jpg', 'Rashtrapati_Bhavan.jpg'],
  varanasi: ['Ghats_in_Varanasi.jpg', 'Dashashwamedh_Ghat,_Varanasi.jpg'],
  kashmir: ['Dal_Lake_and_Shankaracharya_hill.jpg', 'Shikara_on_Dal_Lake.jpg'],
  manali: ['Beas_River_in_Manali.jpg', 'Kullu_Valley_near_Manali,_Himachal_Pradesh,_India.jpg'],
  kerala: ['Kerala_backwaters.jpg', 'Alleppey_Backwaters.jpg'],
  pondicherry: ['Pondicherry_beach.jpg', 'French_War_Memorial,_Pondicherry.jpg'],
  hyderabad: ['Charminar.jpg', 'Charminar_during_Ramzan.jpg'],
  kolkata: ['Victoria_Memorial,_Kolkata.jpg', 'Howrah_Bridge_at_night.jpg'],
  puri: ['Jagannath_Temple_Puri.jpg', 'Puri_Beach.jpg'],
  bhubaneswar: ['Lingaraj_Temple.jpg', 'Mukteshvara_Temple.jpg'],
  gangtok: ['Gangtok.jpg', 'MG_Marg,_Gangtok.jpg'],
  kaziranga: ['Indian_Rhinoceros_at_Kaziranga.jpg', 'Kaziranga_National_Park.jpg'],
  'rann-of-kutch': ['Great_Rann_of_Kutch.jpg', 'Rann_Utsav.jpg'],
  'ajanta-ellora': ['Ajanta_Caves.jpg', 'Ellora_Caves.jpg'],
  ahmedabad: ['Ahmedabad_Gujarat.jpg', 'Adalaj_Stepwell.jpg'],
  lonavala: ['Lonavla.jpg', 'Bhushi_Dam.jpg'],
  dwarka: ['Dwarka_Beach.jpg', 'Bet_Dwarka.jpg'],
  meghalaya: ['Double_Decker_Living_Root_Bridge.jpg', 'Nohkalikai_Falls.jpg'],
  shillong: ['Shillong.jpg', 'Ward%27s_Lake,_Shillong.jpg'],
  tawang: ['Tawang_Monastery_Arunachal_Pradesh.jpg', 'Tawang.jpg'],
  nainital: ['Nainital.jpg', 'Naini_Lake.jpg'],
  dharamshala: ['Dharamshala.jpg', 'Tsuglagkhang_Complex.jpg'],
  khajuraho: ['Khajuraho.jpg', 'Lakshmana_Temple,_Khajuraho.jpg'],
  gokarna: ['Gokarna_Beach.jpg', 'Kudle_Beach.jpg'],
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms))
}

async function downloadCandidate(fileName, destination) {
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=1600`
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const type = response.headers.get('content-type') || ''
  if (!type.startsWith('image/')) {
    throw new Error(`Not an image (${type})`)
  }
  const buffer = Buffer.from(await response.arrayBuffer())
  if (buffer.length < 8_000) {
    throw new Error('File too small')
  }
  await fs.writeFile(destination, buffer)
  return buffer.length
}

async function main() {
  await fs.mkdir(outDir, { recursive: true })
  const ids = Object.keys(FILES)
  let ok = 0

  for (const id of ids) {
    const target = path.join(outDir, `${id}.jpg`)
    const existing = await fs.stat(target).catch(() => null)
    if (existing && existing.size > 10_000) {
      console.log(`SKIP ${id}`)
      ok += 1
      continue
    }

    const candidates = [FILES[id], ...(ALTERNATES[id] || [])]
    let saved = false
    for (const fileName of candidates) {
      try {
        const bytes = await downloadCandidate(fileName, target)
        console.log(`OK   ${id} (${Math.round(bytes / 1024)} KB) <- ${fileName}`)
        ok += 1
        saved = true
        break
      } catch (error) {
        console.log(`try  ${id}: ${fileName} -> ${error.message}`)
      }
      await sleep(400)
    }

    if (!saved) {
      console.error(`FAIL ${id}`)
    }
    await sleep(700)
  }

  console.log(`\nReady: ${ok}/${ids.length} previously missing filled (plus any skips)`)
  const all = await fs.readdir(outDir)
  const jpgs = all.filter((f) => f.endsWith('.jpg'))
  console.log(`Total images in folder: ${jpgs.length}`)
  const missing = ids.filter((id) => !jpgs.includes(`${id}.jpg`))
  if (missing.length) {
    console.log('Still missing:', missing.join(', '))
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
