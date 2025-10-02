// Logging middleware
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
};

// Rate limiting middleware (basic implementation)
const createRateLimiter = (windowMs = 15 * 60 * 1000, max = 100) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    
    if (!requests.has(ip)) {
      requests.set(ip, []);
    }
    
    const userRequests = requests.get(ip);
    
    // Remove old requests outside the window
    while (userRequests.length > 0 && userRequests[0] < now - windowMs) {
      userRequests.shift();
    }
    
    if (userRequests.length >= max) {
      return res.status(429).json({
        error: 'Too many requests',
        message: `Rate limit exceeded. Try again later.`
      });
    }
    
    userRequests.push(now);
    next();
  };
};

// Validation middleware for coordinates
const validateCoordinates = (req, res, next) => {
  const { lat, lon, latitude, longitude } = { ...req.params, ...req.body };
  
  const lat_value = lat || latitude;
  const lon_value = lon || longitude;
  
  if (!lat_value || !lon_value) {
    return res.status(400).json({
      error: 'Missing coordinates',
      message: 'Please provide valid latitude and longitude values'
    });
  }
  
  const parsedLat = parseFloat(lat_value);
  const parsedLon = parseFloat(lon_value);
  
  if (isNaN(parsedLat) || isNaN(parsedLon)) {
    return res.status(400).json({
      error: 'Invalid coordinates',
      message: 'Latitude and longitude must be valid numbers'
    });
  }
  
  if (parsedLat < -90 || parsedLat > 90) {
    return res.status(400).json({
      error: 'Invalid latitude',
      message: 'Latitude must be between -90 and 90 degrees'
    });
  }
  
  if (parsedLon < -180 || parsedLon > 180) {
    return res.status(400).json({
      error: 'Invalid longitude',
      message: 'Longitude must be between -180 and 180 degrees'
    });
  }
  
  // Add validated coordinates to request object
  req.coordinates = {
    latitude: parsedLat,
    longitude: parsedLon
  };
  
  next();
};

module.exports = {
  requestLogger,
  createRateLimiter,
  validateCoordinates
};