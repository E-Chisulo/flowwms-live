const Dashboard = () => {
  const stats = [
    { label: 'Total Items', value: '1,234', change: '+12%', color: 'text-green-600' },
    { label: 'Active Locations', value: '456', change: '+3%', color: 'text-green-600' },
    { label: 'Pending Orders', value: '89', change: '-5%', color: 'text-red-600' },
    { label: 'Low Stock Items', value: '23', change: '+2', color: 'text-yellow-600' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome to FlowWMS Live - Real-time warehouse management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`text-sm font-medium ${stat.color}`}>
                {stat.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full btn-primary text-left">
              📦 Receive New Inventory
            </button>
            <button className="w-full btn-secondary text-left">
              🏢 Add New Location
            </button>
            <button className="w-full btn-secondary text-left">
              📋 Create Pick List
            </button>
            <button className="w-full btn-secondary text-left">
              🏷️ Print Labels
            </button>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-green-600">✓</span>
              <div>
                <p className="text-sm font-medium">Item WMS-20241101-00001 received</p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-blue-600">📱</span>
              <div>
                <p className="text-sm font-medium">Location A-01-S02-B03 scanned</p>
                <p className="text-xs text-gray-500">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-yellow-600">⚠️</span>
              <div>
                <p className="text-sm font-medium">Low stock alert: Widget ABC</p>
                <p className="text-xs text-gray-500">10 minutes ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
