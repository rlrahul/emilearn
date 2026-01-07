/**
 * API service for communicating with Django backend
 */

import { API_BASE_URL } from '../../config';

// Use API_BASE_URL from config which may map the frontend tunnel host
// to the backend tunnel automatically (handles https dev tunnels).

/**
 * Login user
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<Object>}
 */
export const loginUser = async (username, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get video URL and random questions
 * @param {string} username 
 * @param {string} age_category 
 * @returns {Promise<Object>}
 */
export const getVideoAndQuestions = async (username, age_category) => {
  try {
    // Build query parameters
    const params = new URLSearchParams({ username });
    if (age_category) {
      params.append('age_category', age_category);
    }
    
    const response = await fetch(`${API_BASE_URL}/api/video-questions/?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch video and questions');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get session questions
 * @param {number} session_id 
 * @returns {Promise<Object>}
 */
export const getSessionQuestions = async (session_id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/session/questions/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ session_id }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch session questions');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * End user session
 * @param {string} username 
 * @returns {Promise<Object>}
 */
export const endSession = async (username) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/session/end/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to end session');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

