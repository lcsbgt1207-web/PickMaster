import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { META_STATS } from '../data/metaStats.js'

const ROLES = ['Top', 'Jungle', 'Mid', 'ADC', 'Support']
const MODEL = 'claude-sonnet-4-20250514'

function formatChampionWithStats(champion, role) {
  if (!champion) return `${role}: (vide)`
  const stats = META_STATS[champion.id]?.[role]
  if (!stats) return `${role}: ${champion.name}`
  return `${role}: ${champion.name} [Tier ${stats.tier} | WR ${stats.winrate}% | PR ${stats.pickrate}% | BR ${stats.banrate}%]`
}

function buildPrompt(draft) {
  const ally = draft.allies.map((c, i) =>
    formatChampionWithStats(c, ROLES[i])
  ).join(', ')
  const enemy = draft.enemies.map((c, i) =>
    formatChampionWithStats(c, ROLES[i])
  ).join(', ')

  return `Analyse ce draft League of Legends en détail :

**Équipe Alliée :** ${ally}
**Équipe Ennemie :** ${enemy}

Fournis une analyse stratégique complète incluant :
1. **Forces** de la composition alliée
2. **Faiblesses** et points vulnérables
3. **Plan de jeu** recommandé (early, mid, late game)
4. **Synergies** entre les champions alliés
5. **Menaces ennemies** à surveiller
6. **Picks & Bans** prioritaires si c'est un draft partiel
7. **Verdict final** : La composition est-elle avantageuse ?

Sois précis, actionnable et utilise le jargon LoL approprié.`
}

async function* streamAnalysis(apiKey, prompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      stream: true,
      system: `Tu es PickMaster, un coach de draft expert pour League of Legends avec 10 ans d'expérience en compétition. Tu analyses les compositions d'équipe avec précision et fournis des conseils stratégiques actionnables. Réponds toujours en français avec une mise en forme claire utilisant des titres et listes.`,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Erreur HTTP ${response.status}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6).trim()
      if (!data || data === '[DONE]') continue
      try {
        const parsed = JSON.parse(data)
        if (
          parsed.type === 'content_block_delta' &&
          parsed.delta?.type === 'text_delta'
        ) {
          yield parsed.delta.text
        }
      } catch {
        // Ignore malformed SSE events
      }
    }
  }
}

// Simple markdown-like renderer
function renderText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^[\*\-] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
}

export default function AnalysisPanel() {
  const { draft, settings, freeAnalysesLeft, user, decrementAnalyses } = useApp()
  const [status, setStatus] = useState('idle') // idle | loading | streaming | done | error
  const [text, setText] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const bodyRef = useRef(null)
  const abortRef = useRef(false)

  useEffect(() => {
    if (bodyRef.current && status === 'streaming') {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [text, status])

  const hasAnyChampion = draft.allies.some(Boolean) || draft.enemies.some(Boolean)
  const canAnalyze = status !== 'loading' && status !== 'streaming'

  const handleAnalyze = async () => {
    if (!settings.apiKey) return
    if (!user?.isPremium && freeAnalysesLeft <= 0) return
    if (!hasAnyChampion) return

    abortRef.current = false
    setText('')
    setErrorMsg('')
    setStatus('loading')

    try {
      if (!user?.isPremium) {
        decrementAnalyses()
      }

      const prompt = buildPrompt(draft)
      setStatus('streaming')

      for await (const chunk of streamAnalysis(settings.apiKey, prompt)) {
        if (abortRef.current) break
        setText(prev => prev + chunk)
      }

      setStatus('done')
    } catch (err) {
      setErrorMsg(err.message || 'Une erreur est survenue.')
      setStatus('error')
    }
  }

  const handleStop = () => {
    abortRef.current = true
    setStatus('done')
  }

  const noApiKey = !settings.apiKey
  const noAnalysesLeft = !user?.isPremium && freeAnalysesLeft <= 0

  return (
    <div className="analysis-panel">
      <div className="analysis-header">
        <span className="analysis-title">Analyse IA du Draft</span>

        {status === 'streaming' ? (
          <button className="btn-analyze" onClick={handleStop} style={{ background: 'rgba(232, 64, 87, 0.2)', color: 'var(--enemy-color)', border: '1px solid var(--enemy-border)' }}>
            ⬛ Arrêter
          </button>
        ) : (
          <button
            className="btn-analyze"
            onClick={handleAnalyze}
            disabled={!canAnalyze || noApiKey || noAnalysesLeft || !hasAnyChampion}
          >
            ⚡ Analyser le Draft
          </button>
        )}
      </div>

      <div className="analysis-body" ref={bodyRef}>
        {/* Warnings */}
        {noApiKey && (
          <div className="analysis-warning">
            <span>🔑</span>
            <span>
              Clé API manquante.{' '}
              <Link to="/settings">Configurez votre clé Anthropic</Link>{' '}
              dans les paramètres pour utiliser l'analyse IA.
            </span>
          </div>
        )}

        {!noApiKey && noAnalysesLeft && (
          <div className="analysis-warning">
            <span>⏰</span>
            <span>
              Limite quotidienne atteinte (5 analyses/jour).{' '}
              <Link to="/premium">Passez Premium</Link>{' '}
              pour des analyses illimitées.
            </span>
          </div>
        )}

        {!noApiKey && !noAnalysesLeft && !hasAnyChampion && status === 'idle' && (
          <div className="analysis-placeholder">
            <span className="analysis-placeholder-icon">🏆</span>
            <span className="analysis-placeholder-text">
              Sélectionnez des champions dans le draft<br />puis cliquez sur "Analyser le Draft"
            </span>
          </div>
        )}

        {status === 'loading' && (
          <div className="analysis-loading">
            <div className="spinner" />
            <span>Connexion à l'IA...</span>
          </div>
        )}

        {status === 'error' && (
          <div className="error-msg">
            ❌ {errorMsg}
          </div>
        )}

        {(status === 'streaming' || status === 'done') && text && (
          <>
            {status === 'streaming' && (
              <div className="analysis-loading" style={{ marginBottom: '12px' }}>
                <div className="spinner" />
                <span>Analyse en cours...</span>
              </div>
            )}
            <div
              className="analysis-content"
              dangerouslySetInnerHTML={{ __html: renderText(text) + (status === 'streaming' ? '<span class="cursor-blink"></span>' : '') }}
            />
          </>
        )}

        {status === 'done' && !text && (
          <div className="analysis-placeholder">
            <span className="analysis-placeholder-icon">✅</span>
            <span className="analysis-placeholder-text">Analyse terminée.</span>
          </div>
        )}
      </div>
    </div>
  )
}
