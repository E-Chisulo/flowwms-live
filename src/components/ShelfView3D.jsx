import React from 'react';
import { Package, AlertCircle, CheckCircle } from 'lucide-react';

const ShelfView3D = ({ locations, onLocationClick, onLocationDelete }) => {
  // Group locations by aisle and shelf
  const groupedLocations = locations.reduce((acc, location) => {
    const key = `${location.zone}-${location.aisle}-${location.shelf}`;
    if (!acc[key]) {
      acc[key] = {
        zone: location.zone,
        aisle: location.aisle,
        shelf: location.shelf,
        bins: []
      };
    }
    acc[key].bins.push(location);
    return acc;
  }, {});

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-500 border-green-600';
      case 'blocked': return 'bg-red-500 border-red-600';
      case 'maintenance': return 'bg-yellow-500 border-yellow-600';
      default: return 'bg-gray-400 border-gray-500';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-3 h-3 text-white" />;
      case 'blocked': return <AlertCircle className="w-3 h-3 text-white" />;
      case 'maintenance': return <AlertCircle className="w-3 h-3 text-white" />;
      default: return <Package className="w-3 h-3 text-white" />;
    }
  };

  return (
    <div className="space-y-6">
      {Object.values(groupedLocations).map((shelf) => {
        const shelfKey = `${shelf.zone}-${shelf.aisle}-${shelf.shelf}`;
        const sortedBins = shelf.bins.sort((a, b) => a.bin - b.bin);
        
        return (
          <div key={shelfKey} className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Zone {shelf.zone} - Aisle {shelf.aisle} - Shelf {shelf.shelf}
              </h3>
              <div className="text-sm text-gray-600">
                {sortedBins.length} bins
              </div>
            </div>

            {/* 3D Shelf Visualization */}
            <div className="relative">
              {/* Shelf Base */}
              <div className="h-4 bg-gradient-to-b from-gray-300 to-gray-400 rounded-lg mb-2 shadow-md"></div>
              
              {/* Bins on Shelf */}
              <div className="flex gap-1 mb-2">
                {sortedBins.map((location) => (
                  <div
                    key={location.id}
                    className="relative group cursor-pointer"
                    onClick={() => onLocationClick?.(location)}
                  >
                    {/* Bin 3D Effect */}
                    <div className={`
                      w-16 h-12 rounded-t-lg border-2 transform transition-all hover:scale-105
                      ${getStatusColor(location.status)}
                      shadow-lg hover:shadow-xl
                    `}>
                      {/* Bin Content */}
                      <div className="flex flex-col items-center justify-center h-full p-1">
                        {getStatusIcon(location.status)}
                        <div className="text-xs text-white font-bold mt-1">
                          B{location.bin}
                        </div>
                      </div>

                      {/* 3D Side Effect */}
                      <div className={`
                        absolute top-0 right-0 w-2 h-12 transform skew-y-12 origin-top
                        ${getStatusColor(location.status).replace('bg-', 'bg-opacity-60 bg-')}
                        border-r border-t
                      `}></div>
                      
                      {/* 3D Bottom Effect */}
                      <div className={`
                        absolute bottom-0 left-0 w-16 h-2 transform skew-x-12 origin-left
                        ${getStatusColor(location.status).replace('bg-', 'bg-opacity-40 bg-')}
                        border-b border-l
                      `}></div>
                    </div>

                    {/* Hover Tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                        {location.code}
                        <br />
                        Capacity: {location.capacity}
                        <br />
                        Status: {location.status}
                      </div>
                    </div>

                    {/* Delete Button */}
                    {onLocationDelete && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLocationDelete(location);
                        }}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Shelf Support */}
              <div className="flex justify-between">
                <div className="w-2 h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-b"></div>
                <div className="w-2 h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-b"></div>
              </div>
            </div>

            {/* Shelf Stats */}
            <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-green-600">
                  {sortedBins.filter(b => b.status === 'active').length}
                </div>
                <div className="text-gray-600">Active</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-red-600">
                  {sortedBins.filter(b => b.status === 'blocked').length}
                </div>
                <div className="text-gray-600">Blocked</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-yellow-600">
                  {sortedBins.filter(b => b.status === 'maintenance').length}
                </div>
                <div className="text-gray-600">Maintenance</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ShelfView3D;
