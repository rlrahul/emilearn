// src/hooks/useActivityTracking.js
import { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Append /api/tracking to the base URL for activity tracking endpoints
// API_BASE_URL will automatically use HTTPS tunnel when served via dev tunnel
const TRACKING_API_URL = `${API_BASE_URL}/api/tracking`;

const getAuthToken = () => {
  return localStorage.getItem('Token') ||
         localStorage.getItem('token') || 
         localStorage.getItem('authToken');
};

const api = axios.create({
  baseURL: TRACKING_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    
    if (!token) {
      console.error('❌ No auth token found!');
      return Promise.reject(new Error('No authentication token'));
    }
    
    config.headers.Authorization = `Token ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('❌ Authentication failed.');
    }
    return Promise.reject(error);
  }
);

export const useActivityTracking = () => {
  const [sessionId, setSessionId] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [questionStartTimes, setQuestionStartTimes] = useState({});
 
  const startQuestion = (questionId) => {
    const startTime = new Date().toISOString();
    setQuestionStartTimes(prev => ({
      ...prev,
      [questionId]: startTime
    }));
    console.log(`⏱️ Question ${questionId} started at:`, startTime);
    return startTime;
  };

  const startSession = async (activityName) => {
    try {
      const existingSessionId = localStorage.getItem('currentActivitySessionId');
      if (existingSessionId) {
        console.log('♻️ Reusing existing session:', existingSessionId);
        setSessionId(existingSessionId);
        setIsTracking(true);
        return existingSessionId;
      }

      console.log('📝 Starting NEW session:', activityName);
      
      const response = await api.post('/session/start/', {
        activity_name: activityName,
      });
      
      if (response.data.success) {
        const newSessionId = response.data.session_id;
        setSessionId(newSessionId);
        setIsTracking(true);
        
        localStorage.setItem('currentActivitySessionId', newSessionId);
        
        console.log('✅ Session started:', newSessionId);
        return newSessionId;
      }
    } catch (error) {
      console.error('❌ Failed to start session:', error.response?.data || error.message);
    }
  };

  const recordMistake = async (mistakeData) => {
    const currentSessionId = localStorage.getItem('currentActivitySessionId');
    
    if (!currentSessionId) {
      console.error('❌ No active session found!');
      return;
    }

    const questionId = mistakeData.question_id;
    const timeStarted = questionStartTimes[questionId];
    const timeCompleted = new Date().toISOString();

    console.log('📝 Recording mistake for session:', currentSessionId);

    try {
      const response = await api.post('/mistake/', {
        session_id: currentSessionId,
        time_started: timeStarted,      // ✅ NEW
        time_completed: timeCompleted,  // ✅ NEW
        ...mistakeData,
      });
      
      if (response.data.success) {
        console.log('✅ Mistake recorded:', response.data.mistake_id);
        return response.data;
      }
    } catch (error) {
      console.error('❌ Failed to record mistake:', error.response?.data || error.message);
      throw error;
    }
  };

  // ✅ UPDATED: Now accepts correct and wrong counts
  const completeSession = async (correctCount = 0, wrongCount = 0) => {
    const currentSessionId = localStorage.getItem('currentActivitySessionId');

    if (!currentSessionId) {
      console.warn('⚠️ No active session to complete.');
      return;
    }

    console.log('📧 Completing session:', currentSessionId);
    console.log('📊 Final Score - Correct:', correctCount, 'Wrong:', wrongCount);

    try {
      const response = await api.post('/session/complete/', {
        session_id: currentSessionId,
        correct_count: correctCount,  // ✅ NEW
        wrong_count: wrongCount,      // ✅ NEW
      });
      
      if (response.data.success) {
        console.log('✅ Session completed');
        
        localStorage.removeItem('currentActivitySessionId');
        
        setIsTracking(false);
        setSessionId(null);
        return response.data;
      }
    } catch (error) {
      console.error('❌ Failed to complete session:', error.response?.data || error.message);
    }
  };

  return {
    sessionId,
    isTracking,
    startSession,
    startQuestion,     // ✅ NEW export
    recordMistake,
    completeSession,
  };
};