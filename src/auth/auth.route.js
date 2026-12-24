import express from 'express';
import passport from '../config/passport.js';
import {
  getMyUsersController,
  googleCallbackController,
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
  message: { error: 'Too many requests, try again later' },
});

route.post('/', registerUserController);
route.post('/login', loginRateLimiter, loginUserController);

// Trigger Google OAuth
route.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

// Google OAuth Callback -> matches /api/auth/google/callback
route.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed`,
  }),
  googleCallbackController
);

route.post('/logout', logoutUserController);
route.get('/me', authenticationMiddleware, getMyUsersController);

export { route };
