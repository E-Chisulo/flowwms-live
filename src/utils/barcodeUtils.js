import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

/**
 * Generate Code128 barcode as data URL
 */
export const generateBarcode = (data, options = {}) => {
  try {
    // Check if we're in a browser environment
    if (typeof document === 'undefined') {
      console.warn('Barcode generation requires browser environment');
      return null;
    }
    
    const canvas = document.createElement('canvas');
    
    const defaultOptions = {
      format: 'CODE128',
      width: 2,
      height: 100,
      displayValue: true,
      fontSize: 14,
      textMargin: 2,
      ...options
    };
    
    JsBarcode(canvas, data, defaultOptions);
    return canvas.toDataURL();
  } catch (error) {
    console.error('Error generating barcode:', error);
    return null;
  }
};

/**
 * Generate QR code as data URL
 */
export const generateQRCode = async (data, options = {}) => {
  try {
    const defaultOptions = {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      ...options
    };
    
    return await QRCode.toDataURL(data, defaultOptions);
  } catch (error) {
    console.error('Error generating QR code:', error);
    return null;
  }
};

/**
 * Generate location barcode with metadata
 */
export const generateLocationBarcode = (locationCode) => {
  return generateBarcode(locationCode);
};

/**
 * Generate location QR code with metadata
 */
export const generateLocationQRCode = async (locationCode, metadata = {}) => {
  const qrData = {
    type: 'location',
    code: locationCode,
    timestamp: new Date().toISOString(),
    ...metadata
  };
  
  return await generateQRCode(JSON.stringify(qrData));
};
