const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

/**
 * Verifies the JWT access token sent in the Authorization header
 * (Bearer scheme) and attaches the authenticated user (minus password)
 * to req.user. Protected routes should be chained after this.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select('-password -refreshToken');

  if (!user) {
    res.status(401);
    throw new Error('Not authorized, user no longer exists');
  }

  if (user.isBanned) {
    res.status(403);
    throw new Error('This account has been suspended');
  }

  req.user = user;
  next();
});

module.exports = { protect };
