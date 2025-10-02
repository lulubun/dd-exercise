// Legacy weather utility - Consider using src/api.js for new development
// This file is kept for backward compatibility

const makeApiUrl = (lat, lon) => `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

const fetchCoords = async (lat, long) => {
    const stuff = await fetch(makeApiUrl(lat, long)).then(r => r.json());
    return ({
        success: true,
        coordinates: { latitude: lat, longitude: long },
        weather: stuff
    });
};

export default fetchCoords;