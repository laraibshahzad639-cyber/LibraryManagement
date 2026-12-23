import express from 'express';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import {
  addBorrowBooksController,
  borrowHistoryController,
  getBorrowBooksController,
  getMyBorowBooksController,
  getOverdueBorrowRecordsController,
  returnBorrowBooksController,
} from './borrow.controller.js';
import { isAdmin } from '../middleware/role.middleware.js';
import { rateLimit } from 'express-rate-limit';
const borrowRoute = express.Router();
const returnBookLimit = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 3,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'To many requests try again' },
});
borrowRoute.post(
  '/:bookId',
  authenticationMiddleware,
  addBorrowBooksController
);
borrowRoute.get('/my', authenticationMiddleware, getMyBorowBooksController);
borrowRoute.get('/history', authenticationMiddleware, borrowHistoryController);
borrowRoute.get(
  '/overdue',
  authenticationMiddleware,

  getOverdueBorrowRecordsController
);

borrowRoute.get(
  '/',
  authenticationMiddleware,
  isAdmin,
  getBorrowBooksController
);
borrowRoute.patch(
  '/:id/return',
  returnBookLimit,
  authenticationMiddleware,
  returnBorrowBooksController
);

export { borrowRoute };
