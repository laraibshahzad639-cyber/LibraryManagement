import express from 'express';
import {
  getMyUsersController,
  loginUserController,
  logoutUserController,
  registerUserController,
} from '../auth/auth.controller.js';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import { rateLimit } from 'express-rate-limit';
const route = express.Router();
const loginRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'To many requests try again' },
});
route.post('/', registerUserController);
route.post('/login', loginRateLimiter, loginUserController);
route.post('/logout', logoutUserController);
route.get('/me', authenticationMiddleware, getMyUsersController);
export { route };
