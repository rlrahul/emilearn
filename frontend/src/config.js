// API Configuration
// This file centralizes all API base URL configuration
// The base URL is determined by the environment variable VITE_API_BASE_URL
// If not set, it defaults to development URL (http://localhost:8000)

const getApiBaseUrl = () => {
  // 1) Use explicit environment variable if provided (preferred)
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  if (apiUrl) return apiUrl;

  // 2) If running in the browser and we're served from a forwarded dev tunnel
  // (example: 029bdr4v-5173.inc1.devtunnels.ms), prefer the backend tunnel
  // by swapping the port token (5173 -> 8000). This avoids mixed-content
  // issues when the frontend is served over HTTPS but the backend default
  // is http://localhost:8000.
  if (typeof window !== 'undefined' && window.location && window.location.host) {
    try {
      const host = window.location.host; // e.g. 029bdr4v-5173.inc1.devtunnels.ms
      if (host.includes('-5173')) {
        const backendHost = host.replace('-5173', '-8000');
        const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
        return `${protocol}//${backendHost}`;
      }
    } catch (err) {
      // ignore and fall back to localhost
      console.warn('Could not derive backend tunnel host from frontend host:', err);
    }
  }

  // 3) If running in production build environment but no env var provided,
  // fail fast so deploys don't silently call localhost.
  const isProduction = import.meta.env.PROD;
  if (isProduction) {
    console.error('⚠️ VITE_API_BASE_URL is not set in production! Please set it via environment variable.');
    throw new Error('VITE_API_BASE_URL must be set in production environment');
  }

  // 4) Development fallback
  return 'http://localhost:8000';
};

export const API_BASE_URL = getApiBaseUrl();

// Export a helper function to build full API URLs
export const buildApiUrl = (endpoint) => {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${API_BASE_URL}/${cleanEndpoint}`;
};

export default {
  API_BASE_URL,
  buildApiUrl,
};

