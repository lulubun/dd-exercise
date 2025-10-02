const express = require('express');
const router = express.Router();

const makeApiUrl = (lat, lon) => 
  `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

const fetchWeatherData = async (lat, lon) => {
  try {
    const response = await fetch(makeApiUrl(lat, lon));
    if (!response.ok) {
      throw new Error(`Weather API responded with status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(`Failed to fetch weather data: ${error.message}`);
  }
};

// GET /api/weather/:lat/:lon
router.get('/:lat/:lon', async (req, res) => {
  try {
    const { lat, lon } = req.params;
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ 
        error: 'Invalid coordinates. Latitude and longitude must be numbers.' 
      });
    }
    
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ 
        error: 'Invalid latitude. Must be between -90 and 90.' 
      });
    }
    
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ 
        error: 'Invalid longitude. Must be between -180 and 180.' 
      });
    }

    const weatherData = await fetchWeatherData(latitude, longitude);
    
    res.json({
      success: true,
      coordinates: { latitude, longitude },
      weather: weatherData
    });
    
  } catch (error) {
    console.error('Weather API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch weather data',
      message: error.message 
    });
  }
});

// GET /api/weather (documentation endpoint)
router.get('/', (req, res) => {
  res.json({
    message: 'Weather API endpoints',
    endpoints: {
      'GET /api/weather/:lat/:lon': 'Get weather data for specific coordinates',
    },
    example: {
      url: '/api/weather/40.7128/-74.0060',
    }
  });
});

module.exports = router;