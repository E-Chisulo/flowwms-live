import { useState } from 'react'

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
    { label: 'Receive Items', icon: '📦', action: () => setScanMode('item') },
    { label: 'Find Location', icon: '🏢', action: () => setScanMode('location') },
    { label: 'Pick Items', icon: '✅', action: () => setScanMode('pick') },
    { label: 'Move Stock', icon: '🔄', action: () => setScanMode('move') },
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
            className={`p-3 rounded-lg border-2 transition-colors ${
              scanMode === 'item'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            📦 Item
          </button>
          <button
            onClick={() => setScanMode('location')}
            className={`p-3 rounded-lg border-2 transition-colors ${
              scanMode === 'location'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            🏢 Location
          </button>
        </div>
      </div>

      {/* Scanner Input */}
      <div className="card mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Scan or Enter {scanMode === 'item' ? 'Item' : 'Location'} Code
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
        <p className="text-xs text-gray-500 mt-2">
          Scan with device camera or type manually and press Enter
        </p>
      </div>

      {/* Last Scan Result */}
      {lastScan && (
        <div className="card mb-6 bg-green-50 border-green-200">
          <h3 className="text-sm font-medium text-green-800 mb-2">Last Scan</h3>
          <div className="text-sm">
            <p><strong>Code:</strong> {lastScan.code}</p>
            <p><strong>Type:</strong> {lastScan.type}</p>
            <p><strong>Time:</strong> {lastScan.timestamp}</p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={action.action}
              className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-center"
            >
              <div className="text-2xl mb-1">{action.icon}</div>
              <div className="text-sm font-medium">{action.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Scanner Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Scanner Tips</h3>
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
