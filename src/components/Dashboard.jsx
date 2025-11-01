import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Building2, 
  ClipboardList, 
  AlertTriangle,
  Plus,
  MapPin,
  CheckSquare,
  Printer,
  CheckCircle,
  Smartphone,
  AlertCircle
} from 'lucide-react'
import { getLocations } from '../services/locationService';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

const Dashboard = () => {
  const [stats, setStats] = useState([
    { label: 'Total Locations', value: '0', change: '', color: 'text-blue-600' },
    { label: 'Active Pallets', value: '0', change: '', color: 'text-green-600' },
    { label: 'Occupied Locations', value: '0', change: '', color: 'text-yellow-600' },
    { label: 'Available Locations', value: '0', change: '', color: 'text-green-600' },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get locations
      const locations = await getLocations();
      const totalLocations = locations.length;
      const occupiedLocations = locations.filter(loc => loc.status === 'occupied').length;
      const availableLocations = totalLocations - occupiedLocations;

      // Get pallets
      const palletsSnapshot = await getDocs(collection(db, 'pallets'));
      const totalPallets = palletsSnapshot.size;

      setStats([
        { label: 'Total Locations', value: totalLocations.toString(), change: '', color: 'text-blue-600' },
        { label: 'Active Pallets', value: totalPallets.toString(), change: '', color: 'text-green-600' },
        { label: 'Occupied Locations', value: occupiedLocations.toString(), change: '', color: 'text-yellow-600' },
        { label: 'Available Locations', value: availableLocations.toString(), change: '', color: 'text-green-600' },
      ]);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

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
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : stat.value}
                </p>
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
            <Link to="/receiving" className="w-full btn-primary text-left flex items-center space-x-2">
              <Package size={18} />
              <span>Receive New Inventory</span>
            </Link>
            <Link to="/locations" className="w-full btn-secondary text-left flex items-center space-x-2">
              <Building2 size={18} />
              <span>Manage Locations</span>
            </Link>
            <Link to="/mobile" className="w-full btn-secondary text-left flex items-center space-x-2">
              <Smartphone size={18} />
              <span>Mobile Scanner</span>
            </Link>
            <button className="w-full btn-secondary text-left flex items-center space-x-2">
              <Printer size={18} />
              <span>Print Labels</span>
            </button>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <CheckCircle className="text-green-600" size={16} />
              <div>
                <p className="text-sm font-medium">Item WMS-20241101-00001 received</p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Smartphone className="text-blue-600" size={16} />
              <div>
                <p className="text-sm font-medium">Location A-01-S02-B03 scanned</p>
                <p className="text-xs text-gray-500">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <AlertCircle className="text-yellow-600" size={16} />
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
