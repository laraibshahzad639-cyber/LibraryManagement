import express from 'express';
import passport, { GOOGLE_ENABLED } from '../config/passport.js';
import { errorMessage } from '../utils/errorMessage.js';
import {
  getMyUsersController,
  googleCallBackController,
  loginUserController,
  gitHubCallBackController,
  logoutUserController,
  registerUserController,
} from '../auth/auth.controller.js';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import { rateLimit } from 'express-rate-limit';

export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const route = express.Router();
// 1. Redirect user to GitHub for authentication
route.get('/github', passport.authenticate('github', { session: false }));



// GitHub OAuth Callback
route.get(
  '/github/callback',
  passport.authenticate('github', {
    session: false,
    failureRedirect: `${FRONTEND_URL}/login?error=oauth_failed`,
  }),
  gitHubCallBackController
);

const loginRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests, try again later' },
});

route.post('/', registerUserController);
route.post('/login', loginRateLimiter, loginUserController);


route.get('/google/status', (_req, res) => {
  return res.status(200).json({
    status: true,
    statuscode: 200,
    data: { enabled: GOOGLE_ENABLED },
  });
});

const requireGoogleEnabled = (_req, res, next) => {
  if (!GOOGLE_ENABLED) {
    return errorMessage(
      res,
      503,
      'Google sign-in is not configured on the server. Set GOOGLE_ENABLED=true along with GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
    );
  }
  return next();
};

// Trigger Google OAuth
route.get(
  '/google',
  requireGoogleEnabled,
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

// Google OAuth Callback -> matches /api/auth/google/callback
route.get(
  '/google/callback',
  requireGoogleEnabled,
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${FRONTEND_URL}/login?error=oauth_failed`,
  }),
  googleCallBackController
);

route.post('/logout', logoutUserController);
route.get('/me', authenticationMiddleware, getMyUsersController);

export { route };
