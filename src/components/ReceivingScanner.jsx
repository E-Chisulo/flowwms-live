import React, { useState } from 'react';
import { 
  Scan, 
  Package, 
  MapPin, 
  CheckCircle, 
  AlertCircle,
  Box,
  Archive,
  Layers,
  Plus
} from 'lucide-react';
import { createPallet, getPallet, getLocationSuggestion, assignPalletToLocation } from '../services/palletService';
import { createLocation, getLocationById } from '../services/locationService';
import { parseLocationCode, generateLocationCode } from '../utils/locationUtils';

const ReceivingScanner = () => {
  const [workflow, setWorkflow] = useState('pallet-first'); // 'pallet-first' or 'product-first'
  const [step, setStep] = useState('scan'); // 'scan', 'define', 'location', 'confirm', 'create-location', 'location-created'
  const [scannedCode, setScannedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [pallet, setPallet] = useState(null);
  const [product, setProduct] = useState(null);
  const [suggestedLocation, setSuggestedLocation] = useState(null);
  const [suggestedPallets, setSuggestedPallets] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedPallet, setSelectedPallet] = useState(null);
  const [locationToCreate, setLocationToCreate] = useState(null);

  // Form data
  const [palletData, setPalletData] = useState({
    containerType: 'boxes', // 'boxes', 'bins', 'direct'
    containerCount: '',
    productsPerContainer: '',
    productType: '',
    productName: ''
  });

  // Location creation form data
  const [locationData, setLocationData] = useState({
    capacity: 100,
    locationType: 'storage',
    status: 'active'
  });

  const handleScan = async (e) => {
    if (e.key === 'Enter' && scannedCode.trim()) {
      setLoading(true);
      
      try {
        // First check if it's a location code format (e.g., A-01-S01-B01)
        let locationParts = null;
        try {
          locationParts = parseLocationCode(scannedCode);
        } catch (error) {
          // Not a location code, continue with pallet logic
        }
        
        if (locationParts) {
          // It's a location code - generate standardized code and check if it exists
          const standardizedCode = generateLocationCode(locationParts.zone, locationParts.aisle, locationParts.shelf, locationParts.bin);
          const existingLocation = await getLocationById(standardizedCode);
          
          if (existingLocation) {
            // Location exists - use it
            setSelectedLocation(existingLocation);
            setStep('location-created');
          } else {
            // Location doesn't exist - offer to create it
            setLocationToCreate({
              code: standardizedCode,
              ...locationParts
            });
            setStep('create-location');
          }
        } else {
          // It's a pallet code - existing logic
          const existingPallet = await getPallet(scannedCode);
          
          if (existingPallet) {
            setPallet(existingPallet);
            
            // If we already have a selected location, go to confirm
            if (selectedLocation) {
              setStep('confirm');
            } else {
              // Need to get location suggestion
              const suggestion = await getLocationSuggestion(existingPallet.productType);
              setSuggestedLocation(suggestion);
              setSelectedLocation(suggestion);
              setStep('location');
            }
          } else {
            // New pallet - go to define step
            setPallet({ barcode: scannedCode });
            setStep('define');
          }
        }
      } catch (error) {
        console.error('Error scanning code:', error);
      } finally {
        setLoading(false);
        setScannedCode('');
      }
    }
  };

  const handleDefineContents = async () => {
    setLoading(true);
    
    try {
      // Create pallet
      const newPallet = await createPallet({
        barcode: pallet.barcode,
        ...palletData
      });
      
      setPallet(newPallet);
      
      // Get location suggestion
      const suggestion = await getLocationSuggestion(palletData.productType);
      setSuggestedLocation(suggestion);
      setSelectedLocation(suggestion);
      
      setStep('location');
    } catch (error) {
      console.error('Error creating pallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignLocation = async () => {
    if (!pallet || !pallet.id) {
      console.error('No pallet to assign to location');
      return;
    }
    
    setLoading(true);
    
    try {
      await assignPalletToLocation(pallet.id, selectedLocation);
      setStep('confirm');
    } catch (error) {
      console.error('Error assigning location:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLocation = async () => {
    setLoading(true);
    
    try {
      const newLocation = await createLocation({
        zone: locationToCreate.zone,
        aisle: locationToCreate.aisle,
        shelf: locationToCreate.shelf,
        bin: locationToCreate.bin,
        ...locationData
      });
      
      setSelectedLocation(newLocation);
      setLocationToCreate(null);
      
      // Show success and go back to scanning for pallet
      setStep('location-created');
    } catch (error) {
      console.error('Error creating location:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setStep('scan');
    setPallet(null);
    setSuggestedLocation(null);
    setSelectedLocation(null);
    setLocationToCreate(null);
    setPalletData({
      containerType: 'boxes',
      containerCount: '',
      productsPerContainer: '',
      productType: '',
      productName: ''
    });
    setLocationData({
      capacity: 100,
      locationType: 'storage',
      status: 'active'
    });
  };

  const calculateTotal = () => {
    if (palletData.containerType === 'direct') {
      return parseInt(palletData.containerCount) || 0;
    }
    return (parseInt(palletData.containerCount) || 0) * (parseInt(palletData.productsPerContainer) || 0);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Receiving Scanner</h1>
        <p className="text-gray-600">Scan pallets or products to receive inventory</p>
        
        {/* Workflow Toggle */}
        <div className="mt-4 card">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setWorkflow('pallet-first');
                resetFlow();
              }}
              className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 ${
                workflow === 'pallet-first'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span className="text-sm">Pallet First</span>
            </button>
            <button
              onClick={() => {
                setWorkflow('product-first');
                resetFlow();
              }}
              className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 ${
                workflow === 'product-first'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Package className="w-4 h-4" />
              <span className="text-sm">Product First</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {workflow === 'pallet-first' 
              ? 'Scan pallet → define contents → assign location'
              : 'Scan product → define quantity → assign to pallet'}
          </p>
        </div>
      </div>

      {/* Step 1: Scan */}
      {step === 'scan' && (
        <div className="space-y-6">
          {/* Show selected location if we have one */}
          {selectedLocation && (
            <div className="card bg-blue-50 border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-800">Selected Location</span>
              </div>
              <p className="text-sm text-blue-700">
                <strong>{selectedLocation.code}</strong> - {selectedLocation.zone} | Aisle {selectedLocation.aisle} | Shelf {selectedLocation.shelf} | Bin {selectedLocation.bin}
              </p>
            </div>
          )}

          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Scan className="w-4 h-4" />
              {selectedLocation 
                ? 'Scan Pallet Barcode for This Location'
                : workflow === 'pallet-first' 
                  ? 'Scan Pallet or Location Barcode' 
                  : 'Scan Product Barcode'
              }
            </label>
            <input
              type="text"
              value={scannedCode}
              onChange={(e) => setScannedCode(e.target.value)}
              onKeyPress={handleScan}
              placeholder={selectedLocation 
                ? 'Scan pallet barcode'
                : workflow === 'pallet-first' 
                  ? 'Scan pallet or location barcode' 
                  : 'Scan product barcode'
              }
              className="input-field text-lg"
              autoFocus
              disabled={loading}
            />
            {loading && (
              <div className="mt-2 flex items-center gap-2 text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm">
                  Looking up code...
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Define Contents */}
      {step === 'define' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Define Pallet Contents
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Pallet: <strong>{pallet.barcode}</strong>
            </p>

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  value={palletData.productName}
                  onChange={(e) => setPalletData({...palletData, productName: e.target.value})}
                  placeholder="e.g., Widget ABC"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Type
                </label>
                <select
                  value={palletData.productType}
                  onChange={(e) => setPalletData({...palletData, productType: e.target.value})}
                  className="input-field"
                >
                  <option value="">Select type</option>
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing</option>
                  <option value="food">Food</option>
                  <option value="tools">Tools</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Container Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What's on this pallet?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPalletData({...palletData, containerType: 'boxes'})}
                    className={`p-3 rounded-lg border-2 transition-colors ${
                      palletData.containerType === 'boxes'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Box className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-xs">Boxes</div>
                  </button>
                  <button
                    onClick={() => setPalletData({...palletData, containerType: 'bins'})}
                    className={`p-3 rounded-lg border-2 transition-colors ${
                      palletData.containerType === 'bins'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Archive className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-xs">Bins</div>
                  </button>
                  <button
                    onClick={() => setPalletData({...palletData, containerType: 'direct'})}
                    className={`p-3 rounded-lg border-2 transition-colors ${
                      palletData.containerType === 'direct'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Package className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-xs">Direct</div>
                  </button>
                </div>
              </div>

              {/* Container Count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {palletData.containerType === 'direct' 
                    ? 'Number of Products' 
                    : `Number of ${palletData.containerType}`}
                </label>
                <input
                  type="number"
                  value={palletData.containerCount}
                  onChange={(e) => setPalletData({...palletData, containerCount: e.target.value})}
                  placeholder="e.g., 50"
                  className="input-field"
                  min="1"
                />
              </div>

              {/* Products per Container */}
              {palletData.containerType !== 'direct' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Products per {palletData.containerType.slice(0, -1)}
                  </label>
                  <input
                    type="number"
                    value={palletData.productsPerContainer}
                    onChange={(e) => setPalletData({...palletData, productsPerContainer: e.target.value})}
                    placeholder="e.g., 10"
                    className="input-field"
                    min="1"
                  />
                </div>
              )}

              {/* Total Calculation */}
              {palletData.containerCount && (palletData.containerType === 'direct' || palletData.productsPerContainer) && (
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-sm font-medium text-green-800">
                    Total Products: {calculateTotal()}
                  </div>
                  <div className="text-xs text-green-600">
                    {palletData.containerType === 'direct' 
                      ? `${palletData.containerCount} products directly on pallet`
                      : `${palletData.containerCount} ${palletData.containerType} × ${palletData.productsPerContainer} products each`}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={resetFlow} className="flex-1 btn-secondary">
                Cancel
              </button>
              <button 
                onClick={handleDefineContents}
                disabled={!palletData.productName || !palletData.productType || !palletData.containerCount || (palletData.containerType !== 'direct' && !palletData.productsPerContainer) || loading}
                className="flex-1 btn-primary"
              >
                {loading ? 'Creating...' : 'Next: Location'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step: Create Location */}
      {step === 'create-location' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Create New Location
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Location <strong>{locationToCreate?.code}</strong> doesn't exist. Create it now?
            </p>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                  <input
                    type="text"
                    value={locationToCreate?.zone || ''}
                    disabled
                    className="input-field bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aisle</label>
                  <input
                    type="text"
                    value={locationToCreate?.aisle || ''}
                    disabled
                    className="input-field bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Shelf</label>
                  <input
                    type="text"
                    value={locationToCreate?.shelf || ''}
                    disabled
                    className="input-field bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bin</label>
                  <input
                    type="text"
                    value={locationToCreate?.bin || ''}
                    disabled
                    className="input-field bg-gray-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={locationData.capacity}
                  onChange={(e) => setLocationData({...locationData, capacity: parseInt(e.target.value)})}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={locationData.locationType}
                  onChange={(e) => setLocationData({...locationData, locationType: e.target.value})}
                  className="input-field"
                >
                  <option value="storage">Storage</option>
                  <option value="receiving">Receiving</option>
                  <option value="shipping">Shipping</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={resetFlow} className="flex-1 btn-secondary">
                Cancel
              </button>
              <button 
                onClick={handleCreateLocation}
                disabled={loading}
                className="flex-1 btn-primary flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Create Location
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step: Location Created Successfully */}
      {step === 'location-created' && (
        <div className="space-y-6">
          <div className="card text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-green-800 mb-4">
              Location Created Successfully!
            </h3>
            
            <div className="text-sm space-y-2 mb-6 text-left bg-gray-50 p-4 rounded">
              <p><strong>Location:</strong> {selectedLocation?.code}</p>
              <p><strong>Zone:</strong> {selectedLocation?.zone} | <strong>Aisle:</strong> {selectedLocation?.aisle}</p>
              <p><strong>Shelf:</strong> {selectedLocation?.shelf} | <strong>Bin:</strong> {selectedLocation?.bin}</p>
              <p><strong>Capacity:</strong> {selectedLocation?.capacity}</p>
              <p><strong>Type:</strong> {selectedLocation?.locationType}</p>
            </div>

            {selectedLocation?.barcode && (
              <div className="mb-6 p-4 bg-white rounded-lg border">
                <p className="text-sm font-medium text-gray-700 mb-2">Generated Barcode:</p>
                <img 
                  src={selectedLocation.barcode} 
                  alt={`Barcode for ${selectedLocation.code}`}
                  className="w-full h-16 object-contain"
                />
              </div>
            )}

            <div className="space-y-3">
              <button 
                onClick={() => setStep('scan')} 
                className="btn-primary w-full"
              >
                Scan Pallet for This Location
              </button>
              <button 
                onClick={resetFlow} 
                className="btn-secondary w-full"
              >
                Scan Different Location
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Location Assignment */}
      {step === 'location' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Assign Location
            </h3>
            
            {suggestedLocation && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">Suggested Location</span>
                </div>
                <div className="text-sm space-y-1">
                  <p><strong>Code:</strong> {suggestedLocation.code}</p>
                  <p><strong>Zone:</strong> {suggestedLocation.zone} | <strong>Aisle:</strong> {suggestedLocation.aisle}</p>
                  <p><strong>Shelf:</strong> {suggestedLocation.shelf} | <strong>Bin:</strong> {suggestedLocation.bin}</p>
                  <p className="text-blue-600 text-xs">{suggestedLocation.reason}</p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep('define')} className="flex-1 btn-secondary">
                Back
              </button>
              <button 
                onClick={handleAssignLocation}
                disabled={loading}
                className="flex-1 btn-primary"
              >
                {loading ? 'Assigning...' : 'Assign Location'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation */}
      {step === 'confirm' && (
        <div className="space-y-6">
          <div className="card text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-green-800 mb-4">
              Pallet Received Successfully!
            </h3>
            
            <div className="text-sm space-y-2 mb-6 text-left bg-gray-50 p-4 rounded">
              <p><strong>Pallet:</strong> {pallet.barcode}</p>
              <p><strong>Product:</strong> {pallet.productName}</p>
              <p><strong>Total Products:</strong> {pallet.totalProducts}</p>
              {pallet.locationCode && (
                <p><strong>Location:</strong> {pallet.locationCode}</p>
              )}
            </div>

            <button onClick={resetFlow} className="btn-primary w-full">
              Scan Next Pallet
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceivingScanner;
