import express from 'express';
import { uploadCourse, getCourses } from '../controllers/courseController.js';
import { upload } from '../middleware/multer.js';

const router = express.Router();

router.post('/upload', upload.single('file'), uploadCourse);
router.get('/', getCourses);

export default router;
