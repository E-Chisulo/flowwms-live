import React from 'react';
import { Package, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const WarehouseFloorPlan = ({ locations, onLocationClick, onLocationDelete }) => {
  // Group locations by zone and aisle for clear organization
  const organizedData = locations.reduce((acc, location) => {
    if (!acc[location.zone]) acc[location.zone] = {};
    if (!acc[location.zone][location.aisle]) acc[location.zone][location.aisle] = {};
    if (!acc[location.zone][location.aisle][location.shelf]) acc[location.zone][location.aisle][location.shelf] = [];
    
    acc[location.zone][location.aisle][location.shelf].push(location);
    return acc;
  }, {});

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'blocked': return 'bg-red-500';
      case 'maintenance': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-3 h-3 text-white" />;
      case 'blocked': return <XCircle className="w-3 h-3 text-white" />;
      case 'maintenance': return <AlertTriangle className="w-3 h-3 text-white" />;
      default: return <Package className="w-3 h-3 text-white" />;
    }
  };

  return (
    <div className="space-y-8">
      {Object.entries(organizedData).map(([zone, aisles]) => (
        <div key={zone} className="card">
          {/* Zone Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">ZONE {zone}</h2>
            <div className="text-sm text-gray-600">
              {Object.keys(aisles).length} aisles • {
                Object.values(aisles).reduce((total, aisle) => 
                  total + Object.values(aisle).reduce((aisleTotal, shelf) => aisleTotal + shelf.length, 0), 0
                )
              } locations
            </div>
          </div>

          {/* Aisles Layout */}
          <div className="space-y-6">
            {Object.entries(aisles)
              .sort(([a], [b]) => parseInt(a) - parseInt(b))
              .map(([aisleNum, shelves]) => (
                <div key={aisleNum} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                  {/* Aisle Header */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                      AISLE {aisleNum}
                    </h3>
                    <div className="text-sm text-gray-600">
                      {Object.keys(shelves).length} shelves
                    </div>
                  </div>

                  {/* Shelves in Aisle */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(shelves)
                      .sort(([a], [b]) => parseInt(a) - parseInt(b))
                      .map(([shelfNum, bins]) => (
                        <div key={shelfNum} className="bg-white rounded-lg border border-gray-200 p-3">
                          {/* Shelf Header */}
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-gray-700">
                              Shelf {shelfNum}
                            </h4>
                            <div className="text-xs text-gray-500">
                              {bins.length} bins
                            </div>
                          </div>

                          {/* Bins on Shelf - Visual Representation */}
                          <div className="space-y-2">
                            {/* Shelf Visual */}
                            <div className="h-2 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full shadow-sm"></div>
                            
                            {/* Bins Grid */}
                            <div className="grid grid-cols-4 gap-1">
                              {bins
                                .sort((a, b) => a.bin - b.bin)
                                .map((location) => (
                                  <div
                                    key={location.id}
                                    className="relative group cursor-pointer"
                                    onClick={() => onLocationClick?.(location)}
                                  >
                                    {/* Bin Visual */}
                                    <div className={`
                                      w-full h-8 rounded-md border-2 border-gray-300 flex items-center justify-center
                                      ${getStatusColor(location.status)} hover:scale-105 transition-transform
                                      shadow-sm hover:shadow-md
                                    `}>
                                      <span className="text-xs font-bold text-white">
                                        {location.bin}
                                      </span>
                                    </div>

                                    {/* Hover Info */}
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                      <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                                        <div className="font-bold">{location.code}</div>
                                        <div>Capacity: {location.capacity}</div>
                                        <div className="capitalize">{location.status}</div>
                                      </div>
                                    </div>

                                    {/* Delete Button */}
                                    {onLocationDelete && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onLocationDelete(location);
                                        }}
                                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        ×
                                      </button>
                                    )}
                                  </div>
                                ))}
                            </div>

                            {/* Shelf Support Posts */}
                            <div className="flex justify-between px-2">
                              <div className="w-1 h-4 bg-gray-400 rounded-b"></div>
                              <div className="w-1 h-4 bg-gray-400 rounded-b"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm">Active Location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-red-500 rounded flex items-center justify-center">
              <XCircle className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm">Blocked Location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-yellow-500 rounded flex items-center justify-center">
              <AlertTriangle className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm">Maintenance</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseFloorPlan;
