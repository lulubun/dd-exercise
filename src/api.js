// API utility for connecting React frontend to Express backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiClient {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };
        const response = await fetch(url, config);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const responseData = await response.json();
        if (responseData.error) {
            throw new Error(responseData.error);
        }
        return responseData;

    }

    // Weather API methods
    async getWeather(lat, lon) {
        return this.request(`/weather/${lat}/${lon}`);
    }

    async getWeatherByCoords(coordinates) {
        return this.request('/weather', {
            method: 'POST',
            body: JSON.stringify(coordinates),
        });
    }

    // Health check
    async checkHealth() {
        return this.request('/health');
    }
}

// Create a singleton instance
const apiClient = new ApiClient();

// Export individual functions for easier use
export const getWeather = (lat, lon) => apiClient.getWeather(lat, lon);
export const getWeatherByCoords = (coords) => apiClient.getWeatherByCoords(coords);
export const checkServerHealth = () => apiClient.checkHealth();

// Also export the class and instance for advanced usage
export { ApiClient };
export default apiClient;