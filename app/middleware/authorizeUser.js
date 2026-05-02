const authorizeUser = (roles) => {
  return (req, res, next) => {
    // Check if role was set by authenticateUser
    if (!req.role) {
      return res.status(403).json({ error: "User role missing in request" });
    }
    // Check if allowed
    if (!roles.includes(req.role)) {
      return res.status(403).json({ error: "You are not authorized to access this route." });
    }
    next();
  };
};

module.exports = authorizeUser;

