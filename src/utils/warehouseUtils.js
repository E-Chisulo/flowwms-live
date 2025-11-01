/**
 * Warehouse Management Utilities
 * Structure: Zone → Aisle → Shelf → Bin
 */

import { generateLocationCode } from './locationUtils';

// Use the standard location code format from locationUtils

// Parse location code back to components
export const parseLocationCode = (locationCode) => {
  const parts = locationCode.split('-');
  if (parts.length !== 4) {
    throw new Error('Invalid location code format. Use: A-03-P02-S1');
  }
  
  return {
    zone: parts[0],
    aisle: parseInt(parts[1]),
    position: parseInt(parts[2].substring(1)), // Remove 'P' prefix
    shelf: parseInt(parts[3].substring(1))     // Remove 'S' prefix
  };
};

// Generate pallet ID
export const generatePalletId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const sequence = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `PLT-${date}-${sequence}`;
};

// Calculate total products
export const calculateTotalProducts = (containerType, containerCount, productsPerContainer) => {
  if (containerType === 'direct') {
    return containerCount; // Direct products on pallet
  }
  return containerCount * productsPerContainer; // Boxes/bins × products per container
};

// Suggest location based on product type and availability
export const suggestLocation = (productType, existingLocations, warehouseConfig = {}) => {
  const config = {
    maxShelfLevels: 4,
    zonesPerProductType: {
      'electronics': ['A', 'B'],
      'clothing': ['C', 'D'],
      'food': ['E', 'F'],
      'default': ['A', 'B', 'C']
    },
    ...warehouseConfig
  };

  // Get preferred zones for product type
  const preferredZones = config.zonesPerProductType[productType] || config.zonesPerProductType.default;
  
  // Find available positions in preferred zones
  for (const zone of preferredZones) {
    for (let aisle = 1; aisle <= 10; aisle++) {
      for (let shelf = 1; shelf <= config.maxShelfLevels; shelf++) {
        for (let bin = 1; bin <= 10; bin++) {
          const locationCode = generateLocationCode(zone, aisle, shelf, bin);
          
          // Check if this location is available
          const isOccupied = existingLocations.some(loc => loc.code === locationCode);
          if (!isOccupied) {
            return {
              zone,
              aisle,
              shelf,
              bin,
              code: locationCode,
              reason: `Available ${shelf === 1 ? 'ground level' : `shelf level ${shelf}`} in ${productType} zone`
            };
          }
        }
      }
    }
  }

  // If no space in preferred zones, suggest any available space
  return {
    zone: 'A',
    aisle: 1,
    position: 1,
    shelf: 1,
    code: 'A-01-P01-S1',
    reason: 'Default location - preferred zones full'
  };
};

// Validate stacking rules
export const validateStacking = (position, newShelfLevel, existingPallets, maxLevels = 4) => {
  // Check if shelf level is within limits
  if (newShelfLevel > maxLevels) {
    return {
      valid: false,
      reason: `Cannot stack above level ${maxLevels}`
    };
  }

  // Check if lower levels exist (can't put on shelf 3 if shelf 2 is empty)
  for (let level = 1; level < newShelfLevel; level++) {
    const lowerLevelExists = existingPallets.some(pallet => 
      pallet.position === position && pallet.shelf === level
    );
    
    if (!lowerLevelExists) {
      return {
        valid: false,
        reason: `Must fill shelf level ${level} first`
      };
    }
  }

  return { valid: true };
};
