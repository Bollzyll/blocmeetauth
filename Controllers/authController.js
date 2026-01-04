// backend/Controllers/authController.js

const User = require('../models/user');
const { createToken, maxAge } = require('../utils/jwt');

// ===============================
// --- SIGNUP GET ---
module.exports.signup_get = (req, res) => {
  res.json({ message: 'Signup endpoint (POST to /auth/signup)' });
};

// --- SIGNUP POST ---
module.exports.signup_post = async (req, res) => {
  try {
    const { fullname, email, password, confirmPassword } = req.body;

    // Create new local user
    const user = await User.create({
      fullname,
      email,
      password,
      confirmPassword,
      provider: 'local'
    });

    // Create JWT token
    const token = createToken(user._id);

    // Set cookie
    res.cookie('jwt', token, {
      httpOnly: true,
      maxAge: maxAge * 1000,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    // Respond with JSON
    res.status(201).json({ message: 'Signup successful', user: user._id });
  } catch (err) {
    console.error(err);

    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: errors });
    }

    // Handle duplicate email
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    res.status(400).json({ error: err.message || 'Signup failed' });
  }
};

// ===============================
// --- LOGIN GET ---
module.exports.login_get = (req, res) => {
  res.json({ message: 'Login endpoint (POST to /auth/login)' });
};

// --- LOGIN POST ---
module.exports.login_post = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Login using static method in User model
    const user = await User.login(email, password);

    // Create JWT
    const token = createToken(user._id);

    res.cookie('jwt', token, {
      httpOnly: true,
      maxAge: maxAge * 1000,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.status(200).json({ message: 'Login successful', user: user._id });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'Login failed' });
  }
};

// ===============================
// --- LOGOUT GET ---
module.exports.logout_get = (req, res) => {
  res.cookie('jwt', '', { maxAge: 1 });
  res.json({ message: 'Logged out successfully' });
};
  
// ===============================
// --- GOOGLE AUTH SUCCESS ---
module.exports.google_auth_success = async (req, res) => {
  try {
    const user = req.user;

    const token = createToken(user._id);

    res.cookie('jwt', token, {
      httpOnly: true,
      maxAge: maxAge * 1000,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.status(200).json({ message: 'Google login successful', user: user._id });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Google authentication failed' });
  }
};

// ===============================
// --- APPLE AUTH SUCCESS ---
module.exports.apple_auth_success = async (req, res) => {
  try {
    const user = req.user;

    const token = createToken(user._id);

    res.cookie('jwt', token, {
      httpOnly: true,
      maxAge: maxAge * 1000,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.status(200).json({ message: 'Apple login successful', user: user._id });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Apple authentication failed' });
  }
};
