import { Course } from '../models/schemas.js';
import { parsePdf } from '../utils/pdfParser.js';
import { chunkText } from '../utils/textChunker.js';
import { indexCourseMaterial } from '../services/aiService.js';
import { getSettings } from '../config/settings.js';
import * as mockService from '../services/mockService.js';
import { saveDoc, findMany } from '../utils/dbFallback.js';

export const uploadCourse = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    
    if (isDemo) {
      const mockDbCourse = new Course({
        title: req.file ? req.file.originalname.replace('.pdf', '') : mockService.mockCourse.title,
        fileName: req.file ? req.file.originalname : mockService.mockCourse.fileName,
        fileSize: req.file ? req.file.size : mockService.mockCourse.fileSize,
        chunksCount: mockService.mockCourse.chunksCount,
        textLength: mockService.mockCourse.textLength,
        uploadedAt: new Date()
      });
      
      const savedCourse = await saveDoc(mockDbCourse, 'courses');
      return res.status(201).json({
        message: 'Course material uploaded successfully (DEMO MODE)',
        course: savedCourse
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded.' });
    }

    console.log(`[EduGap Course Controller] Parsing PDF file: ${req.file.originalname}`);
    const parsed = await parsePdf(req.file.buffer);
    
    console.log(`[EduGap Course Controller] Chunking text content...`);
    const chunks = chunkText(parsed.text);
    
    // Save metadata using fallback helper
    const course = new Course({
      title: req.file.originalname.replace('.pdf', ''),
      fileName: req.file.originalname,
      fileSize: req.file.size,
      chunksCount: chunks.length,
      textLength: parsed.text.length
    });
    
    const savedCourse = await saveDoc(course, 'courses');

    // Index to Pinecone Vector Database
    console.log(`[EduGap Course Controller] Indexing to Vector DB...`);
    await indexCourseMaterial(savedCourse._id, chunks);

    res.status(201).json({
      message: 'Course material uploaded, text extracted, and indexed to Pinecone successfully.',
      course: savedCourse
    });
  } catch (err) {
    next(err);
  }
};

export const getCourses = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const courses = await findMany(Course, 'courses');
    
    if (courses.length === 0 && isDemo) {
      return res.status(200).json([mockService.mockCourse]);
    }
    
    res.status(200).json(courses);
  } catch (err) {
    next(err);
  }
};
