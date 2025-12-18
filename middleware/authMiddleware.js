const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Get token from cookie OR header
const getToken = (req) => {
  if (req.cookies?.jwt) return req.cookies.jwt;

  if (req.headers.authorization?.startsWith('Bearer')) {
    return req.headers.authorization.split(' ')[1];
  }

  return null;
};

// Protect routes
const requireAuth = async (req, res, next) => {
  try {
    const token = getToken(req);
    if (!token) throw Error('No token');

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'blocmeetsecret'
    );

    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) throw Error('User not found');

    next();
  } catch (err) {
    // API request
    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Page request
    res.redirect('/auth/login');
  }
};

// Check current user (for templates / frontend)
const checkUser = async (req, res, next) => {
  try {
    const token = getToken(req);
    if (!token) {
      res.locals.user = null;
      return next();
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'blocmeetsecret'
    );

    const user = await User.findById(decoded.id).select('-password');
    res.locals.user = user || null;
    next();
  } catch (err) {
    res.locals.user = null;
    next();
  }
};

module.exports = { requireAuth, checkUser };
