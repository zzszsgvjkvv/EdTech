import { Router } from 'express';
import { authenticate,requireRole } from '../middlewares/auth.middleware';
import { enforceAiChatLimits } from '../middlewares/aiRateLimit.middleware';
import {
  generateCategoryVocabulary,
  saveVocabulary,
  getSavedVocabulary
} from '../controllers/vocabulary.controller';
import { generateStickFigureImage } from '../controllers/aiVocab.controller';
import { upload } from '../config/cloudinary.config';
import { getTutors, getTutorById } from '../controllers/tutor.controller';
import { 
  updateCategory,deleteCategory,
  getCategories, 
  getConversations, 
  createConversation, 
  deleteConversation,
  getMessages ,createCategory
} from '../controllers/ai.controller';
import {
  browseTutors,
  getTutorAvailability,
  bookAppointment,
  getStudentAppointments,
  getStudentAppointmentChat,
} from '../controllers/student-tutoring.controller';
import { sendAiMessage } from '../controllers/ai.controller';
import aiRoutes from '../features/ai/ai.routes'; // adjust relative path to your project

const router = Router();

// Optional Auth Middleware: Attaches req.user if JWT is valid, but allows execution if missing
const optionalAuth = (req: any, res: any, next: any) => {
  if (req.headers.authorization) {
    return authenticate(req, res, next);
  }
  next();
};









// Apply student authentication and role check to all AI routes
router.use(authenticate, requireRole(['student']));
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);
router.patch('/categories', updateCategory);
router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.delete('/conversations/:id', deleteConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/ai-chat', optionalAuth, enforceAiChatLimits, (req, res) => {
  res.status(200).json({
    reply: "¡Hola! I am your AI tutor. What would you like to practice today?",
    isGuest: !req.user
  });
});
router.use('/ai', aiRoutes);
router.post('/vocabulary/generate-ai', generateStickFigureImage);
router.post('/vocabulary/generate', generateCategoryVocabulary);
router.post('/conversations/:id/messages', sendAiMessage);


router.get('/vocabulary', authenticate, getSavedVocabulary);
router.post(
  '/vocabulary/save',
  authenticate,
  upload.single('image'), 
  saveVocabulary
);







router.get('/tutoring/tutors', browseTutors);
router.get('/tutoring/tutors/:tutorId/availability', getTutorAvailability);
router.post('/tutoring/appointments', bookAppointment);
router.get('/tutoring/appointments', getStudentAppointments);
router.get('/tutoring/appointments/:id/chat', getStudentAppointmentChat);
router.get('/tutors', authenticate, getTutors);
router.get('/tutors/:id', authenticate, getTutorById);
export default router;