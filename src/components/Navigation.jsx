import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { 
  BarChart3, 
  Smartphone, 
  Package, 
  Building2, 
  ClipboardList, 
  TrendingUp,
  Menu,
  X
} from 'lucide-react'

const Navigation = ({ isMobile }) => {
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/receiving', label: 'Receiving', icon: Package },
    { path: '/scanner', label: 'Scanner', icon: Smartphone },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/locations', label: 'Locations', icon: Building2 },
    { path: '/orders', label: 'Orders', icon: ClipboardList },
    { path: '/reports', label: 'Reports', icon: TrendingUp },
  ]

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src="/flowwms-logo.png" 
                alt="FlowWMS Live" 
                className="w-8 h-8 rounded-lg"
              />
              <span className="font-bold text-xl text-gray-900">FlowWMS Live</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          {!isMobile && (
            <div className="flex items-center space-x-8">
              {navItems.map((item) => {
                const IconComponent = item.icon
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location.pathname === item.path
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent size={16} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          )}

          {/* Mobile Menu Button */}
          {isMobile && (
            <div className="flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Navigation Menu */}
        {isMobile && isMenuOpen && (
          <div className="border-t border-gray-200 py-2">
            {navItems.map((item) => {
              const IconComponent = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 text-base font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <IconComponent size={18} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navigation
