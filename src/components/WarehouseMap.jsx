import React, { useState, useEffect } from 'react';
import { MapPin, Square, RotateCcw, Save, Eye, Edit3 } from 'lucide-react';

const WarehouseMap = ({ locations = [], onLocationClick }) => {
  const [layout, setLayout] = useState('square');
  const [viewMode, setViewMode] = useState('view'); // 'view' or 'edit'
  const [gridSize, setGridSize] = useState({ width: 10, height: 8 });
  const [warehouseGrid, setWarehouseGrid] = useState([]);

  const layoutPresets = {
    square: {
      name: 'Square Layout',
      zones: [
        { zone: 'A', startX: 1, endX: 4, startY: 1, endY: 4 },
        { zone: 'B', startX: 6, endX: 9, startY: 1, endY: 4 },
        { zone: 'C', startX: 1, endX: 4, startY: 5, endY: 8 },
        { zone: 'D', startX: 6, endX: 9, startY: 5, endY: 8 }
      ],
      aisles: [
        { x: 5, y: 1, width: 1, height: 8, type: 'aisle' }, // Vertical center aisle
        { x: 1, y: 4.5, width: 9, height: 0.5, type: 'aisle' } // Horizontal center aisle
      ]
    },
    lshaped: {
      name: 'L-Shaped Layout',
      zones: [
        { zone: 'A', startX: 1, endX: 6, startY: 1, endY: 4 },
        { zone: 'B', startX: 1, endX: 3, startY: 5, endY: 8 }
      ],
      aisles: [
        { x: 3.5, y: 1, width: 0.5, height: 8, type: 'aisle' },
        { x: 1, y: 4.5, width: 6, height: 0.5, type: 'aisle' }
      ]
    },
    ushaped: {
      name: 'U-Shaped Layout',
      zones: [
        { zone: 'A', startX: 1, endX: 3, startY: 1, endY: 8 },
        { zone: 'B', startX: 4, endX: 6, startY: 1, endY: 3 },
        { zone: 'C', startX: 4, endX: 6, startY: 6, endY: 8 },
        { zone: 'D', startX: 7, endX: 9, startY: 1, endY: 8 }
      ],
      aisles: [
        { x: 3.5, y: 1, width: 0.5, height: 8, type: 'aisle' },
        { x: 6.5, y: 1, width: 0.5, height: 8, type: 'aisle' },
        { x: 4, y: 3.5, width: 2, height: 0.5, type: 'aisle' },
        { x: 4, y: 5.5, width: 2, height: 0.5, type: 'aisle' }
      ]
    }
  };

  useEffect(() => {
    generateGrid();
  }, [layout, gridSize, locations]);

  const generateGrid = () => {
    const grid = [];
    const preset = layoutPresets[layout];
    
    for (let y = 0; y < gridSize.height; y++) {
      const row = [];
      for (let x = 0; x < gridSize.width; x++) {
        const cell = {
          x,
          y,
          type: 'empty',
          zone: null,
          locations: []
        };

        // Check if this cell is in a zone
        preset.zones.forEach(zone => {
          if (x >= zone.startX && x <= zone.endX && y >= zone.startY && y <= zone.endY) {
            cell.type = 'zone';
            cell.zone = zone.zone;
          }
        });

        // Check if this cell is an aisle
        preset.aisles.forEach(aisle => {
          if (x >= aisle.x && x < aisle.x + aisle.width && 
              y >= aisle.y && y < aisle.y + aisle.height) {
            cell.type = 'aisle';
          }
        });

        // Add locations to this cell - FIXED MAPPING
        const cellLocations = locations.filter(loc => {
          // Map locations based on zone and aisle within that zone
          if (loc.zone !== cell.zone) return false;
          
          // Simple grid mapping within zone
          const zoneLocations = locations.filter(l => l.zone === cell.zone);
          const uniqueAisles = [...new Set(zoneLocations.map(l => l.aisle))].sort();
          const aisleIndex = uniqueAisles.indexOf(loc.aisle);
          
          // Calculate grid position within zone
          const zoneWidth = preset.zones.find(z => z.zone === cell.zone)?.endX - preset.zones.find(z => z.zone === cell.zone)?.startX + 1 || 1;
          const gridX = (preset.zones.find(z => z.zone === cell.zone)?.startX || 0) + (aisleIndex % zoneWidth);
          const gridY = (preset.zones.find(z => z.zone === cell.zone)?.startY || 0) + Math.floor(aisleIndex / zoneWidth);
          
          return gridX === x && gridY === y;
        });

        cell.locations = cellLocations;
        row.push(cell);
      }
      grid.push(row);
    }
    
    setWarehouseGrid(grid);
  };

  const getCellColor = (cell) => {
    if (cell.type === 'aisle') return 'bg-gray-300 border-gray-400';
    if (cell.type === 'empty') return 'bg-gray-100 border-gray-200';
    
    // Zone colors
    const zoneColors = {
      A: 'bg-blue-100 border-blue-300',
      B: 'bg-green-100 border-green-300', 
      C: 'bg-yellow-100 border-yellow-300',
      D: 'bg-purple-100 border-purple-300'
    };
    
    return zoneColors[cell.zone] || 'bg-gray-100 border-gray-200';
  };

  const getLocationDots = (cell) => {
    if (cell.locations.length === 0) return null;
    
    return (
      <div className="absolute inset-1 flex flex-wrap gap-0.5">
        {cell.locations.slice(0, 4).map((location, idx) => (
          <div
            key={location.id}
            className={`w-1.5 h-1.5 rounded-full cursor-pointer ${
              location.status === 'active' ? 'bg-green-500' :
              location.status === 'blocked' ? 'bg-red-500' : 'bg-yellow-500'
            }`}
            title={`${location.code} - ${location.status}`}
            onClick={() => onLocationClick?.(location)}
          />
        ))}
        {cell.locations.length > 4 && (
          <div className="w-1.5 h-1.5 rounded-full bg-gray-500 text-xs flex items-center justify-center text-white">
            +
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Warehouse Map</h2>
        <div className="flex gap-2">
          <select
            value={layout}
            onChange={(e) => setLayout(e.target.value)}
            className="input-field w-auto"
          >
            {Object.entries(layoutPresets).map(([key, preset]) => (
              <option key={key} value={key}>{preset.name}</option>
            ))}
          </select>
          <button
            onClick={() => setViewMode(viewMode === 'view' ? 'edit' : 'view')}
            className={viewMode === 'edit' ? 'btn-primary' : 'btn-secondary'}
          >
            {viewMode === 'edit' ? <Eye className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
          <span>Zone A</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
          <span>Zone B</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
          <span>Zone C</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-300 border border-gray-400 rounded"></div>
          <span>Aisle</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Active Location</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span>Blocked Location</span>
        </div>
      </div>

      {/* Warehouse Grid */}
      <div className="border border-gray-300 rounded-lg p-4 bg-white overflow-auto">
        <div 
          className="grid gap-1"
          style={{ 
            gridTemplateColumns: `repeat(${gridSize.width}, 1fr)`,
            minWidth: '600px'
          }}
        >
          {warehouseGrid.flat().map((cell, idx) => (
            <div
              key={idx}
              className={`
                relative w-12 h-12 border-2 rounded cursor-pointer transition-all hover:shadow-md
                ${getCellColor(cell)}
              `}
              title={`${cell.zone ? `Zone ${cell.zone}` : cell.type} (${cell.x}, ${cell.y})`}
            >
              {/* Zone Label */}
              {cell.zone && (
                <div className="absolute top-0 left-0 text-xs font-bold text-gray-600 p-0.5">
                  {cell.zone}
                </div>
              )}
              
              {/* Location Dots */}
              {getLocationDots(cell)}
              
              {/* Location Count */}
              {cell.locations.length > 0 && (
                <div className="absolute bottom-0 right-0 text-xs bg-white rounded-tl px-1">
                  {cell.locations.length}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="text-center">
          <div className="font-semibold text-gray-900">{locations.length}</div>
          <div className="text-gray-600">Total Locations</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-green-600">
            {locations.filter(l => l.status === 'active').length}
          </div>
          <div className="text-gray-600">Active</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-red-600">
            {locations.filter(l => l.status === 'blocked').length}
          </div>
          <div className="text-gray-600">Blocked</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-yellow-600">
            {locations.filter(l => l.status === 'maintenance').length}
          </div>
          <div className="text-gray-600">Maintenance</div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseMap;
