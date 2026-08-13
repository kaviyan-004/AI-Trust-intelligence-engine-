import jsQR from 'jsqr';
import { analyzeURL } from './urlAnalyzer';
import { analyzeText } from './textAnalyzer';

/**
 * QR Code Decoding & Analysis Pipeline
 * Extracts destination string from image canvas and forwards to down-stream engine.
 */

export async function decodeAndAnalyzeQR(imageFileOrCanvas) {
  return new Promise((resolve) => {
    // Check if input is a File object or image element/canvas
    if (imageFileOrCanvas instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, img.width, img.height);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);

          if (code && code.data) {
            resolve(processDecodedQRData(code.data));
          } else {
            // Decoding fallback for demo image uploads if standard QR pattern wasn't cleanly read
            resolve({
              success: false,
              rawInput: imageFileOrCanvas.name,
              type: 'QR Code',
              error: 'Could not decode QR matrix. Please upload a clear QR code image or use a preset demo QR.',
              isFallbackAvailable: true
            });
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(imageFileOrCanvas);
    } else {
      resolve({
        success: false,
        error: 'Invalid file input'
      });
    }
  });
}

/**
 * Processes decoded string payload from QR
 */
export function processDecodedQRData(decodedData) {
  const cleanData = decodedData.trim();
  const isUrl = cleanData.startsWith('http://') || cleanData.startsWith('https://') || cleanData.includes('.');

  let analysisResult;
  if (isUrl) {
    analysisResult = analyzeURL(cleanData);
  } else {
    analysisResult = analyzeText(cleanData);
  }

  return {
    success: true,
    decodedData: cleanData,
    isUrl,
    analysis: analysisResult
  };
}

/**
 * Demo QR Preset Generator for live presentation
 */
export function getDemoQRData(presetType) {
  if (presetType === 'suspicious') {
    const decoded = 'http://secure-login-example.xyz/verify';
    const analysis = analyzeURL(decoded);
    return {
      success: true,
      decodedData: decoded,
      isUrl: true,
      analysis,
      demoName: 'Suspicious QR Code (Phishing Lure)'
    };
  } else {
    const decoded = 'https://www.microsoft.com';
    const analysis = analyzeURL(decoded);
    return {
      success: true,
      decodedData: decoded,
      isUrl: true,
      analysis,
      demoName: 'Safe Corporate QR Code'
    };
  }
}
