const jwt = require('jsonwebtoken');

const maxAge = 3 * 24 * 60 * 60;

const JWT_SECRET = 'my_super_secret_key_12345';

const createToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: maxAge,
  });
};

module.exports = { createToken, maxAge };
