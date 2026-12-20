import express from 'express';
const router = express.Router();
import { protect, authorize } from '../middleware/authMiddleware.js';

import { upload } from '../middleware/uploadMiddleware.js';

import {
  createCourse,
  editCourse,
  publishCourse,
  addLesson,
  addResource,
  addAssessment,
  getMyCourses,
  deleteCourse,
  deleteLesson,
  deleteResource,
  deleteAssessment,
} from '../controllers/courseController.js';

router.post('/', protect, authorize('instructor'), createCourse);

router.put('/:id', protect, authorize('instructor'), editCourse);

router.patch('/:id/publish', protect, authorize('instructor'), publishCourse);

router.post(
  '/:id/lessons',
  protect,
  authorize('instructor'),
  upload.single('video'),
  addLesson
);

router.post(
  '/:id/resources',
  protect,
  authorize('instructor'),
  upload.single('file'),
  addResource
);

router.post(
  '/:id/assessments',
  protect,
  authorize('instructor'),
  upload.single('file'),
  addAssessment
);

router.get('/my-courses', protect, authorize('instructor'), getMyCourses);

// Delete an entire course
router.delete('/:id', protect, authorize('instructor'), deleteCourse);

// Delete a particular lesson
router.delete(
  '/:id/lessons/:lessonId',
  protect,
  authorize('instructor'),
  deleteLesson
);

router.delete('/:id/resources/:itemId', protect, authorize('instructor'), deleteResource);
router.delete('/:id/assessments/:itemId', protect, authorize('instructor'), deleteAssessment);

export default router;