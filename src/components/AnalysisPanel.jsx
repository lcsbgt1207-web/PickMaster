import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { analyzeDraft } from '../api/draftAnalyzer.js'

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

// Simulate a streaming effect by revealing text chunk by chunk
async function* streamText(text, signal) {
  const words = text.split(' ')
  const chunkSize = 4
  for (let i = 0; i < words.length; i += chunkSize) {
    if (signal.aborted) return
    yield words.slice(i, i + chunkSize).join(' ') + (i + chunkSize < words.length ? ' ' : '')
    await new Promise(resolve => setTimeout(resolve, 30))
  }
}

export default function AnalysisPanel() {
  const { draft, freeAnalysesLeft, user, decrementAnalyses } = useApp()
  const [status, setStatus] = useState('idle') // idle | streaming | done | error
  const [text, setText] = useState('')
  const bodyRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    if (bodyRef.current && status === 'streaming') {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [text, status])

  const hasAnyChampion = draft.allies.some(Boolean) || draft.enemies.some(Boolean)
  const canAnalyze = status !== 'streaming'
  const noAnalysesLeft = !user?.isPremium && freeAnalysesLeft <= 0

  const handleAnalyze = async () => {
    if (noAnalysesLeft || !hasAnyChampion || !canAnalyze) return

    // Cancel any previous stream
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setText('')
    setStatus('streaming')

    if (!user?.isPremium) {
      decrementAnalyses()
    }

    try {
      // Extract champion IDs (or names) from draft slots
      const allyIds = draft.allies.map(c => c?.id || null)
      const enemyIds = draft.enemies.map(c => c?.id || null)

      const fullText = analyzeDraft(allyIds, enemyIds)

      for await (const chunk of streamText(fullText, controller.signal)) {
        if (controller.signal.aborted) break
        setText(prev => prev + chunk)
      }

      if (!controller.signal.aborted) setStatus('done')
    } catch {
      setStatus('done')
    }
  }

  const handleStop = () => {
    if (abortRef.current) abortRef.current.abort()
    setStatus('done')
  }

  return (
    <div className="analysis-panel">
      <div className="analysis-header">
        <span className="analysis-title">Analyse du Draft</span>

        {status === 'streaming' ? (
          <button
            className="btn-analyze"
            onClick={handleStop}
            style={{ background: 'rgba(232, 64, 87, 0.2)', color: 'var(--enemy-color)', border: '1px solid var(--enemy-border)' }}
          >
            ⬛ Arrêter
          </button>
        ) : (
          <button
            className="btn-analyze"
            onClick={handleAnalyze}
            disabled={!canAnalyze || noAnalysesLeft || !hasAnyChampion}
          >
            ⚡ Analyser le Draft
          </button>
        )}
      </div>

      <div className="analysis-body" ref={bodyRef}>
        {noAnalysesLeft && (
          <div className="analysis-warning">
            <span>⏰</span>
            <span>
              Limite quotidienne atteinte (5 analyses/jour).{' '}
              <Link to="/premium">Passez Premium</Link>{' '}
              pour des analyses illimitées.
            </span>
          </div>
        )}

        {!noAnalysesLeft && !hasAnyChampion && status === 'idle' && (
          <div className="analysis-placeholder">
            <span className="analysis-placeholder-icon">🏆</span>
            <span className="analysis-placeholder-text">
              Sélectionnez des champions dans le draft<br />puis cliquez sur "Analyser le Draft"
            </span>
          </div>
        )}

        {status === 'streaming' && (
          <div className="analysis-loading" style={{ marginBottom: '12px' }}>
            <div className="spinner" />
            <span>Analyse en cours...</span>
          </div>
        )}

        {(status === 'streaming' || status === 'done') && text && (
          <div
            className="analysis-content"
            dangerouslySetInnerHTML={{
              __html: renderText(text) + (status === 'streaming' ? '<span class="cursor-blink"></span>' : '')
            }}
          />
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
