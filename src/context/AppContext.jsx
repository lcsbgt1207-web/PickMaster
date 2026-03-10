import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AppContext = createContext(null)

const ROLES = ['Top', 'Jungle', 'Mid', 'ADC', 'Support']
const FREE_ANALYSES_PER_DAY = 5

function getTodayString() {
  return new Date().toISOString().split('T')[0]
}

function loadAnalysesState() {
  try {
    const stored = JSON.parse(localStorage.getItem('pm_analyses') || '{}')
    if (stored.date !== getTodayString()) {
      return { date: getTodayString(), count: 0 }
    }
    return stored
  } catch {
    return { date: getTodayString(), count: 0 }
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pm_user') || 'null') }
    catch { return null }
  })

  const [draft, setDraft] = useState({
    allies: Array(5).fill(null),
    enemies: Array(5).fill(null),
  })

  const [selectedSlot, setSelectedSlot] = useState(null)

  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pm_settings') || JSON.stringify({
        apiKey: '',
        stripePublicKey: '',
        stripePriceId: '',
        backendUrl: '',
      }))
    }
    catch { return { apiKey: '', stripePublicKey: '', stripePriceId: '', backendUrl: '' } }
  })

  const [analysesState, setAnalysesState] = useState(loadAnalysesState)

  useEffect(() => {
    localStorage.setItem('pm_user', JSON.stringify(user))
  }, [user])

  useEffect(() => {
    localStorage.setItem('pm_settings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    localStorage.setItem('pm_analyses', JSON.stringify(analysesState))
  }, [analysesState])

  const freeAnalysesLeft = user?.isPremium
    ? Infinity
    : Math.max(0, FREE_ANALYSES_PER_DAY - analysesState.count)

  const login = useCallback((username, password) => {
    const accounts = JSON.parse(localStorage.getItem('pm_accounts') || '{}')
    if (!accounts[username]) return { error: 'Compte introuvable.' }
    if (accounts[username].password !== password) return { error: 'Mot de passe incorrect.' }
    setUser({ username, isPremium: accounts[username].isPremium || false })
    return { success: true }
  }, [])

  const register = useCallback((username, password) => {
    if (!username.trim() || username.length < 3) return { error: 'Pseudo trop court (min. 3 caractères).' }
    if (password.length < 6) return { error: 'Mot de passe trop court (min. 6 caractères).' }
    const accounts = JSON.parse(localStorage.getItem('pm_accounts') || '{}')
    if (accounts[username]) return { error: 'Ce pseudo est déjà pris.' }
    accounts[username] = { password, isPremium: false }
    localStorage.setItem('pm_accounts', JSON.stringify(accounts))
    setUser({ username, isPremium: false })
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setDraft({ allies: Array(5).fill(null), enemies: Array(5).fill(null) })
    setSelectedSlot(null)
  }, [])

  const selectSlot = useCallback((team, index) => {
    setSelectedSlot(prev =>
      prev?.team === team && prev?.index === index ? null : { team, index }
    )
  }, [])

  const placeChampion = useCallback((champion) => {
    if (!selectedSlot) return
    const { team, index } = selectedSlot
    setDraft(prev => {
      const newDraft = {
        allies: [...prev.allies],
        enemies: [...prev.enemies],
      }
      newDraft[team === 'ally' ? 'allies' : 'enemies'][index] = champion
      return newDraft
    })
    // Auto-advance to next empty slot
    setSelectedSlot(prev => {
      if (!prev) return null
      const team = prev.team
      const arr = team === 'ally' ? draft.allies : draft.enemies
      for (let i = prev.index + 1; i < 5; i++) {
        if (!arr[i]) return { team, index: i }
      }
      return null
    })
  }, [selectedSlot, draft])

  const clearSlot = useCallback((team, index) => {
    setDraft(prev => {
      const newDraft = {
        allies: [...prev.allies],
        enemies: [...prev.enemies],
      }
      newDraft[team === 'ally' ? 'allies' : 'enemies'][index] = null
      return newDraft
    })
  }, [])

  const clearDraft = useCallback(() => {
    setDraft({ allies: Array(5).fill(null), enemies: Array(5).fill(null) })
    setSelectedSlot(null)
  }, [])

  const setApiKey = useCallback((key) => {
    setSettings(prev => ({ ...prev, apiKey: key }))
  }, [])

  const updateSettings = useCallback((patch) => {
    setSettings(prev => ({ ...prev, ...patch }))
  }, [])

  const decrementAnalyses = useCallback(() => {
    setAnalysesState(prev => {
      const today = getTodayString()
      if (prev.date !== today) return { date: today, count: 1 }
      return { date: today, count: prev.count + 1 }
    })
  }, [])

  const upgradePremium = useCallback((stripeSubscriptionId = null) => {
    const renewalDate = new Date()
    renewalDate.setMonth(renewalDate.getMonth() + 1)
    setUser(prev => {
      if (!prev) return prev
      const accounts = JSON.parse(localStorage.getItem('pm_accounts') || '{}')
      if (accounts[prev.username]) {
        accounts[prev.username].isPremium = true
        accounts[prev.username].renewalDate = renewalDate.toISOString()
        accounts[prev.username].stripeSubscriptionId = stripeSubscriptionId
        localStorage.setItem('pm_accounts', JSON.stringify(accounts))
      }
      return {
        ...prev,
        isPremium: true,
        renewalDate: renewalDate.toISOString(),
        stripeSubscriptionId,
      }
    })
  }, [])

  const cancelSubscription = useCallback(() => {
    setUser(prev => {
      if (!prev) return prev
      const accounts = JSON.parse(localStorage.getItem('pm_accounts') || '{}')
      if (accounts[prev.username]) {
        accounts[prev.username].isPremium = false
        accounts[prev.username].renewalDate = null
        accounts[prev.username].stripeSubscriptionId = null
        localStorage.setItem('pm_accounts', JSON.stringify(accounts))
      }
      return { ...prev, isPremium: false, renewalDate: null, stripeSubscriptionId: null }
    })
  }, [])

  return (
    <AppContext.Provider value={{
      user,
      draft,
      selectedSlot,
      settings,
      freeAnalysesLeft,
      roles: ROLES,
      login,
      register,
      logout,
      selectSlot,
      placeChampion,
      clearSlot,
      clearDraft,
      setApiKey,
      updateSettings,
      decrementAnalyses,
      upgradePremium,
      cancelSubscription,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
