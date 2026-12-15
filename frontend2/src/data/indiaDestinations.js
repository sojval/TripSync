/**
 * Top 50 popular travel destinations in India.
 * Images live in /public/images/destinations/{id}.jpg
 */
export const INDIA_DESTINATIONS = [
  { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', country: 'India', vibe: 'Heritage', blurb: 'Home of the Taj Mahal and Mughal monuments.', aliases: ['taj mahal'] },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', country: 'India', vibe: 'Heritage', blurb: 'Pink sandstone, palace courtyards and the old city.', aliases: ['pink city'] },
  { id: 'delhi', name: 'Delhi', state: 'Delhi', country: 'India', vibe: 'Capital', blurb: 'Monuments, markets and layers of Indian history.', aliases: ['new delhi', 'newdelhi'] },
  { id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', country: 'India', vibe: 'Spiritual', blurb: 'Ghats along the Ganges and ancient temple streets.', aliases: ['banaras', 'benaras', 'kashi'] },
  { id: 'ladakh', name: 'Ladakh', state: 'Ladakh', country: 'India', vibe: 'High desert', blurb: 'Monasteries, passes and stark Himalayan landscapes.', aliases: ['leh', 'leh ladakh'] },
  { id: 'rishikesh', name: 'Rishikesh', state: 'Uttarakhand', country: 'India', vibe: 'River & retreat', blurb: 'River light, foothill trails and evenings by the Ganges.', aliases: [] },
  { id: 'kashmir', name: 'Kashmir', state: 'Jammu & Kashmir', country: 'India', vibe: 'Alpine escape', blurb: 'Still water, cedar valleys and snow-lined peaks.', aliases: ['srinagar', 'dal lake'] },
  { id: 'manali', name: 'Manali', state: 'Himachal Pradesh', country: 'India', vibe: 'Mountain air', blurb: 'Pine forests, river bends and high Himalayan air.', aliases: [] },
  { id: 'shimla', name: 'Shimla', state: 'Himachal Pradesh', country: 'India', vibe: 'Hill station', blurb: 'Colonial ridges, pine walks and mountain views.', aliases: [] },
  { id: 'amritsar', name: 'Amritsar', state: 'Punjab', country: 'India', vibe: 'Faith & food', blurb: 'Golden Temple and warm Punjabi hospitality.', aliases: ['golden temple'] },
  { id: 'jim-corbett', name: 'Jim Corbett', state: 'Uttarakhand', country: 'India', vibe: 'Wildlife', blurb: 'Forest trails and India’s oldest national park.', aliases: ['corbett', 'corbett national park'] },
  { id: 'haridwar', name: 'Haridwar', state: 'Uttarakhand', country: 'India', vibe: 'Spiritual', blurb: 'Sacred ghats and evening aarti on the Ganges.', aliases: [] },
  { id: 'jaisalmer', name: 'Jaisalmer', state: 'Rajasthan', country: 'India', vibe: 'Desert', blurb: 'Golden fort walls and Thar desert dunes.', aliases: ['golden city'] },
  { id: 'udaipur', name: 'Udaipur', state: 'Rajasthan', country: 'India', vibe: 'Lakes', blurb: 'Lake palaces and soft evening light.', aliases: ['city of lakes'] },
  { id: 'ranthambore', name: 'Ranthambore', state: 'Rajasthan', country: 'India', vibe: 'Wildlife', blurb: 'Tiger country among fort ruins and dry forest.', aliases: ['ranthambhore'] },
  { id: 'mathura', name: 'Mathura', state: 'Uttar Pradesh', country: 'India', vibe: 'Spiritual', blurb: 'Temples and festivals in Krishna’s city.', aliases: ['vrindavan'] },
  { id: 'spiti', name: 'Spiti Valley', state: 'Himachal Pradesh', country: 'India', vibe: 'Remote peaks', blurb: 'Cold desert monasteries and open sky roads.', aliases: ['spiti'] },
  { id: 'kerala', name: 'Kerala', state: 'Kerala', country: 'India', vibe: 'Backwaters', blurb: 'Houseboats through palm-lined waterways.', aliases: ['backwaters', 'alleppey', 'alappuzha'] },
  { id: 'munnar', name: 'Munnar', state: 'Kerala', country: 'India', vibe: 'Tea hills', blurb: 'Rolling tea estates in the Western Ghats.', aliases: [] },
  { id: 'goa', name: 'Goa', state: 'Goa', country: 'India', vibe: 'Coastal days', blurb: 'Salt air, slow mornings and a long golden coastline.', aliases: ['north goa', 'south goa'] },
  { id: 'hampi', name: 'Hampi', state: 'Karnataka', country: 'India', vibe: 'Ruins', blurb: 'Boulder landscapes and Vijayanagara temple ruins.', aliases: [] },
  { id: 'mysore', name: 'Mysore', state: 'Karnataka', country: 'India', vibe: 'Palace city', blurb: 'Palace lights, markets and quiet heritage streets.', aliases: ['mysuru'] },
  { id: 'coorg', name: 'Coorg', state: 'Karnataka', country: 'India', vibe: 'Coffee hills', blurb: 'Misty estates and green Western Ghats valleys.', aliases: ['kodagu'] },
  { id: 'andaman', name: 'Andaman', state: 'Andaman & Nicobar', country: 'India', vibe: 'Islands', blurb: 'Clear water, reefs and quiet island mornings.', aliases: ['andaman and nicobar', 'port blair', 'havelock'] },
  { id: 'mahabalipuram', name: 'Mahabalipuram', state: 'Tamil Nadu', country: 'India', vibe: 'Shore temples', blurb: 'Rock-cut temples by the Bay of Bengal.', aliases: ['mamallapuram'] },
  { id: 'pondicherry', name: 'Pondicherry', state: 'Puducherry', country: 'India', vibe: 'Coastal heritage', blurb: 'French Quarter streets and a calm seaside promenade.', aliases: ['puducherry', 'pondy'] },
  { id: 'ooty', name: 'Ooty', state: 'Tamil Nadu', country: 'India', vibe: 'Nilgiris', blurb: 'Tea gardens and cool Nilgiri hill air.', aliases: ['udhagamandalam'] },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', country: 'India', vibe: 'City & heritage', blurb: 'Charminar lanes, lakes and Deccani food.', aliases: [] },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', country: 'India', vibe: 'Harbour city', blurb: 'Chinese fishing nets and spice-route history.', aliases: ['cochin', 'ernakulam'] },
  { id: 'darjeeling', name: 'Darjeeling', state: 'West Bengal', country: 'India', vibe: 'Tea hills', blurb: 'Toy trains, tea slopes and Kanchenjunga views.', aliases: [] },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', country: 'India', vibe: 'Culture', blurb: 'Colonial avenues, river banks and literary cafés.', aliases: ['calcutta'] },
  { id: 'puri', name: 'Puri', state: 'Odisha', country: 'India', vibe: 'Temple coast', blurb: 'Jagannath Temple and a long Bay of Bengal beach.', aliases: [] },
  { id: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', country: 'India', vibe: 'Temple city', blurb: 'Ancient temples and Odisha’s modern capital.', aliases: [] },
  { id: 'gangtok', name: 'Gangtok', state: 'Sikkim', country: 'India', vibe: 'Himalayan town', blurb: 'Monasteries and mountain roads in Sikkim.', aliases: [] },
  { id: 'sundarbans', name: 'Sundarbans', state: 'West Bengal', country: 'India', vibe: 'Mangroves', blurb: 'Tidal forests and tiger country by boat.', aliases: [] },
  { id: 'kaziranga', name: 'Kaziranga', state: 'Assam', country: 'India', vibe: 'Wildlife', blurb: 'One-horned rhinos across floodplain grasslands.', aliases: [] },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', country: 'India', vibe: 'City energy', blurb: 'Seafronts, street food and the country’s busiest city.', aliases: ['bombay'] },
  { id: 'rann-of-kutch', name: 'Rann of Kutch', state: 'Gujarat', country: 'India', vibe: 'White desert', blurb: 'Salt flats glowing under the desert moon.', aliases: ['kutch', 'white rann'] },
  { id: 'ajanta-ellora', name: 'Ajanta Ellora', state: 'Maharashtra', country: 'India', vibe: 'Cave temples', blurb: 'Rock-cut caves carved across centuries.', aliases: ['ajanta', 'ellora', 'ajanta and ellora'] },
  { id: 'jodhpur', name: 'Jodhpur', state: 'Rajasthan', country: 'India', vibe: 'Blue city', blurb: 'Blue houses below Mehrangarh Fort.', aliases: ['blue city'] },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', country: 'India', vibe: 'Heritage city', blurb: 'Pols, stepwells and a living old city.', aliases: ['amdavad'] },
  { id: 'lonavala', name: 'Lonavala', state: 'Maharashtra', country: 'India', vibe: 'Weekend reset', blurb: 'Monsoon ridges, quiet lakes and green Western Ghats.', aliases: ['lonavla'] },
  { id: 'dwarka', name: 'Dwarka', state: 'Gujarat', country: 'India', vibe: 'Coastal temple', blurb: 'Sacred shoreline town on Gujarat’s west coast.', aliases: [] },
  { id: 'meghalaya', name: 'Meghalaya', state: 'Meghalaya', country: 'India', vibe: 'Forest trails', blurb: 'Cloud forests, living roots and waterfalls.', aliases: ['cherrapunji', 'sohra'] },
  { id: 'shillong', name: 'Shillong', state: 'Meghalaya', country: 'India', vibe: 'Hill capital', blurb: 'Pine hills and a cool northeast capital.', aliases: [] },
  { id: 'tawang', name: 'Tawang', state: 'Arunachal Pradesh', country: 'India', vibe: 'Monastery hills', blurb: 'High-altitude monastery town near the Himalayan border.', aliases: [] },
  { id: 'nainital', name: 'Nainital', state: 'Uttarakhand', country: 'India', vibe: 'Lake hills', blurb: 'A quiet lake ringed by Kumaon hills.', aliases: [] },
  { id: 'dharamshala', name: 'Dharamshala', state: 'Himachal Pradesh', country: 'India', vibe: 'Mountain town', blurb: 'Tibetan culture beneath Dhauladhar peaks.', aliases: ['mcleod ganj', 'macleodganj'] },
  { id: 'khajuraho', name: 'Khajuraho', state: 'Madhya Pradesh', country: 'India', vibe: 'Temple art', blurb: 'UNESCO temples carved in fine sandstone.', aliases: [] },
  { id: 'gokarna', name: 'Gokarna', state: 'Karnataka', country: 'India', vibe: 'Temple beach', blurb: 'Quiet beaches and a slower coastal rhythm.', aliases: [] },
]

export function destinationImagePath(id) {
  const base = import.meta.env.BASE_URL || '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  return `${normalizedBase}images/destinations/${id}.jpg`
}

function normalize(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

/** Match a free-text trip destination to the nearest catalog entry. */
export function findIndiaDestination(destination = '', state = '') {
  const haystack = normalize([destination, state].filter(Boolean).join(' '))
  if (!haystack) return null

  let best = null
  let bestScore = 0

  for (const item of INDIA_DESTINATIONS) {
    const names = [item.name, item.id.replace(/-/g, ' '), ...(item.aliases || [])]
    let score = 0

    for (const label of names) {
      const needle = normalize(label)
      if (!needle) continue
      if (haystack === needle) score = Math.max(score, 100)
      else if (haystack.includes(needle)) score = Math.max(score, 85)
      else if (needle.includes(haystack) && haystack.length >= 4) score = Math.max(score, 75)
      else {
        const tokens = needle.split(' ').filter((t) => t.length > 2)
        if (tokens.length && tokens.every((t) => haystack.includes(t))) {
          score = Math.max(score, 70)
        }
      }
    }

    const itemState = normalize(item.state)
    if (itemState && haystack.includes(itemState)) {
      score += 8
    }

    if (score > bestScore) {
      bestScore = score
      best = item
    }
  }

  // Require a confident destination match so we never show the wrong city.
  return bestScore >= 70 ? best : null
}

export function getDestinationStockImage(destination = '', state = '') {
  const match = findIndiaDestination(destination, state)
  if (!match) return null
  return {
    ...match,
    imageUrl: destinationImagePath(match.id),
  }
}
