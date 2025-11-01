import { useState } from 'react'
import { 
  Package, 
  Building2, 
  CheckSquare, 
  RotateCcw,
  Scan,
  Clock,
  Info,
  Plus,
  MapPin,
  AlertCircle
} from 'lucide-react'
import { getLocationById, createLocation, updateLocation } from '../services/locationService'
import { parseLocationCode, validateLocationCode } from '../utils/locationUtils'

const MobileScanner = () => {
  const [scannedCode, setScannedCode] = useState('')
  const [scanMode, setScanMode] = useState('location')
  const [lastScan, setLastScan] = useState(null)
  const [foundLocation, setFoundLocation] = useState(null)
  const [showCreateLocation, setShowCreateLocation] = useState(false)
  const [showCapacityUpdate, setShowCapacityUpdate] = useState(false)
  const [newCapacity, setNewCapacity] = useState('')
  const [loading, setLoading] = useState(false)

  const handleScan = async (e) => {
    if (e.key === 'Enter' && scannedCode.trim()) {
      setLoading(true)
      const scanData = {
        code: scannedCode,
        type: scanMode,
        timestamp: new Date().toLocaleTimeString()
      }
      
      if (scanMode === 'location') {
        await handleLocationScan(scannedCode)
      }
      
      setLastScan(scanData)
      setScannedCode('')
      setLoading(false)
    }
  }

  const handleLocationScan = async (code) => {
    try {
      // First, try to find existing location
      const location = await getLocationById(code)
      
      if (location) {
        setFoundLocation(location)
        setShowCapacityUpdate(true)
      } else {
        // Check if it's a valid location code format
        const validation = validateLocationCode(code)
        if (validation.isValid) {
          setFoundLocation({ code, ...validation.parsed })
          setShowCreateLocation(true)
        } else {
          setFoundLocation({ error: 'Invalid location code format. Use: A-01-S02-B03' })
        }
      }
    } catch (error) {
      console.error('Error scanning location:', error)
      setFoundLocation({ error: 'Error looking up location' })
    }
  }

  const handleCreateLocation = async () => {
    try {
      const { zone, aisle, shelf, bin } = foundLocation
      const newLocation = await createLocation({
        zone,
        aisle,
        shelf,
        bin,
        capacity: parseInt(newCapacity) || 100,
        locationType: 'storage',
        status: 'active'
      })
      
      setFoundLocation(newLocation)
      setShowCreateLocation(false)
      setShowCapacityUpdate(true)
      setNewCapacity('')
    } catch (error) {
      console.error('Error creating location:', error)
    }
  }

  const handleUpdateCapacity = async () => {
    try {
      const updatedLocation = await updateLocation(foundLocation.id, {
        capacity: parseInt(newCapacity)
      })
      
      setFoundLocation(updatedLocation)
      setShowCapacityUpdate(false)
      setNewCapacity('')
    } catch (error) {
      console.error('Error updating capacity:', error)
    }
  }

  const resetScan = () => {
    setFoundLocation(null)
    setShowCreateLocation(false)
    setShowCapacityUpdate(false)
    setNewCapacity('')
  }

  const quickActions = [
    { label: 'Scan Location', icon: Building2, action: () => setScanMode('location') },
    { label: 'Scan Item', icon: Package, action: () => setScanMode('item') },
    { label: 'Pick Items', icon: CheckSquare, action: () => setScanMode('pick') },
    { label: 'Move Stock', icon: RotateCcw, action: () => setScanMode('move') },
  ]

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Mobile Scanner</h1>
        <p className="text-gray-600">Scan locations to assign capacity or create new ones</p>
      </div>

      {/* Scanner Input */}
      <div className="card mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
          <Scan size={16} />
          <span>Scan Location Code</span>
        </label>
        <input
          type="text"
          value={scannedCode}
          onChange={(e) => setScannedCode(e.target.value)}
          onKeyPress={handleScan}
          placeholder="Scan location barcode (e.g., A-01-S02-B03)"
          className="input-field text-lg"
          autoFocus
          disabled={loading}
        />
        {loading && (
          <div className="mt-2 flex items-center gap-2 text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm">Looking up location...</span>
          </div>
        )}
      </div>

      {/* Location Found/Error */}
      {foundLocation && (
        <div className="card mb-6">
          {foundLocation.error ? (
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-red-800 mb-2">Error</h3>
              <p className="text-red-600 mb-4">{foundLocation.error}</p>
              <button onClick={resetScan} className="btn-secondary">
                Try Again
              </button>
            </div>
          ) : foundLocation.id ? (
            <div className="text-center">
              <MapPin className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-green-800 mb-2">Location Found!</h3>
              <div className="text-sm space-y-1 mb-4">
                <p><strong>Code:</strong> {foundLocation.code}</p>
                <p><strong>Zone:</strong> {foundLocation.zone} | <strong>Aisle:</strong> {foundLocation.aisle}</p>
                <p><strong>Shelf:</strong> {foundLocation.shelf} | <strong>Bin:</strong> {foundLocation.bin}</p>
                <p><strong>Current Capacity:</strong> {foundLocation.capacity}</p>
                <p><strong>Status:</strong> <span className="capitalize">{foundLocation.status}</span></p>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <Plus className="w-12 h-12 text-blue-500 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-blue-800 mb-2">Location Not Found</h3>
              <p className="text-blue-600 mb-4">
                {foundLocation.code} doesn't exist. Create it now?
              </p>
              <div className="text-sm space-y-1 mb-4 text-left bg-blue-50 p-3 rounded">
                <p><strong>Zone:</strong> {foundLocation.zone}</p>
                <p><strong>Aisle:</strong> {foundLocation.aisle}</p>
                <p><strong>Shelf:</strong> {foundLocation.shelf}</p>
                <p><strong>Bin:</strong> {foundLocation.bin}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Location Modal */}
      {showCreateLocation && (
        <div className="card mb-6 border-blue-200 bg-blue-50">
          <h3 className="text-lg font-semibold text-blue-800 mb-4">Create New Location</h3>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bin Capacity
            </label>
            <input
              type="number"
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
              placeholder="Enter capacity (default: 100)"
              className="input-field"
              min="1"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={resetScan} className="flex-1 btn-secondary">
              Cancel
            </button>
            <button onClick={handleCreateLocation} className="flex-1 btn-primary">
              Create Location
            </button>
          </div>
        </div>
      )}

      {/* Update Capacity Modal */}
      {showCapacityUpdate && (
        <div className="card mb-6 border-green-200 bg-green-50">
          <h3 className="text-lg font-semibold text-green-800 mb-4">Update Capacity</h3>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Capacity (Current: {foundLocation.capacity})
            </label>
            <input
              type="number"
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
              placeholder={`Current: ${foundLocation.capacity}`}
              className="input-field"
              min="1"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={resetScan} className="flex-1 btn-secondary">
              Done
            </button>
            <button 
              onClick={handleUpdateCapacity} 
              className="flex-1 btn-primary"
              disabled={!newCapacity}
            >
              Update Capacity
            </button>
          </div>
        </div>
      )}

      {/* Last Scan Result */}
      {lastScan && !foundLocation && (
        <div className="card mb-6 bg-gray-50 border-gray-200">
          <h3 className="text-sm font-medium text-gray-800 mb-2 flex items-center space-x-2">
            <CheckSquare size={16} />
            <span>Last Scan</span>
          </h3>
          <div className="text-sm space-y-1">
            <p><strong>Code:</strong> {lastScan.code}</p>
            <p className="flex items-center space-x-1">
              <Clock size={12} />
              <span><strong>Time:</strong> {lastScan.timestamp}</span>
            </p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, index) => {
            const IconComponent = action.icon
            return (
              <button
                key={index}
                onClick={action.action}
                className={`p-4 rounded-lg transition-colors text-center ${
                  scanMode === 'location' && action.label === 'Scan Location'
                    ? 'bg-blue-100 border-2 border-blue-300'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex justify-center mb-2">
                  <IconComponent size={24} className="text-gray-600" />
                </div>
                <div className="text-sm font-medium">{action.label}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Scanner Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-medium text-blue-800 mb-2 flex items-center space-x-2">
          <Info size={16} />
          <span>Location Scanner</span>
        </h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Scan location barcode to find or create</li>
          <li>• Format: Zone-Aisle-Shelf-Bin (A-01-S02-B03)</li>
          <li>• Set capacity when creating new locations</li>
          <li>• Update capacity for existing locations</li>
        </ul>
      </div>
    </div>
  )
}

export default MobileScanner
