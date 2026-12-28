import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
const GOOGLE_ENABLED = process.env.GOOGLE_ENABLED === 'true';

if (GOOGLE_ENABLED) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.trim().toLowerCase();

          if (!email) {
            return done(null, false, {
              message: 'Google account has no email',
            });
          }

          const user = {
            googleId: profile.id,
            email,
            name: profile.displayName || email.split('@')[0],
            avatar: profile.photos?.[0]?.value,
          };

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

 
export { GOOGLE_ENABLED };
export default passport;
