import mongoose from 'mongoose';

// In-memory store for running completely offline without MongoDB active
const memoryDb = {
  courses: [],
  quizzes: [],
  analyses: [],
  bridgeNotes: [],
  remedialQuizzes: []
};

/**
 * Checks if MongoDB is currently connected.
 * 
 * @returns {boolean} True if Mongoose connection is ready and active.
 */
export const isDbConnected = () => {
  return mongoose.connection.readyState === 1;
};

/**
 * Helper to fetch all records from a model or fallback to memory store.
 */
export const findMany = async (model, memoryKey) => {
  if (isDbConnected()) {
    try {
      return await model.find().sort({ uploadedAt: -1, createdAt: -1 });
    } catch (err) {
      console.warn(`[EduGap DB Fallback] MongoDB find failed, using memory store for ${memoryKey}:`, err.message);
    }
  }
  return memoryDb[memoryKey];
};

/**
 * Helper to save a document or append it to the memory store.
 */
export const saveDoc = async (docInstance, memoryKey) => {
  if (isDbConnected()) {
    try {
      return await docInstance.save();
    } catch (err) {
      console.warn(`[EduGap DB Fallback] MongoDB save failed, using memory store for ${memoryKey}:`, err.message);
    }
  }
  
  // Format docInstance as raw JSON object for memory store
  const rawObj = docInstance.toObject ? docInstance.toObject() : docInstance;
  if (!rawObj._id) {
    rawObj._id = `mem_${memoryKey}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  }
  
  // Prepend to simulate descending sort
  memoryDb[memoryKey].unshift(rawObj);
  console.log(`[EduGap DB Fallback] Saved document to memory store for ${memoryKey}. Total items: ${memoryDb[memoryKey].length}`);
  return rawObj;
};

/**
 * Helper to find a single document sorting by date.
 */
export const findLatest = async (model, memoryKey) => {
  if (isDbConnected()) {
    try {
      return await model.findOne().sort({ uploadedAt: -1, createdAt: -1 });
    } catch (err) {
      console.warn(`[EduGap DB Fallback] MongoDB findOne failed, using memory store for ${memoryKey}:`, err.message);
    }
  }
  
  const list = memoryDb[memoryKey];
  return list.length > 0 ? list[0] : null;
};

/**
 * Helper to find by ID.
 */
export const findById = async (model, id, memoryKey) => {
  if (isDbConnected() && !id.startsWith('mem_')) {
    try {
      return await model.findById(id);
    } catch (err) {
      console.warn(`[EduGap DB Fallback] MongoDB findById failed, using memory store for ${memoryKey}:`, err.message);
    }
  }
  
  return memoryDb[memoryKey].find(item => item._id.toString() === id.toString()) || null;
};

/**
 * Helper to count documents.
 */
export const countDocs = async (model, memoryKey) => {
  if (isDbConnected()) {
    try {
      return await model.countDocuments();
    } catch (err) {
      console.warn(`[EduGap DB Fallback] MongoDB count failed, using memory store for ${memoryKey}:`, err.message);
    }
  }
  return memoryDb[memoryKey].length;
};
