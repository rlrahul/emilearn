# API Configuration Guide

This project uses a centralized API configuration system that allows easy switching between development and production environments.

## Configuration File

The API base URL is configured in `src/config.js`. This file:
- Exports `API_BASE_URL` - The base URL for all API calls
- Exports `buildApiUrl()` - A helper function to build full API URLs from endpoints

## Environment Variables

The API base URL is controlled by the `VITE_API_BASE_URL` environment variable.

### Development Setup

1. Create a `.env` file in the `frontend` directory:
   ```bash
   VITE_API_BASE_URL=http://localhost:8000
   ```

2. Or leave it unset - it will default to `http://localhost:8000` for development

### Production Setup

1. Set the `VITE_API_BASE_URL` environment variable to your production API URL:
   ```bash
   VITE_API_BASE_URL=https://api.yourdomain.com
   ```

2. For deployment platforms (Vercel, Netlify, etc.), set this in your environment variables settings

## Usage in Components

### Using Axios Instances (Recommended)

The project has two pre-configured axios instances:

1. **AxiosInstance** (`src/components/AxiosInstance.jsx`)
   ```javascript
   import AxiosInstance from './components/AxiosInstance';
   
   // Use it for API calls
   const response = await AxiosInstance.post('/api/endpoint/', data);
   ```

2. **api** (`src/api.js`)
   ```javascript
   import api from './api';
   
   // Use it for API calls
   const response = await api.post('/api/endpoint/', data);
   ```

### Using buildApiUrl for fetch calls

For components using `fetch()` directly:

```javascript
import { buildApiUrl } from '../config';

// Simple endpoint
const response = await fetch(buildApiUrl('api/endpoint/'), {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
});

// Template literal with query params
const response = await fetch(
  `${API_BASE_URL}/quiz_app/api/tts/?text=${encodeURIComponent(text)}&voice_type=${voice_type}`
);
```

## Switching Environments

### Local Development
- Set `VITE_API_BASE_URL=http://localhost:8000` in `.env` (or leave unset)
- Run `npm run dev`

### Production Build
- Set `VITE_API_BASE_URL=https://api.yourdomain.com` in your deployment environment
- Run `npm run build`
- The build will use the production URL

## Important Notes

1. **Vite Environment Variables**: All environment variables must be prefixed with `VITE_` to be accessible in the frontend code
2. **Restart Required**: After changing `.env` file, restart the development server
3. **Build Time**: Environment variables are injected at build time, not runtime
4. **Default Behavior**: If `VITE_API_BASE_URL` is not set, the config defaults to `http://localhost:8000` for development

## Verification

To verify your API URL is correctly set:
1. Check the browser console - `api.js` logs the API URL on import
2. Check network requests in browser DevTools - they should use your configured base URL

