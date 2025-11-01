import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import MobileScanner from './components/MobileScanner'
import Navigation from './components/Navigation'
import LocationManagement from './components/LocationManagement'
import FirebaseTest from './components/FirebaseTest'
import ReceivingScanner from './components/ReceivingScanner'

function App() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation isMobile={isMobile} />
        
        <main className={`${isMobile ? 'pt-16' : 'pt-20'}`}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scanner" element={<MobileScanner />} />
            <Route path="/receiving" element={<ReceivingScanner />} />
            <Route path="/inventory" element={<div className="p-4">Inventory Management</div>} />
            <Route path="/locations" element={<LocationManagement />} />
            <Route path="/orders" element={<div className="p-4">Order Management</div>} />
            <Route path="/reports" element={<div className="p-4">Reports & Analytics</div>} />
            <Route path="/firebase-test" element={<FirebaseTest />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
