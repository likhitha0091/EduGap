/**
 * Chunks a long string of text into smaller segments with overlaps,
 * aligning boundaries with word endings where possible.
 * 
 * @param {string} text The full text content
 * @param {number} chunkSize Maximum characters in a chunk
 * @param {number} chunkOverlap Number of overlapping characters between adjacent chunks
 * @returns {string[]} Array of text chunks
 */
export const chunkText = (text, chunkSize = 800, chunkOverlap = 150) => {
  if (!text) return [];
  
  // Normalize whitespace
  const cleanedText = text.replace(/\s+/g, ' ').trim();
  const chunks = [];
  let startIndex = 0;

  while (startIndex < cleanedText.length) {
    let endIndex = startIndex + chunkSize;
    
    if (endIndex >= cleanedText.length) {
      endIndex = cleanedText.length;
    } else {
      // Find a clean word boundary (space) near the end index to avoid splitting words
      const lastSpace = cleanedText.lastIndexOf(' ', endIndex);
      if (lastSpace > startIndex + (chunkSize / 2)) {
        endIndex = lastSpace;
      }
    }

    const chunk = cleanedText.slice(startIndex, endIndex).trim();
    if (chunk.length > 20) {
      chunks.push(chunk);
    }

    startIndex = endIndex - chunkOverlap;
    
    // Safety check to prevent infinite loops
    if (startIndex >= endIndex) {
      startIndex = endIndex + 1;
    }
  }

  return chunks;
};
