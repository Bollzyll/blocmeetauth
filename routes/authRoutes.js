const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../Controllers/authController');

//  Auth Routes 
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }) 
);

// Signup
router.get('/signup', authController.signup_get);
router.post('/signup', authController.signup_post);

// Login
router.get('/login', authController.login_get);
router.post('/login', authController.login_post);

// Logout
router.get('/logout', authController.logout_get);

// Google OAuth
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false }),
  authController.google_auth_success
);

// Apple OAuth
router.post(
  '/apple/callback',
  passport.authenticate('apple', { session: false }),
  authController.apple_auth_success
);

module.exports = router;
