
/**
 * LSB (Least Significant Bit) Steganography Implementation
 */

// Simple string to binary conversion
const stringToBinary = (str: string): string => {
  return str.split('').map(char => {
    return char.charCodeAt(0).toString(2).padStart(8, '0');
  }).join('');
};

// Binary to string conversion
const binaryToString = (binary: string): string => {
  const bytes = [];
  for (let i = 0; i < binary.length; i += 8) {
    bytes.push(String.fromCharCode(parseInt(binary.substr(i, 8), 2)));
  }
  return bytes.join('');
};

// Delimiter used to signal the end of a message
const DELIMITER = '00000000'; // Null character delimiter

export const encodeMessage = (imageData: ImageData, message: string): ImageData => {
  const data = imageData.data;
  const binaryMessage = stringToBinary(message) + DELIMITER;
  
  if (binaryMessage.length > data.length / 4 * 3) {
    throw new Error("Message too long for this image.");
  }

  for (let i = 0; i < binaryMessage.length; i++) {
    // We modify RGB channels (skipping Alpha)
    // Map i to pixel and channel
    const pixelIndex = Math.floor(i / 3);
    const channelIndex = i % 3;
    const arrayIndex = pixelIndex * 4 + channelIndex;
    
    // Replace the LSB
    const bit = parseInt(binaryMessage[i]);
    if (bit === 1) {
      data[arrayIndex] |= 1;
    } else {
      data[arrayIndex] &= ~1;
    }
  }

  return imageData;
};

export const decodeMessage = (imageData: ImageData): string => {
  const data = imageData.data;
  let binaryMessage = '';
  
  // Max possible bits is number of pixels * 3 channels
  for (let i = 0; i < data.length; i++) {
    // Skip Alpha channel (every 4th byte)
    if ((i + 1) % 4 === 0) continue;
    
    binaryMessage += (data[i] & 1).toString();
    
    // Check for delimiter every 8 bits
    if (binaryMessage.length % 8 === 0 && binaryMessage.endsWith(DELIMITER)) {
      break;
    }
  }

  // Remove delimiter and convert to string
  const cleanBinary = binaryMessage.slice(0, -DELIMITER.length);
  return binaryToString(cleanBinary);
};
