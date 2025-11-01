import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, MapPin, Package, AlertCircle, Map, Building2, Trash2 } from 'lucide-react';
import { getLocations, createLocation, updateLocation, deleteLocation } from '../services/locationService';
import { generateLocationRange, generateLocationCode } from '../utils/locationUtils';
import WarehouseMap from './WarehouseMap';
import WarehouseFloorPlan from './WarehouseFloorPlan';

const LocationManagement = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showBulkCreate, setShowBulkCreate] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'map', or 'floor'
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form states
  const [newLocation, setNewLocation] = useState({
    zone: 'A',
    aisle: 1,
    shelf: 1,
    bin: 1,
    capacity: 100,
    locationType: 'storage',
    status: 'active'
  });

  const [bulkCreateData, setBulkCreateData] = useState({
    startZone: 'A',
    endZone: 'A',
    aisles: 5,
    shelves: 3,
    bins: 4,
    capacity: 100,
    locationType: 'storage'
  });

  useEffect(() => {
    loadLocations();
  }, [filterZone, filterStatus]);

  const loadLocations = async () => {
    try {
      setLoading(true);
      setError(null);
      const filters = {};
      if (filterZone) filters.zone = filterZone;
      if (filterStatus) filters.status = filterStatus;
      
      const data = await getLocations(filters);
      setLocations(data);
    } catch (error) {
      console.error('Error loading locations:', error);
      setError('Failed to load locations. Please check your Firebase connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLocation = async (e) => {
    e.preventDefault();
    try {
      const createdLocation = await createLocation(newLocation);
      setNewLocation({
        zone: 'A',
        aisle: 1,
        shelf: 1,
        bin: 1,
        capacity: 100,
        locationType: 'storage',
        status: 'active'
      });
      setShowCreateForm(false);
      loadLocations();
    } catch (error) {
      console.error('Error creating location:', error);
    }
  };

  const handleBulkCreate = async (e) => {
    e.preventDefault();
    try {
      const { startZone, endZone, aisles, shelves, bins, capacity, locationType } = bulkCreateData;
      const locationRange = generateLocationRange(startZone, endZone, aisles, shelves, bins);
      
      const locationsToCreate = locationRange.map(loc => ({
        ...loc,
        capacity,
        locationType,
        status: 'active'
      }));

      // Create locations in batches to avoid overwhelming Firebase
      const batchSize = 10;
      for (let i = 0; i < locationsToCreate.length; i += batchSize) {
        const batch = locationsToCreate.slice(i, i + batchSize);
        await Promise.all(batch.map(loc => createLocation(loc)));
      }

      setShowBulkCreate(false);
      loadLocations();
    } catch (error) {
      console.error('Error bulk creating locations:', error);
    }
  };

  const handleDeleteLocation = async (location) => {
    try {
      await deleteLocation(location.id);
      loadLocations();
    } catch (error) {
      console.error('Error deleting location:', error);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(selectedLocations.map(id => deleteLocation(id)));
      setSelectedLocations([]);
      setShowDeleteConfirm(false);
      loadLocations();
    } catch (error) {
      console.error('Error bulk deleting locations:', error);
    }
  };

  const toggleLocationSelection = (locationId) => {
    setSelectedLocations(prev => 
      prev.includes(locationId) 
        ? prev.filter(id => id !== locationId)
        : [...prev, locationId]
    );
  };

  const filteredLocations = locations.filter(location =>
    location.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.zone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'storage': return <Package className="w-4 h-4" />;
      case 'receiving': return <MapPin className="w-4 h-4" />;
      case 'shipping': return <MapPin className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Location Management</h1>
        <p className="text-gray-600 mt-2">Manage warehouse locations with barcode generation</p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}
          >
            <Package className="w-4 h-4 mr-2" />
            Grid
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={viewMode === 'map' ? 'btn-primary' : 'btn-secondary'}
          >
            <Map className="w-4 h-4 mr-2" />
            Map
          </button>
          <button
            onClick={() => setViewMode('floor')}
            className={viewMode === 'floor' ? 'btn-primary' : 'btn-secondary'}
          >
            <Building2 className="w-4 h-4 mr-2" />
            Floor Plan
          </button>
        </div>
        
        <div className="flex gap-3">
          {selectedLocations.length > 0 && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="btn-secondary flex items-center gap-2 text-red-600 border-red-300 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete ({selectedLocations.length})
            </button>
          )}
          <button
            onClick={() => setShowBulkCreate(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Bulk Create
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Location
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <select
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Zones</option>
            <option value="A">Zone A</option>
            <option value="B">Zone B</option>
            <option value="C">Zone C</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="card mb-6 border-red-200 bg-red-50">
          <div className="flex items-center gap-2 text-red-800">
            <AlertCircle className="w-5 h-5" />
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Content Area */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : viewMode === 'map' ? (
        <WarehouseMap 
          locations={filteredLocations}
          onLocationClick={(location) => {
            console.log('Location clicked:', location);
          }}
        />
      ) : viewMode === 'floor' ? (
        <WarehouseFloorPlan
          locations={filteredLocations}
          onLocationClick={(location) => {
            console.log('Location clicked:', location);
          }}
          onLocationDelete={handleDeleteLocation}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredLocations.map((location) => (
            <div key={location.id} className="card hover:shadow-md transition-shadow relative">
              {/* Selection Checkbox */}
              <div className="absolute top-3 left-3">
                <input
                  type="checkbox"
                  checked={selectedLocations.includes(location.id)}
                  onChange={() => toggleLocationSelection(location.id)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </div>

              {/* Delete Button */}
              <button
                onClick={() => handleDeleteLocation(location)}
                className="absolute top-3 right-3 w-6 h-6 bg-red-500 text-white rounded-full text-sm hover:bg-red-600 opacity-0 hover:opacity-100 transition-opacity"
              >
                ×
              </button>

              <div className="flex justify-between items-start mb-3 ml-8">
                <h3 className="text-lg font-semibold text-gray-900">{location.code}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(location.status)}`}>
                  {location.status}
                </span>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex items-center gap-2">
                  {getTypeIcon(location.locationType)}
                  <span className="capitalize">{location.locationType}</span>
                </div>
                <div>Zone: {location.zone} | Aisle: {location.aisle}</div>
                <div>Shelf: {location.shelf} | Bin: {location.bin}</div>
                <div>Capacity: {location.capacity}</div>
              </div>

              {location.barcode && (
                <div className="mt-3 p-2 bg-gray-50 rounded-lg">
                  <img 
                    src={location.barcode} 
                    alt={`Barcode for ${location.code}`}
                    className="w-full h-12 object-contain"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Location Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Location</h2>
            <form onSubmit={handleCreateLocation}>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                  <select
                    value={newLocation.zone}
                    onChange={(e) => setNewLocation({...newLocation, zone: e.target.value})}
                    className="input-field"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aisle</label>
                  <input
                    type="number"
                    min="1"
                    value={newLocation.aisle}
                    onChange={(e) => setNewLocation({...newLocation, aisle: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Shelf</label>
                  <input
                    type="number"
                    min="1"
                    value={newLocation.shelf}
                    onChange={(e) => setNewLocation({...newLocation, shelf: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bin</label>
                  <input
                    type="number"
                    min="1"
                    value={newLocation.bin}
                    onChange={(e) => setNewLocation({...newLocation, bin: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Location Code Preview */}
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-sm font-medium text-blue-800 mb-1">Generated Location Code:</div>
                <div className="text-lg font-mono text-blue-900">
                  {generateLocationCode(newLocation.zone, newLocation.aisle, newLocation.shelf, newLocation.bin)}
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={newLocation.capacity}
                  onChange={(e) => setNewLocation({...newLocation, capacity: parseInt(e.target.value)})}
                  className="input-field"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={newLocation.locationType}
                  onChange={(e) => setNewLocation({...newLocation, locationType: e.target.value})}
                  className="input-field"
                >
                  <option value="storage">Storage</option>
                  <option value="receiving">Receiving</option>
                  <option value="shipping">Shipping</option>
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  Create Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Create Modal */}
      {showBulkCreate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Bulk Create Locations</h2>
            <form onSubmit={handleBulkCreate}>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Zone</label>
                  <select
                    value={bulkCreateData.startZone}
                    onChange={(e) => setBulkCreateData({...bulkCreateData, startZone: e.target.value})}
                    className="input-field"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Zone</label>
                  <select
                    value={bulkCreateData.endZone}
                    onChange={(e) => setBulkCreateData({...bulkCreateData, endZone: e.target.value})}
                    className="input-field"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aisles</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={bulkCreateData.aisles}
                    onChange={(e) => setBulkCreateData({...bulkCreateData, aisles: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Shelves</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={bulkCreateData.shelves}
                    onChange={(e) => setBulkCreateData({...bulkCreateData, shelves: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bins</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={bulkCreateData.bins}
                    onChange={(e) => setBulkCreateData({...bulkCreateData, bins: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={bulkCreateData.capacity}
                    onChange={(e) => setBulkCreateData({...bulkCreateData, capacity: parseInt(e.target.value)})}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={bulkCreateData.locationType}
                  onChange={(e) => setBulkCreateData({...bulkCreateData, locationType: e.target.value})}
                  className="input-field"
                >
                  <option value="storage">Storage</option>
                  <option value="receiving">Receiving</option>
                  <option value="shipping">Shipping</option>
                </select>
              </div>

              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 font-medium">
                  This will create {bulkCreateData.aisles * bulkCreateData.shelves * bulkCreateData.bins} locations
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowBulkCreate(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  Create All Locations
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Bulk Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card w-full max-w-md mx-4 border-red-200">
            <h2 className="text-xl font-semibold text-red-900 mb-4">Confirm Delete</h2>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete {selectedLocations.length} location(s)? 
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationManagement;
