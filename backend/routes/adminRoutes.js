import express from 'express';
import { getAllUsers, getAllCerts, sendReminder } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/users', protect, admin, getAllUsers);
router.get('/certs', protect, admin, getAllCerts);
router.post('/remind', protect, admin, sendReminder);

export default router;
