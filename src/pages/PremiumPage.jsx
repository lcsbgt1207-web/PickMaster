import Header from '../components/Header.jsx'
import StripeCheckout from '../components/StripeCheckout.jsx'
import { useApp } from '../context/AppContext.jsx'
import { useNavigate } from 'react-router-dom'

const FEATURES = [
  {
    icon: '⚡',
    title: 'Analyses illimitées',
    desc: "Analysez autant de drafts que vous voulez, sans limite quotidienne. Parfait pour les sessions d'entraînement intensif.",
  },
  {
    icon: '🧠',
    title: 'Analyse approfondie',
    desc: 'Accédez à des analyses détaillées incluant les win conditions, les timings de jungle et les rotations optimales.',
  },
  {
    icon: '📊',
    title: 'Statistiques de draft',
    desc: "Historique de vos drafts et statistiques d'analyse pour suivre votre progression.",
  },
  {
    icon: '🏆',
    title: 'Conseils pro',
    desc: 'Recommandations basées sur le méta compétitif actuel et les stratégies des équipes professionnelles.',
  },
  {
    icon: '🎯',
    title: 'Counter-picks IA',
    desc: 'Suggestions de counter-picks en temps réel selon le draft ennemi détecté.',
  },
  {
    icon: '⚙️',
    title: 'Profils personnalisés',
    desc: 'Sauvegardez vos compositions favorites et partagez-les avec votre équipe.',
  },
]

function RenewalInfo({ renewalDate }) {
  if (!renewalDate) return null
  const date = new Date(renewalDate)
  const fmt = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <p style={{ marginTop: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
      Prochain renouvellement : <strong style={{ color: 'var(--accent-gold)' }}>{fmt}</strong>
    </p>
  )
}

export default function PremiumPage() {
  const { user } = useApp()
  const navigate = useNavigate()

  return (
    <div className="app-container">
      <Header />
      <div className="page-content">
        <div className="premium-page">

          {/* Hero */}
          <div className="premium-hero">
            <div className="premium-title">PickMaster Premium</div>
            <p className="premium-subtitle">
              Devenez le stratège que votre équipe mérite.<br />
              Accès illimité à l'IA de coaching la plus avancée pour League of Legends.
            </p>

            <div className="premium-price">
              <span className="price-currency">€</span>
              <span className="price-amount">4,99</span>
              <span className="price-period">/mois</span>
            </div>

            {user?.isPremium ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span className="premium-current-badge">✓ Vous êtes Premium</span>
                <p style={{ marginTop: '4px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Profitez de toutes les fonctionnalités Premium sans limites.
                </p>
                <RenewalInfo renewalDate={user.renewalDate} />
              </div>
            ) : (
              <StripeCheckout onSuccess={() => navigate('/')} />
            )}
          </div>

          {/* Features grid */}
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: '1rem', color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
              Fonctionnalités incluses
            </h2>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
          </div>

          <div className="premium-grid">
            {FEATURES.map(f => (
              <div key={f.title} className="premium-feature-card">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Compare bar */}
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}>
            <div>
              <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                Free vs Premium
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Free : 5 analyses/jour · Premium : illimité + fonctionnalités avancées
              </p>
            </div>
            {!user?.isPremium && (
              <StripeCheckout label="Upgrade →" onSuccess={() => navigate('/')} />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
