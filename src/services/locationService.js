import { 
  collection, 
  doc, 
  addDoc, 
  setDoc,
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { generateLocationCode } from '../utils/locationUtils';
import { generateLocationBarcode, generateLocationQRCode } from '../utils/barcodeUtils';

const LOCATIONS_COLLECTION = 'locations';

/**
 * Create a new location
 */
export const createLocation = async (locationData) => {
  try {
    const { zone, aisle, shelf, bin, ...otherData } = locationData;
    
    // Generate location code
    const locationCode = generateLocationCode(zone, aisle, shelf, bin);
    
    // Generate barcodes - ensure they work
    let barcode = null;
    let qrCode = null;
    
    try {
      barcode = generateLocationBarcode(locationCode);
      console.log('Generated barcode for', locationCode, ':', barcode ? 'SUCCESS' : 'FAILED');
    } catch (barcodeError) {
      console.error('Barcode generation failed:', barcodeError);
    }
    
    try {
      qrCode = await generateLocationQRCode(locationCode, otherData);
      console.log('Generated QR code for', locationCode, ':', qrCode ? 'SUCCESS' : 'FAILED');
    } catch (qrError) {
      console.error('QR code generation failed:', qrError);
    }
    
    const newLocation = {
      id: locationCode,
      code: locationCode,
      zone,
      aisle,
      shelf,
      bin,
      barcode,
      qrCode,
      capacity: otherData.capacity || 100,
      locationType: otherData.locationType || 'storage',
      status: otherData.status || 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...otherData
    };
    
    const docRef = doc(db, LOCATIONS_COLLECTION, locationCode);
    await setDoc(docRef, newLocation);
    
    return { id: locationCode, ...newLocation };
  } catch (error) {
    console.error('Error creating location:', error);
    throw error;
  }
};

/**
 * Get all locations
 */
export const getLocations = async (filters = {}) => {
  try {
    let q = collection(db, LOCATIONS_COLLECTION);
    
    // Apply filters
    if (filters.zone) {
      q = query(q, where('zone', '==', filters.zone));
    }
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    if (filters.locationType) {
      q = query(q, where('locationType', '==', filters.locationType));
    }
    
    // Order by location code
    q = query(q, orderBy('code'));
    
    const querySnapshot = await getDocs(q);
    const locations = [];
    
    querySnapshot.forEach((doc) => {
      locations.push({ id: doc.id, ...doc.data() });
    });
    
    return locations;
  } catch (error) {
    console.error('Error getting locations:', error);
    throw error;
  }
};

/**
 * Get location by ID/code
 */
export const getLocationById = async (locationId) => {
  try {
    const docRef = doc(db, LOCATIONS_COLLECTION, locationId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting location:', error);
    throw error;
  }
};

/**
 * Update location
 */
export const updateLocation = async (locationId, updates) => {
  try {
    const docRef = doc(db, LOCATIONS_COLLECTION, locationId);
    const updateData = {
      ...updates,
      updatedAt: new Date()
    };
    
    await updateDoc(docRef, updateData);
    return { id: locationId, ...updateData };
  } catch (error) {
    console.error('Error updating location:', error);
    throw error;
  }
};

/**
 * Delete location
 */
export const deleteLocation = async (locationId) => {
  try {
    const docRef = doc(db, LOCATIONS_COLLECTION, locationId);
    await deleteDoc(docRef);
    return locationId;
  } catch (error) {
    console.error('Error deleting location:', error);
    throw error;
  }
};

/**
 * Bulk create locations
 */
export const bulkCreateLocations = async (locations) => {
  try {
    const results = [];
    
    for (const locationData of locations) {
      const result = await createLocation(locationData);
      results.push(result);
    }
    
    return results;
  } catch (error) {
    console.error('Error bulk creating locations:', error);
    throw error;
  }
};

/**
 * Listen to location changes (real-time)
 */
export const subscribeToLocations = (callback, filters = {}) => {
  let q = collection(db, LOCATIONS_COLLECTION);
  
  // Apply filters
  if (filters.zone) {
    q = query(q, where('zone', '==', filters.zone));
  }
  if (filters.status) {
    q = query(q, where('status', '==', filters.status));
  }
  
  // Order by location code
  q = query(q, orderBy('code'));
  
  return onSnapshot(q, (querySnapshot) => {
    const locations = [];
    querySnapshot.forEach((doc) => {
      locations.push({ id: doc.id, ...doc.data() });
    });
    callback(locations);
  });
};
