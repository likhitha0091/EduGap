import multer from 'multer';

// Configure memory storage to read files directly into buffers
const storage = multer.memoryStorage();

// File size limits (10MB for PDFs, 5MB for CSVs)
export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});
