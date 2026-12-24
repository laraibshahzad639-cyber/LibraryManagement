import express from 'express';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import { isAdmin } from '../middleware/role.middleware.js';
import {
  AddBooksController,
  getAllBooksController,
  getBookByIdController,
  updateBooksController,
} from './book.controller.js';
import { rateLimit } from 'express-rate-limit';
const addBooksLimit = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 5,
  legacyHeaders: false,
  standardHeaders: 'draft-8',
  message: { error: 'To many requests try again' },
});

const router1 = express.Router();
router1.post(
  '/',
  addBooksLimit,
  authenticationMiddleware,
  isAdmin,
  AddBooksController
);
router1.get('/', authenticationMiddleware, getAllBooksController);
router1.patch(
  '/:id',
  authenticationMiddleware,
  isAdmin,
  updateBooksController
);
router1.get('/:id', authenticationMiddleware, getBookByIdController);
export { router1 };
