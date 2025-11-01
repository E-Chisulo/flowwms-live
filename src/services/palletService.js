import { 
  collection, 
  doc, 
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
import { generatePalletId, calculateTotalProducts, suggestLocation } from '../utils/warehouseUtils';

const PALLETS_COLLECTION = 'pallets';
const PRODUCTS_COLLECTION = 'products';
const LOCATIONS_COLLECTION = 'locations';

/**
 * Create a new pallet with products
 */
export const createPallet = async (palletData) => {
  try {
    const palletId = generatePalletId();
    const totalProducts = calculateTotalProducts(
      palletData.containerType,
      palletData.containerCount,
      palletData.productsPerContainer || 1
    );

    const newPallet = {
      id: palletId,
      barcode: palletData.barcode || palletId,
      containerType: palletData.containerType, // 'boxes', 'bins', 'direct'
      containerCount: palletData.containerCount,
      productsPerContainer: palletData.productsPerContainer || 1,
      totalProducts,
      productType: palletData.productType,
      productName: palletData.productName,
      locationCode: palletData.locationCode || null,
      status: 'received', // 'received', 'stored', 'picked'
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = doc(db, PALLETS_COLLECTION, palletId);
    await setDoc(docRef, newPallet);

    // Create individual product records
    await createProductRecords(palletId, newPallet);

    return newPallet;
  } catch (error) {
    console.error('Error creating pallet:', error);
    throw error;
  }
};

/**
 * Create individual product records for tracking
 */
const createProductRecords = async (palletId, palletData) => {
  try {
    const products = [];
    const batchSize = 50; // Process in smaller batches
    
    for (let i = 1; i <= palletData.totalProducts; i++) {
      const productId = `${palletId}-P${i.toString().padStart(4, '0')}`;
      
      const product = {
        id: productId,
        palletId,
        productName: palletData.productName,
        productType: palletData.productType,
        containerIndex: Math.ceil(i / (palletData.productsPerContainer || 1)),
        productIndex: ((i - 1) % (palletData.productsPerContainer || 1)) + 1,
        locationCode: palletData.locationCode,
        status: 'in_stock',
        createdAt: new Date()
      };

      products.push(product);

      // Process in batches to avoid overwhelming Firebase
      if (products.length >= batchSize || i === palletData.totalProducts) {
        const batch = products.splice(0, batchSize);
        await Promise.all(batch.map(product => {
          const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
          return setDoc(docRef, product);
        }));
      }
    }

    return products;
  } catch (error) {
    console.error('Error creating product records:', error);
    throw error;
  }
};

/**
 * Get location suggestion for pallet
 */
export const getLocationSuggestion = async (productType) => {
  try {
    // Get existing locations to check availability
    const locationsQuery = query(collection(db, LOCATIONS_COLLECTION));
    const locationsSnapshot = await getDocs(locationsQuery);
    const existingLocations = locationsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return suggestLocation(productType, existingLocations);
  } catch (error) {
    console.error('Error getting location suggestion:', error);
    throw error;
  }
};

/**
 * Assign pallet to location
 */
export const assignPalletToLocation = async (palletId, locationData) => {
  try {
    const { zone, aisle, shelf, bin, code } = locationData;

    // Create location record
    const location = {
      id: code,
      code,
      zone,
      aisle,
      shelf,
      bin,
      palletId,
      status: 'occupied',
      maxShelfLevels: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save location
    const locationRef = doc(db, LOCATIONS_COLLECTION, code);
    await setDoc(locationRef, location);

    // Update pallet with location
    const palletRef = doc(db, PALLETS_COLLECTION, palletId);
    await updateDoc(palletRef, {
      locationCode: code,
      status: 'stored',
      updatedAt: new Date()
    });

    // Update all products with location
    const productsQuery = query(
      collection(db, PRODUCTS_COLLECTION),
      where('palletId', '==', palletId)
    );
    const productsSnapshot = await getDocs(productsQuery);
    
    const updatePromises = productsSnapshot.docs.map(productDoc => {
      const productRef = doc(db, PRODUCTS_COLLECTION, productDoc.id);
      return updateDoc(productRef, { locationCode: code });
    });

    await Promise.all(updatePromises);

    return { location, palletId };
  } catch (error) {
    console.error('Error assigning pallet to location:', error);
    throw error;
  }
};

/**
 * Get pallet by ID or barcode
 */
export const getPallet = async (identifier) => {
  try {
    // Try by ID first
    let docRef = doc(db, PALLETS_COLLECTION, identifier);
    let docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    // Try by barcode
    const barcodeQuery = query(
      collection(db, PALLETS_COLLECTION),
      where('barcode', '==', identifier)
    );
    const querySnapshot = await getDocs(barcodeQuery);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }

    return null;
  } catch (error) {
    console.error('Error getting pallet:', error);
    throw error;
  }
};

/**
 * Get all pallets
 */
export const getPallets = async (filters = {}) => {
  try {
    let q = collection(db, PALLETS_COLLECTION);
    
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    if (filters.productType) {
      q = query(q, where('productType', '==', filters.productType));
    }
    
    q = query(q, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting pallets:', error);
    throw error;
  }
};

/**
 * Get products by pallet
 */
export const getProductsByPallet = async (palletId) => {
  try {
    const productsQuery = query(
      collection(db, PRODUCTS_COLLECTION),
      where('palletId', '==', palletId),
      orderBy('productIndex')
    );
    
    const querySnapshot = await getDocs(productsQuery);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting products:', error);
    throw error;
  }
};
