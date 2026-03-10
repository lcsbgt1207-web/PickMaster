import { useState, useMemo } from 'react'
import { CHAMPIONS } from '../utils/champions.js'
import { useApp } from '../context/AppContext.jsx'
import { META_STATS } from '../data/metaStats.js'

const ROLES = ['All', 'Top', 'Jungle', 'Mid', 'ADC', 'Support']
const SORT_OPTIONS = [
  { value: 'name',     label: 'Nom A-Z' },
  { value: 'winrate',  label: 'Winrate ↓' },
  { value: 'pickrate', label: 'Pickrate ↓' },
  { value: 'tier',     label: 'Tier S→D' },
]
const TIER_ORDER = { S: 0, A: 1, B: 2, C: 3, D: 4 }

function getWinrateColor(wr) {
  if (wr > 52) return '#0AC8B9'
  if (wr >= 50) return '#C89B3C'
  return '#E84057'
}

const TIER_COLORS = {
  S: '#C89B3C',
  A: '#9B59B6',
  B: '#3498DB',
  C: '#7F8C8D',
  D: '#E84057',
}

function getChampionRoleStats(championId, roleFilter) {
  const champStats = META_STATS[championId]
  if (!champStats) return null

  if (roleFilter && roleFilter !== 'All') {
    return champStats[roleFilter] ? { role: roleFilter, ...champStats[roleFilter] } : null
  }

  // No filter: return the role with highest pickrate
  let best = null
  let bestPr = -1
  for (const [role, stats] of Object.entries(champStats)) {
    if (stats.pickrate > bestPr) {
      bestPr = stats.pickrate
      best = { role, ...stats }
    }
  }
  return best
}

export default function ChampionGrid() {
  const [search, setSearch]       = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [sortBy, setSortBy]       = useState('name')
  const { draft, selectedSlot, placeChampion } = useApp()

  const championsInDraft = useMemo(() => {
    const set = new Set()
    draft.allies.forEach(c => c && set.add(c.id))
    draft.enemies.forEach(c => c && set.add(c.id))
    return set
  }, [draft])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()

    let list = CHAMPIONS.filter(c => {
      // Text search
      if (q && !c.name.toLowerCase().includes(q)) return false
      // Role filter
      if (roleFilter !== 'All') {
        const champStats = META_STATS[c.id]
        if (!champStats || !champStats[roleFilter]) return false
      }
      return true
    })

    // Sort
    list = [...list].sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      }
      const sa = getChampionRoleStats(a.id, roleFilter)
      const sb = getChampionRoleStats(b.id, roleFilter)
      if (sortBy === 'winrate') {
        const wa = sa?.winrate ?? 0
        const wb = sb?.winrate ?? 0
        return wb - wa
      }
      if (sortBy === 'pickrate') {
        const pa = sa?.pickrate ?? 0
        const pb = sb?.pickrate ?? 0
        return pb - pa
      }
      if (sortBy === 'tier') {
        const ta = TIER_ORDER[sa?.tier ?? 'D'] ?? 4
        const tb = TIER_ORDER[sb?.tier ?? 'D'] ?? 4
        return ta - tb
      }
      return 0
    })

    return list
  }, [search, roleFilter, sortBy])

  const handleChampionClick = (champion) => {
    if (championsInDraft.has(champion.id)) return
    if (!selectedSlot) return
    placeChampion(champion)
  }

  const getCardClass = (champion) => {
    const inDraft = championsInDraft.has(champion.id)
    if (inDraft) return 'champion-card in-draft'
    if (selectedSlot) {
      const arr = selectedSlot.team === 'ally' ? draft.allies : draft.enemies
      const current = arr[selectedSlot.index]
      if (current?.id === champion.id) {
        return `champion-card ${selectedSlot.team === 'ally' ? 'selected-ally' : 'selected-enemy'}`
      }
    }
    return 'champion-card'
  }

  return (
    <div className="champion-grid-container">
      {/* ── Header: title + search + count ── */}
      <div className="champion-grid-header">
        <span className="champion-grid-title">Champions</span>
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
          {filtered.length} / {CHAMPIONS.length}
        </span>
      </div>

      {/* ── Filters: role tabs + sort selector ── */}
      <div className="champion-filters">
        <div className="role-filter-tabs">
          {ROLES.map(role => (
            <button
              key={role}
              className={`role-filter-btn${roleFilter === role ? ' active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              {role}
            </button>
          ))}
        </div>
        <select
          className="sort-select"
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          {SORT_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* ── Champion grid ── */}
      <div className="champion-grid">
        {filtered.map(champion => {
          const stats = getChampionRoleStats(champion.id, roleFilter)
          return (
            <div
              key={champion.id}
              className={getCardClass(champion)}
              onClick={() => handleChampionClick(champion)}
              title={`${champion.name}${stats ? ` — ${stats.role} | Tier ${stats.tier} | WR ${stats.winrate}%` : ''}`}
            >
              {/* Tier badge (top-right corner) */}
              {stats && (
                <span
                  className="champion-tier-badge"
                  style={{ background: TIER_COLORS[stats.tier] ?? '#7F8C8D' }}
                >
                  {stats.tier}
                </span>
              )}

              <img
                src={champion.imageUrl}
                alt={champion.name}
                className="champion-img"
                loading="lazy"
                onError={e => {
                  e.target.src = `https://ddragon.leagueoflegends.com/cdn/14.1.1/img/champion/Aatrox.png`
                }}
              />

              <span className="champion-name">{champion.name}</span>

              {/* Winrate under name */}
              {stats && (
                <span
                  className="champion-winrate"
                  style={{ color: getWinrateColor(stats.winrate) }}
                >
                  {stats.winrate.toFixed(1)}%
                </span>
              )}
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
            Aucun champion trouvé
          </div>
        )}
      </div>

      {!selectedSlot && (
        <div style={{
          padding: '8px 12px',
          borderTop: '1px solid var(--border-color)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          textAlign: 'center',
          fontStyle: 'italic',
        }}>
          Sélectionnez un slot dans le draft pour placer un champion
        </div>
      )}
    </div>
  )
}
