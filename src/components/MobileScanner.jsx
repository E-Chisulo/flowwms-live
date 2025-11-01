import { useState } from 'react'
import { 
  Package, 
  Building2, 
  CheckSquare, 
  RotateCcw,
  Scan,
  Clock,
  Info
} from 'lucide-react'

const MobileScanner = () => {
  const [scannedCode, setScannedCode] = useState('')
  const [scanMode, setScanMode] = useState('item') // 'item' or 'location'
  const [lastScan, setLastScan] = useState(null)

  const handleScan = (e) => {
    if (e.key === 'Enter' && scannedCode.trim()) {
      const scanData = {
        code: scannedCode,
        type: scanMode,
        timestamp: new Date().toLocaleTimeString()
      }
      setLastScan(scanData)
      setScannedCode('')
      
      // Here we would normally process the scan
      console.log('Scanned:', scanData)
    }
  }

  const quickActions = [
    { label: 'Receive Items', icon: Package, action: () => setScanMode('item') },
    { label: 'Find Location', icon: Building2, action: () => setScanMode('location') },
    { label: 'Pick Items', icon: CheckSquare, action: () => setScanMode('pick') },
    { label: 'Move Stock', icon: RotateCcw, action: () => setScanMode('move') },
  ]

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Mobile Scanner</h1>
        <p className="text-gray-600">Scan barcodes or enter codes manually</p>
      </div>

      {/* Scan Mode Selector */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">Scan Mode</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setScanMode('item')}
            className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center space-x-2 ${
              scanMode === 'item'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Package size={18} />
            <span>Item</span>
          </button>
          <button
            onClick={() => setScanMode('location')}
            className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center space-x-2 ${
              scanMode === 'location'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Building2 size={18} />
            <span>Location</span>
          </button>
        </div>
      </div>

      {/* Scanner Input */}
      <div className="card mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
          <Scan size={16} />
          <span>Scan or Enter {scanMode === 'item' ? 'Item' : 'Location'} Code</span>
        </label>
        <input
          type="text"
          value={scannedCode}
          onChange={(e) => setScannedCode(e.target.value)}
          onKeyPress={handleScan}
          placeholder={`Scan ${scanMode} barcode here...`}
          className="input-field text-lg"
          autoFocus
        />
        <p className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
          <Info size={12} />
          <span>Scan with device camera or type manually and press Enter</span>
        </p>
      </div>

      {/* Last Scan Result */}
      {lastScan && (
        <div className="card mb-6 bg-green-50 border-green-200">
          <h3 className="text-sm font-medium text-green-800 mb-2 flex items-center space-x-2">
            <CheckSquare size={16} />
            <span>Last Scan</span>
          </h3>
          <div className="text-sm space-y-1">
            <p><strong>Code:</strong> {lastScan.code}</p>
            <p><strong>Type:</strong> {lastScan.type}</p>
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
                className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-center"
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
          <span>Scanner Tips</span>
        </h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Hold device steady when scanning</li>
          <li>• Ensure good lighting on barcode</li>
          <li>• Clean camera lens if needed</li>
          <li>• Use manual entry if scan fails</li>
        </ul>
      </div>
    </div>
  )
}

export default MobileScanner
