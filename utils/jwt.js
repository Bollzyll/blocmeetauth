// backend/utils/jwt.js
const jwt = require('jsonwebtoken');

// Token expiration: 3 days in seconds
const maxAge = 3 * 24 * 60 * 60;

// Use a hardcoded secret (make it long and random)
const JWT_SECRET = 'my_super_secret_key_12345';

const createToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: maxAge,
  });
};

module.exports = { createToken, maxAge };
