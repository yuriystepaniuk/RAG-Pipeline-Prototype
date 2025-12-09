/**
 * API Routes
 */
import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

import { ensureUploadDirectory } from '../services/document/documentService.js';
import { getSupportedExtensions } from '../services/parsers/index.js';
import { uploadDocument } from '../controllers/uploadController.js';
import { handleQuery, handleSearch } from '../controllers/queryController.js';
import { getDocuments, getDocument, deleteDocument } from '../controllers/documentController.js';
import { getStats, healthCheck } from '../controllers/statsController.js';

const router = express.Router();

// Multer configuration
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = await ensureUploadDirectory();
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}_${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = getSupportedExtensions();
    
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${ext}`));
    }
  },
});

// Document routes
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/documents', getDocuments);
router.get('/documents/:id', getDocument);
router.delete('/documents/:id', deleteDocument);

// Query routes
router.post('/query', handleQuery);
router.post('/search', handleSearch);

// System routes
router.get('/stats', getStats);
router.get('/health', healthCheck);

export default router;
