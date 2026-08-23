const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token signed with user's ID
 * @param {string} id - User ID
 * @returns {string} Token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'gpcu_jwt_secret_key_development_only', {
    expiresIn: '30d'
  });
};

module.exports = generateToken;
