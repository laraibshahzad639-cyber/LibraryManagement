import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { db } from '../prisma/db.ts';
import { githubLogin } from '../auth/auth.service.js';
const GITHUB_ENABLED = process.env.GITHUB_ENABLED == 'true';

if (GITHUB_ENABLED) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: process.env.GITHUB_CALLBACK_URL,
        scope: ['user:email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) {
            return done(new Error('No email found from GitHub account'), null);
          }

          const user = await githubLogin({
            githubId: profile.id,
            email,
            name:
              profile.displayName || profile.username || email.split('@')[0],
          });

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

export default passport;
