const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const AppleStrategy = require('passport-apple');
const User = require('../models/user'); // Make sure this points to your MongoDB User model

// Example user serialization
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ email: profile.emails[0].value });

        if (!user) {
          // ✅ CREATE GOOGLE USER
          user = await User.create({
            fullname: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            provider: 'google',
          });
        } else {
          // ✅ FIX EXISTING USER
          if (!user.googleId) {
            user.googleId = profile.id;
          }

          // 🔥 THIS IS THE MISSING LINE
          user.provider = 'google';

          await user.save();
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);


// Apple Strategy (you can keep as-is)
passport.use(
  new AppleStrategy(
    {
      clientID: 'YOUR_APPLE_CLIENT_ID',
      teamID: 'YOUR_APPLE_TEAM_ID',
      keyID: 'YOUR_APPLE_KEY_ID',
      privateKey: `-----BEGIN PRIVATE KEY-----
YOUR_PRIVATE_KEY_CONTENT
-----END PRIVATE KEY-----`,
      callbackURL: '/auth/apple/callback',
    },
    (accessToken, refreshToken, idToken, profile, done) => {
      // Find or create user in DB (same pattern as Google)
      return done(null, profile);
    }
  )
);

module.exports = passport;
