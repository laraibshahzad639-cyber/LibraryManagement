import express from 'express';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import { 
  addReviewsController, 
  deleteReviewController, 
  getAllReviewsController, 
  getDuplicateBookReviewController, 
  getMyReviewsBooksController, 
  getMyReviewsController, 
  updateReviewController 
} from './review.controller.js';

const reviewRoute = express.Router();

reviewRoute.get('/', getAllReviewsController);
reviewRoute.get('/me', authenticationMiddleware, getMyReviewsController);
reviewRoute.get('/books/reviews/me', authenticationMiddleware, getMyReviewsBooksController);


reviewRoute.post('/:bookId/reviews', authenticationMiddleware, addReviewsController);
reviewRoute.get('/:id', authenticationMiddleware, getDuplicateBookReviewController);
reviewRoute.patch('/:id', authenticationMiddleware, updateReviewController);
reviewRoute.delete('/:id', authenticationMiddleware, deleteReviewController);

export { reviewRoute };
