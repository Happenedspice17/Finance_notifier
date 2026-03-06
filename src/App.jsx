import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Bell, TrendingUp, TrendingDown, Trash2, Search, X, Loader2 } from 'lucide-react'
import { searchSymbols, getStockPrice } from './services/stockApi'

function App() {
  const [alerts, setAlerts] = useState(() => {
    const saved = localStorage.getItem('price-alerts')
    return saved ? JSON.parse(saved) : []
  })
  const [showModal, setShowModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [targetPrice, setTargetPrice] = useState('')
  const [condition, setCondition] = useState('above')

  // Persist alerts
  useEffect(() => {
    localStorage.setItem('price-alerts', JSON.stringify(alerts))
  }, [alerts])

  // Search logic with debounce
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setIsSearching(true)
        const results = await searchSymbols(searchQuery)
        setSearchResults(results)
        setIsSearching(false)
      } else {
        setSearchResults([])
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Monitoring logic
  useEffect(() => {
    const checkPrices = async () => {
      if (alerts.length === 0) return

      const updatedAlerts = await Promise.all(alerts.map(async (alert) => {
        const newPrice = await getStockPrice(alert.symbol)
        if (!newPrice) return alert

        // Check if alert triggered
        let triggered = false
        if (alert.condition === 'above' && newPrice >= alert.targetPrice) triggered = true
        if (alert.condition === 'below' && newPrice <= alert.targetPrice) triggered = true

        if (triggered && alert.active) {
          // Send notification (Browser API)
          if (Notification.permission === 'granted') {
            new Notification(`Price Alert: ${alert.symbol}`, {
              body: `${alert.symbol} has reached $${newPrice} (${alert.condition} $${alert.targetPrice})`,
              icon: '/vite.svg'
            })
          }
          return { ...alert, currentPrice: newPrice, active: false, triggered: true }
        }

        return { ...alert, currentPrice: newPrice }
      }))

      setAlerts(updatedAlerts)
    }

    const interval = setInterval(checkPrices, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [alerts])

  const addAlert = (stock) => {
    const newAlert = {
      id: Date.now(),
      symbol: stock.displaySymbol || stock.symbol,
      name: stock.description || stock.name,
      targetPrice: parseFloat(targetPrice),
      condition,
      currentPrice: stock.price || 0,
      active: true,
      triggered: false,
      createdAt: new Date().toISOString()
    }
    setAlerts([newAlert, ...alerts])
    setShowModal(false)
    setSearchQuery('')
    setTargetPrice('')
    
    // Request notification permission
    if (Notification.permission !== 'granted') {
      Notification.requestPermission()
    }
  }

  const removeAlert = (id) => {
    setAlerts(alerts.filter(a => a.id !== id))
  }

  return (
    <div className="app-container fade-in">
      <header>
        <div>
          <h1>PriceAlert</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Smart market monitoring</p>
        </div>
        <button className="glass" style={{ padding: '0.75rem', borderRadius: '1rem' }}>
          <Bell size={20} />
        </button>
      </header>

      <div className="glass card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--surface-hover)', padding: '0.75rem', borderRadius: '1rem', color: 'var(--accent-gold)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>Active Alerts</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{alerts.length} symbols tracked</div>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          style={{ background: 'var(--accent-gold)', color: '#000', padding: '0.75rem 1.25rem', borderRadius: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Plus size={20} /> Add
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, fontFamily: 'var(--font-display)' }}>Your Feed</h2>
        {alerts.length === 0 ? (
          <div className="glass" style={{ padding: '3rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <Search size={40} style={{ opacity: 0.2 }} />
            <p style={{ color: 'var(--text-secondary)' }}>No alerts yet. Add your first stock to get notified.</p>
          </div>
        ) : (
          alerts.map(alert => (
            <div key={alert.id} className="glass card fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: alert.active ? 1 : 0.6 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{alert.symbol}</span>
                  <span className={alert.condition === 'above' ? 'price-up' : 'price-down'} style={{ fontSize: '0.8rem', fontWeight: 600, background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '0.5rem' }}>
                    {alert.condition === 'above' ? '≥' : '≤'} ${alert.targetPrice}
                  </span>
                  {!alert.active && (
                    <span style={{ fontSize: '0.7rem', background: 'var(--surface-hover)', padding: '0.2rem 0.5rem', borderRadius: '0.5rem', color: 'var(--accent-gold)' }}>Triggered</span>
                  )}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{alert.name}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600 }}>${alert.currentPrice || '---'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Live Price</div>
                </div>
                <button onClick={() => removeAlert(alert.id)} style={{ color: 'var(--accent-rose)', opacity: 0.6 }}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'flex-end' }}>
          <div className="glass fade-in" style={{ width: '100%', background: 'var(--surface-color)', borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', borderTop: '1px solid var(--glass-border)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)' }}>Add New Alert</h2>
              <button onClick={() => setShowModal(false)}><X /></button>
            </div>
            
            <div style={{ position: 'relative' }}>
              <div style={{ background: 'var(--surface-hover)', borderRadius: '1rem', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {isSearching ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} style={{ color: 'var(--text-secondary)' }} />}
                <input 
                  type="text" 
                  placeholder="Search symbol (AAPL, TSLA...)" 
                  style={{ background: 'none', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '1rem' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              {searchResults.length > 0 && (
                <div className="glass" style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '0.5rem', zIndex: 10, padding: '0.5rem', maxHeight: '200px', overflowY: 'auto', background: 'var(--surface-color)' }}>
                  {searchResults.map(stock => (
                    <button 
                      key={stock.displaySymbol}
                      onClick={() => {
                        setSearchQuery(stock.displaySymbol)
                        setSearchResults([])
                      }}
                      style={{ width: '100%', textAlign: 'left', padding: '0.75rem', borderRadius: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-hover)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{stock.displaySymbol}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>{stock.description}</div>
                      </div>
                      <Plus size={18} style={{ color: 'var(--accent-gold)' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>Condition</label>
                <select 
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  style={{ width: '100%', marginTop: '0.5rem', background: 'var(--surface-hover)', border: 'none', color: '#fff', padding: '0.75rem', borderRadius: '1rem', outline: 'none' }}
                >
                  <option value="above">Price Above</option>
                  <option value="below">Price Below</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>Target Price ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="150.00"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  style={{ width: '100%', marginTop: '0.5rem', background: 'var(--surface-hover)', border: 'none', color: '#fff', padding: '0.75rem', borderRadius: '1rem', outline: 'none' }}
                />
              </div>
            </div>

            <button 
              disabled={!searchQuery || !targetPrice}
              onClick={() => {
                const stock = searchResults.find(s => s.displaySymbol.toUpperCase() === searchQuery.toUpperCase()) || { displaySymbol: searchQuery, description: searchQuery }
                addAlert(stock)
              }}
              style={{ background: 'var(--accent-gold)', color: '#000', padding: '1rem', borderRadius: '1rem', fontWeight: 700, marginTop: '1rem', opacity: (!searchQuery || !targetPrice) ? 0.5 : 1 }}
            >
              Create Alert
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
