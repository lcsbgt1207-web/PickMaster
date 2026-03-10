const DDRAGON_URL = 'https://ddragon.leagueoflegends.com/cdn/14.1.1/data/fr_FR/champion.json'
const CACHE_KEY = 'pickmaster_champion_data'
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24h in ms

/**
 * Fetches champion data from DDragon with localStorage cache (TTL 24h).
 * @returns {Promise<Object>} DDragon champion data object
 */
export async function fetchChampionData() {
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      const { timestamp, data } = JSON.parse(cached)
      if (Date.now() - timestamp < CACHE_TTL) {
        return data
      }
    }
  } catch {
    // Ignore cache read errors
  }

  const response = await fetch(DDRAGON_URL)
  if (!response.ok) {
    throw new Error(`DDragon fetch failed: HTTP ${response.status}`)
  }
  const json = await response.json()

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: json }))
  } catch {
    // Ignore cache write errors (quota exceeded, etc.)
  }

  return json
}

/**
 * DDragon tag → LoL roles mapping
 */
const TAG_TO_ROLES = {
  Fighter:  ['Top', 'Jungle'],
  Mage:     ['Mid'],
  Marksman: ['ADC'],
  Support:  ['Support'],
  Tank:     ['Top', 'Support'],
  Assassin: ['Mid', 'Jungle'],
}

/**
 * Builds a Map<championId, string[]> of roles from DDragon champion data.
 * @param {Object} championData - The full DDragon champion data object
 * @returns {Map<string, string[]>}
 */
export function getChampionRoles(championData) {
  const roleMap = new Map()
  const champions = championData?.data ?? {}

  for (const [id, champ] of Object.entries(champions)) {
    const tags = champ.tags ?? []
    const rolesSet = new Set()

    for (const tag of tags) {
      const roles = TAG_TO_ROLES[tag] ?? []
      for (const role of roles) rolesSet.add(role)
    }

    // Fallback: if no roles resolved, assign Mid
    if (rolesSet.size === 0) rolesSet.add('Mid')

    roleMap.set(id, [...rolesSet])
  }

  return roleMap
}
