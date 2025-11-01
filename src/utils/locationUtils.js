/**
 * Location Code Generation System
 * Format: ZONE-AISLE-SHELF-BIN
 * Example: A-01-S02-B03
 */

export const generateLocationCode = (zone, aisle, shelf, bin) => {
  return `${zone}-${aisle.toString().padStart(2, '0')}-S${shelf.toString().padStart(2, '0')}-B${bin.toString().padStart(2, '0')}`;
};

export const parseLocationCode = (locationCode) => {
  const parts = locationCode.split('-');
  if (parts.length !== 4) {
    throw new Error('Invalid location code format');
  }
  
  return {
    zone: parts[0],
    aisle: parseInt(parts[1]),
    shelf: parseInt(parts[2].substring(1)), // Remove 'S' prefix
    bin: parseInt(parts[3].substring(1))    // Remove 'B' prefix
  };
};

export const validateLocationCode = (locationCode) => {
  try {
    const parsed = parseLocationCode(locationCode);
    return {
      isValid: true,
      parsed
    };
  } catch (error) {
    return {
      isValid: false,
      error: error.message
    };
  }
};

export const generateLocationRange = (startZone, endZone, aisles, shelves, bins) => {
  const locations = [];
  const zones = [];
  
  // Generate zone range (A-Z)
  for (let i = startZone.charCodeAt(0); i <= endZone.charCodeAt(0); i++) {
    zones.push(String.fromCharCode(i));
  }
  
  zones.forEach(zone => {
    for (let aisle = 1; aisle <= aisles; aisle++) {
      for (let shelf = 1; shelf <= shelves; shelf++) {
        for (let bin = 1; bin <= bins; bin++) {
          locations.push({
            code: generateLocationCode(zone, aisle, shelf, bin),
            zone,
            aisle,
            shelf,
            bin
          });
        }
      }
    }
  });
  
  return locations;
};
