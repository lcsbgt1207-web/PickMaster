import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import CrownLogo from '../components/CrownLogo.jsx'

export default function LoginPage() {
  const [tab, setTab] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, register } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Small delay for UX feel
    await new Promise(r => setTimeout(r, 200))

    const result = tab === 'login'
      ? login(username.trim(), password)
      : register(username.trim(), password)

    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <CrownLogo size={64} />
          <div className="login-logo-text">PickMaster</div>
          <div className="login-subtitle">Draft Coach IA — League of Legends</div>
        </div>

        <div className="tabs">
          <button
            className={`tab-btn${tab === 'login' ? ' active' : ''}`}
            onClick={() => { setTab('login'); setError('') }}
          >
            Connexion
          </button>
          <button
            className={`tab-btn${tab === 'register' ? ' active' : ''}`}
            onClick={() => { setTab('register'); setError('') }}
          >
            Inscription
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="error-msg">{error}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="username">Pseudo</label>
            <input
              id="username"
              className="form-input"
              type="text"
              placeholder="VotrePseudo"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Mot de passe</label>
            <input
              id="password"
              className="form-input"
              type="password"
              placeholder={tab === 'register' ? 'Minimum 6 caractères' : '••••••••'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading
              ? '...'
              : tab === 'login'
                ? 'Se connecter'
                : "S'inscrire"
            }
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
          {tab === 'login'
            ? <>Pas encore de compte ?{' '}<button onClick={() => setTab('register')} style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', cursor: 'pointer', fontSize: 'inherit' }}>Créez-en un gratuitement</button></>
            : <>Déjà inscrit ?{' '}<button onClick={() => setTab('login')} style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', cursor: 'pointer', fontSize: 'inherit' }}>Connectez-vous</button></>
          }
        </div>

        <div className="hextech-divider" style={{ margin: '20px 0 16px' }} />

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {['5 analyses/jour', 'Tous les champions', 'Analyse IA en temps réel'].map(f => (
            <span key={f} style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-tertiary)', padding: '3px 8px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              ✓ {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
