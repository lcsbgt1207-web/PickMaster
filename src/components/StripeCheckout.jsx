import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { useApp } from '../context/AppContext.jsx'

// Stripe Checkout component
//
// TWO MODES:
// • Demo mode  — no real Stripe key / backend configured.
//                Simulates the payment flow locally (for development/demo).
// • Production — stripePublicKey (pk_live_… / pk_test_…) + backendUrl set in Settings.
//                Calls your backend to create a Checkout Session, then redirects to Stripe.
//
// Backend endpoint expected: POST /api/create-checkout-session
//   Body:    { priceId, successUrl, cancelUrl }
//   Returns: { sessionId }

function isDemoMode(settings) {
  return (
    !settings.stripePublicKey ||
    settings.stripePublicKey === 'pk_test_xxx' ||
    !settings.backendUrl
  )
}

export default function StripeCheckout({ onSuccess, label = 'Passer Premium — 4,99 €/mois' }) {
  const { settings, upgradePremium } = useApp()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const demo = isDemoMode(settings)

  const handleClick = async () => {
    setError('')
    setLoading(true)

    // ── Demo mode ──────────────────────────────────────────────
    if (demo) {
      await new Promise(r => setTimeout(r, 1400)) // simulate network delay
      upgradePremium('demo_sub_' + Date.now())
      setLoading(false)
      onSuccess?.()
      return
    }

    // ── Production mode ────────────────────────────────────────
    try {
      const stripe = await loadStripe(settings.stripePublicKey)
      if (!stripe) throw new Error('Impossible de charger Stripe.')

      const successUrl = `${window.location.origin}/?payment=success`
      const cancelUrl  = window.location.href

      const res = await fetch(`${settings.backendUrl}/api/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId:    settings.stripePriceId || '',
          successUrl,
          cancelUrl,
        }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error || `Erreur serveur ${res.status}`)
      }

      const { sessionId } = await res.json()
      const { error: stripeError } = await stripe.redirectToCheckout({ sessionId })
      if (stripeError) throw new Error(stripeError.message)

    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      {error && (
        <div className="error-msg" style={{ maxWidth: '360px', textAlign: 'center' }}>
          ❌ {error}
        </div>
      )}

      <button
        className="btn-stripe"
        onClick={handleClick}
        disabled={loading}
      >
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="spinner" style={{ borderTopColor: '#0A0A0A' }} />
            {demo ? 'Activation en cours…' : 'Redirection vers Stripe…'}
          </span>
        ) : (
          <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <StripeIcon />
            {label}
          </span>
        )}
      </button>

      {demo && (
        <span className="stripe-demo-badge">
          ⚡ Mode démo — aucun paiement réel
        </span>
      )}

      {!demo && (
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <StripeIcon size={12} color="var(--text-muted)" /> Paiement sécurisé par Stripe
        </span>
      )}

      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        Sans engagement · Annulable à tout moment
      </span>
    </div>
  )
}

function StripeIcon({ size = 16, color = '#635BFF' }) {
  return (
    <svg width={size} height={size * 0.4} viewBox="0 0 60 25" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M26.4 8.8c0-1.5 1.2-2 3.2-2 2.8 0 6.4.9 9.2 2.4V3.4C36.1 1.7 33.4 1 30.6 1c-6 0-10 3.1-10 8.2 0 8 11 6.7 11 10.1 0 1.7-1.5 2.3-3.6 2.3-3.1 0-7.1-1.3-10.2-3v5.9C20.5 25.8 23.7 27 26.9 27c6.1 0 10.3-3 10.3-8.2-.1-8.6-10.8-7.1-10.8-10z" fill={color}/>
    </svg>
  )
}
