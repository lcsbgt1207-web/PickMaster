import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import { useApp } from '../context/AppContext.jsx'

function MaskedInput({ value, onChange, placeholder, id, label, hint }) {
  const [show, setShow] = useState(false)
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      {label && <label className="form-label" htmlFor={id}>{label}</label>}
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          id={id}
          className="form-input"
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          autoComplete="off"
          style={{ flex: 1, fontFamily: value ? 'monospace' : undefined, fontSize: '0.85rem' }}
        />
        <button
          type="button"
          onClick={() => setShow(p => !p)}
          style={{ background: 'none', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-muted)', cursor: 'pointer', padding: '0 10px', fontSize: '0.8rem' }}
        >
          {show ? '🙈' : '👁️'}
        </button>
      </div>
      {hint && <p className="api-key-hint" style={{ marginTop: '6px' }}>{hint}</p>}
    </div>
  )
}

export default function SettingsPage() {
  const { user, settings, setApiKey, updateSettings, freeAnalysesLeft, cancelSubscription } = useApp()

  // Anthropic key
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey)
  const [apiKeySaved, setApiKeySaved] = useState(false)

  // Stripe settings
  const [stripeKey, setStripeKey]   = useState(settings.stripePublicKey || '')
  const [priceId, setPriceId]       = useState(settings.stripePriceId || '')
  const [backendUrl, setBackendUrl] = useState(settings.backendUrl || '')
  const [stripeSaved, setStripeSaved] = useState(false)

  // Cancel subscription confirmation
  const [confirmCancel, setConfirmCancel] = useState(false)

  const handleSaveApiKey = (e) => {
    e.preventDefault()
    setApiKey(apiKeyInput.trim())
    setApiKeySaved(true)
    setTimeout(() => setApiKeySaved(false), 2500)
  }

  const handleSaveStripe = (e) => {
    e.preventDefault()
    updateSettings({
      stripePublicKey: stripeKey.trim(),
      stripePriceId: priceId.trim(),
      backendUrl: backendUrl.trim(),
    })
    setStripeSaved(true)
    setTimeout(() => setStripeSaved(false), 2500)
  }

  const handleCancelSubscription = () => {
    cancelSubscription()
    setConfirmCancel(false)
  }

  const renewalDate = user?.renewalDate
    ? new Date(user.renewalDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  const isDemo = !settings.stripePublicKey || settings.stripePublicKey === 'pk_test_xxx' || !settings.backendUrl

  return (
    <div className="app-container">
      <Header />
      <div className="page-content">
        <div className="settings-page">
          <h1 className="page-title">Paramètres</h1>

          {/* ── Compte ──────────────────────────────────────────── */}
          <div className="settings-section">
            <div className="settings-section-title">Compte</div>
            <div className="settings-body">
              <div className="settings-row">
                <span className="settings-label">Pseudo</span>
                <span className="settings-value">{user?.username}</span>
              </div>
              <div className="settings-row">
                <span className="settings-label">Plan</span>
                <span className="settings-value" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {user?.isPremium
                    ? <span style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>✓ Premium</span>
                    : (
                      <>
                        <span>Free</span>
                        <Link to="/premium" style={{ color: 'var(--accent-gold)', fontSize: '0.8rem', textDecoration: 'none', fontWeight: 600 }}>
                          → Passer Premium
                        </Link>
                      </>
                    )
                  }
                </span>
              </div>

              {user?.isPremium && renewalDate && (
                <div className="settings-row">
                  <span className="settings-label">Prochain renouvellement</span>
                  <span className="settings-value" style={{ color: 'var(--accent-gold)' }}>{renewalDate}</span>
                </div>
              )}

              {!user?.isPremium && (
                <div className="settings-row">
                  <span className="settings-label">Analyses restantes aujourd'hui</span>
                  <span className="settings-value">
                    <span style={{ color: freeAnalysesLeft > 0 ? 'var(--ally-color)' : 'var(--enemy-color)', fontWeight: 600 }}>
                      {freeAnalysesLeft}
                    </span> / 5
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ── Abonnement Premium ───────────────────────────────── */}
          {user?.isPremium && (
            <div className="settings-section">
              <div className="settings-section-title">Abonnement Premium</div>
              <div className="settings-body">
                <div style={{ marginBottom: '16px' }}>
                  <div className="settings-row">
                    <span className="settings-label">Statut</span>
                    <span className="settings-value" style={{ color: 'var(--ally-color)', fontWeight: 600 }}>✓ Actif</span>
                  </div>
                  {renewalDate && (
                    <div className="settings-row">
                      <span className="settings-label">Renouvellement</span>
                      <span className="settings-value">{renewalDate}</span>
                    </div>
                  )}
                  {user.stripeSubscriptionId && (
                    <div className="settings-row">
                      <span className="settings-label">ID abonnement</span>
                      <span className="settings-value" style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {user.stripeSubscriptionId}
                      </span>
                    </div>
                  )}
                </div>

                {!confirmCancel ? (
                  <button className="btn-danger" onClick={() => setConfirmCancel(true)}>
                    Annuler l'abonnement
                  </button>
                ) : (
                  <div style={{ background: 'rgba(232, 64, 87, 0.08)', border: '1px solid var(--enemy-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                      Êtes-vous sûr de vouloir annuler votre abonnement Premium ?<br />
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        Votre accès Premium sera supprimé immédiatement.
                      </span>
                    </p>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn-danger" onClick={handleCancelSubscription}>
                        Confirmer l'annulation
                      </button>
                      <button className="btn-secondary" onClick={() => setConfirmCancel(false)}>
                        Conserver Premium
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Clé API Anthropic ──────────────────────────────── */}
          <div className="settings-section">
            <div className="settings-section-title">Clé API Anthropic</div>
            <div className="settings-body">
              <form className="api-key-form" onSubmit={handleSaveApiKey}>
                {apiKeySaved && <div className="success-msg">✓ Clé API sauvegardée !</div>}
                <MaskedInput
                  id="apiKey"
                  label={settings.apiKey ? 'Modifier la clé API' : 'Entrer votre clé API'}
                  placeholder="sk-ant-api03-..."
                  value={apiKeyInput}
                  onChange={setApiKeyInput}
                  hint={
                    <>
                      Stockée localement, jamais transmise à nos serveurs. Obtenez votre clé sur{' '}
                      <a href="https://console.anthropic.com" target="_blank" rel="noreferrer">
                        console.anthropic.com
                      </a>.
                    </>
                  }
                />
                <div className="api-key-actions" style={{ marginTop: '12px' }}>
                  <button
                    type="submit"
                    className="btn-secondary"
                    disabled={!apiKeyInput.trim() || apiKeyInput.trim() === settings.apiKey}
                  >
                    Sauvegarder
                  </button>
                  {settings.apiKey && (
                    <button type="button" className="btn-danger" onClick={() => { setApiKeyInput(''); setApiKey('') }}>
                      Supprimer
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* ── Stripe ────────────────────────────────────────── */}
          <div className="settings-section">
            <div className="settings-section-title">
              Stripe — Paiement Premium
              {isDemo && (
                <span className="stripe-demo-badge" style={{ marginLeft: '10px' }}>Mode démo</span>
              )}
            </div>
            <div className="settings-body">
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
                Configurez vos clés Stripe pour activer les paiements réels.
                Sans configuration, le bouton fonctionne en <strong style={{ color: 'var(--accent-gold)' }}>mode démo</strong> (activation locale sans paiement).
              </p>

              <form className="api-key-form" onSubmit={handleSaveStripe} style={{ gap: '16px' }}>
                {stripeSaved && <div className="success-msg">✓ Paramètres Stripe sauvegardés !</div>}

                <MaskedInput
                  id="stripeKey"
                  label="Clé publique Stripe (pk_test_… ou pk_live_…)"
                  placeholder="pk_test_51..."
                  value={stripeKey}
                  onChange={setStripeKey}
                />

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="stripePriceId">Price ID Stripe</label>
                  <input
                    id="stripePriceId"
                    className="form-input"
                    type="text"
                    placeholder="price_1..."
                    value={priceId}
                    onChange={e => setPriceId(e.target.value)}
                    autoComplete="off"
                    style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                  />
                  <p className="api-key-hint" style={{ marginTop: '6px' }}>
                    Créez un abonnement récurrent 4,99€/mois dans votre{' '}
                    <a href="https://dashboard.stripe.com/products" target="_blank" rel="noreferrer">
                      Dashboard Stripe
                    </a>.
                  </p>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="backendUrl">URL de votre backend</label>
                  <input
                    id="backendUrl"
                    className="form-input"
                    type="url"
                    placeholder="https://api.votre-site.com"
                    value={backendUrl}
                    onChange={e => setBackendUrl(e.target.value)}
                    autoComplete="off"
                  />
                  <p className="api-key-hint" style={{ marginTop: '6px' }}>
                    Endpoint attendu : <code style={{ background: 'var(--bg-tertiary)', padding: '1px 5px', borderRadius: '3px' }}>POST /api/create-checkout-session</code>
                  </p>
                </div>

                <div className="api-key-actions">
                  <button
                    type="submit"
                    className="btn-secondary"
                    disabled={
                      stripeKey.trim() === (settings.stripePublicKey || '') &&
                      priceId.trim()   === (settings.stripePriceId   || '') &&
                      backendUrl.trim()=== (settings.backendUrl       || '')
                    }
                  >
                    Sauvegarder
                  </button>
                  {(settings.stripePublicKey || settings.stripePriceId || settings.backendUrl) && (
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => {
                        setStripeKey(''); setPriceId(''); setBackendUrl('')
                        updateSettings({ stripePublicKey: '', stripePriceId: '', backendUrl: '' })
                      }}
                    >
                      Effacer
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* ── À propos ──────────────────────────────────────── */}
          <div className="settings-section">
            <div className="settings-section-title">À propos</div>
            <div className="settings-body">
              <div className="settings-row">
                <span className="settings-label">Version</span>
                <span className="settings-value">1.0.0</span>
              </div>
              <div className="settings-row">
                <span className="settings-label">Modèle IA</span>
                <span className="settings-value" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>claude-sonnet-4-20250514</span>
              </div>
              <div className="settings-row">
                <span className="settings-label">Données champions</span>
                <span className="settings-value">DDragon 14.1.1 · 160 champions</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
