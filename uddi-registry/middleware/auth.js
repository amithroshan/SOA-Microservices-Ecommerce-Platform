// Simple authentication middleware for UDDI Registry
// In production, use proper JWT tokens and validation

const auth = (req, res, next) => {
  // For development, we'll skip authentication
  // In production, implement proper token validation
  
  const authHeader = req.headers.authorization;
  
  if (!authHeader && process.env.NODE_ENV === 'production') {
    return res.status(401).json({
      success: false,
      message: 'Authorization header required'
    });
  }

  // For now, just log the request
  console.log(`📝 UDDI Request: ${req.method} ${req.path}`);
  next();
};

module.exports = auth;