import express from 'express';
import { getCerts, createCert, updateCert, deleteCert } from '../controllers/certController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getCerts)
  .post(protect, upload.single('document'), createCert);

router.route('/:id')
  .put(protect, upload.single('document'), updateCert)
  .delete(protect, deleteCert);

export default router;
