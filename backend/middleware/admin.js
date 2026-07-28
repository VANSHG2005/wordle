/**
 * Gate for admin-only routes. Must run after `protect` so req.user exists.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403);
  throw new Error('Admin access required');
};

module.exports = { adminOnly };
