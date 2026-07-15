import pdf from 'pdf-parse';

/**
 * Extracts text content from a PDF buffer using pdf-parse.
 * 
 * @param {Buffer} buffer File buffer from Multer
 * @returns {Promise<{text: string, numPages: number, info: any}>} Extracted details
 */
export const parsePdf = async (buffer) => {
  try {
    const data = await pdf(buffer);
    return {
      text: data.text || '',
      numPages: data.numpages || 1,
      info: data.info || {}
    };
  } catch (error) {
    console.error('[EduGap PDF Parser] Error parsing PDF buffer:', error);
    throw new Error(`Failed to parse PDF content: ${error.message}`);
  }
};
