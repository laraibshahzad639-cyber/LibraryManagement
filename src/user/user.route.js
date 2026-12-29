import express from 'express';
import {
  deleteUsersController,
  getUsersByIdController,
  getUsersController,
  uploadImageController,
  UsersSatusController,
} from './user.controller.js';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import { isAdmin } from '../middleware/role.middleware.js';
import { rateLimit } from 'express-rate-limit';
import { upload } from '../middleware/uploads.js';

const deleteRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 3,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'To  many request try again ' },
});
const updateUserStatusLimit = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'To many request try again ' },
});

const router = express.Router();

router.get('/', authenticationMiddleware, isAdmin, getUsersController);
router.get('/:id', authenticationMiddleware, isAdmin, getUsersByIdController);
router.delete(
  '/:id',
  authenticationMiddleware,
  isAdmin,
  deleteRateLimiter,
  deleteUsersController
);

router.patch(
  '/:id/status',
  authenticationMiddleware,
  isAdmin,
  updateUserStatusLimit,
  UsersSatusController
);
router.patch(
  '/upload-image',
  authenticationMiddleware,
  upload,
  uploadImageController
);

export { router };
