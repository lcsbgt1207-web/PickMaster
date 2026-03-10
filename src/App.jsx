import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MainPage from './pages/MainPage.jsx'
import PremiumPage from './pages/PremiumPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

// Handles the ?payment=success redirect from Stripe after checkout
function PaymentSuccessHandler() {
  const { user, upgradePremium } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('payment') === 'success' && user && !user.isPremium) {
      upgradePremium()
      // Clean the query string from the URL without re-triggering navigation
      window.history.replaceState({}, '', '/')
      navigate('/?welcome=premium', { replace: true })
    }
    if (params.get('welcome') === 'premium') {
      // welcome toast handled by MainPage
    }
  }, [location.search, user, upgradePremium, navigate])

  return null
}

function ProtectedRoute({ children }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user } = useApp()
  if (user) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <PaymentSuccessHandler />
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><MainPage /></ProtectedRoute>} />
          <Route path="/premium" element={<ProtectedRoute><PremiumPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
