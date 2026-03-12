export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.code === 'Neo.ClientError.Schema.ConstraintValidationFailed') {
    return res.status(400).json({ error: 'Duplicate entry' });
  }
  
  if (err.code === 'SERVICE_UNAVAILABLE') {
    return res.status(503).json({ error: 'Database unavailable' });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { details: err.message })
  });
};