import { useState, useEffect, useCallback, useRef } from 'react';
import { getVideoAndQuestions, endSession, getSessionQuestions } from './services/api';
import './VideoQuiz.css';
import Header from './Header';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const baseUrl = `${API_BASE_URL}/quiz/api`;

function VideoQuiz({ user, onLogout, onTaskCompleted }) {
  // State management
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [videoEnded, setVideoEnded] = useState(false);
  const [showEndVideo, setShowEndVideo] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [greetingAudioReady, setGreetingAudioReady] = useState(false);
  const [loadingGreeting, setLoadingGreeting] = useState(false);
  const [endVideoFinished, setEndVideoFinished] = useState(false);

  const navigate = useNavigate();

  // Refs
  const videoRef = useRef(null);
  const endVideoRef = useRef(null);
  const loadingRef = useRef(false);
  const sessionIdRef = useRef(null);
  const userRef = useRef(user);
  const greetingAudioRef = useRef(null);
  const greetingPlayedRef = useRef(false);

  // Update refs when values change
  useEffect(() => {
    sessionIdRef.current = sessionId;
    userRef.current = user;
  }, [sessionId, user]);

  // Play greeting audio when video starts playing
  const handleVideoPlay = useCallback(() => {
    if (greetingAudioRef.current && !greetingPlayedRef.current) {
      greetingPlayedRef.current = true;
      greetingAudioRef.current.play().catch(err => {
        console.warn('⚠️ Could not play greeting audio:', err);
      });
      console.log('✅ Greeting audio played');
    }
  }, []);

  // Load video and questions on mount
  const loadVideoAndQuestions = useCallback(async () => {
    let storedUsername = localStorage.getItem('username') || null;
    const rawUser = localStorage.getItem('user');
    if (!storedUsername && rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        if (parsed && parsed.username) storedUsername = parsed.username;
      } catch (e) {
        console.warn('Could not parse localStorage.user', e);
      }
    }

    if (!storedUsername && user && user.username) {
      storedUsername = user.username;
    }

    const storedAgeCategory = localStorage.getItem('age_category') || 'year_1';

    if (!storedUsername) {
      console.warn('User information missing; redirecting to login');
      setError('User information is missing. Please log in or register to continue.');
      setLoading(false);
      setTimeout(() => {
        try { navigate('/'); } catch (e) { console.warn('Navigation failed', e); }
      }, 1000);
      return;
    }

    if (loadingRef.current) {
      console.log('⏭️ Loading already in progress, skipping...');
      return;
    }

    try {
      loadingRef.current = true;
      setLoading(true);
      setError('');

      console.log('📥 Fetching video and questions for:', storedUsername, 'with age_category:', storedAgeCategory);
      const response = await getVideoAndQuestions(storedUsername, storedAgeCategory);

      if (!response.success) {
        throw new Error(response.error || 'Failed to load session data');
      }

      if (!response.session_id) {
        throw new Error('Session ID is missing from server response');
      }

      const fullVideoUrl = `/nouns_ai/${response.video_filename}`;
      console.log('✅ Video and session loaded:', { videoUrl: fullVideoUrl, sessionId: response.session_id });

      setSessionId(response.session_id);
      sessionIdRef.current = response.session_id;

      greetingPlayedRef.current = false;
      setGreetingAudioReady(false);

      const username = localStorage.getItem('username') || user?.username || 'there';
      console.log(`🎵 Generating greeting audio for: ${username}`);
      setLoadingGreeting(true);

      try {
        const greetingText = `Hello ${username}!`;
        const greetingResponse = await fetch(
          `${API_BASE_URL}/api/tts/?text=${encodeURIComponent(greetingText)}&voice_type=child_friendly&user_name=${encodeURIComponent(username)}`
        );

        if (greetingResponse.ok) {
          const audioBlob = await greetingResponse.blob();
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          audio.volume = 0.8;
          greetingAudioRef.current = audio;

          await new Promise((resolve, reject) => {
            audio.addEventListener('canplaythrough', resolve, { once: true });
            audio.addEventListener('error', reject, { once: true });
          });

          setGreetingAudioReady(true);
          setLoadingGreeting(false);
          console.log('✅ Greeting audio ready');

          setVideoUrl(fullVideoUrl);
        } else {
          console.warn('⚠️ Failed to generate greeting audio:', greetingResponse.status);
          setLoadingGreeting(false);
          setVideoUrl(fullVideoUrl);
        }
      } catch (err) {
        console.warn('⚠️ Error generating greeting audio:', err);
        setLoadingGreeting(false);
        setVideoUrl(fullVideoUrl);
      }

    } catch (err) {
      console.error('❌ Error loading video and questions:', err);
      setError(err.message || 'Failed to load video and questions');
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [user, navigate]);

  // Load data on mount
  useEffect(() => {
    loadVideoAndQuestions();
  }, [loadVideoAndQuestions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      console.log('🧹 Component unmounting, cleaning up...');

      const currentSessionId = sessionIdRef.current;
      const currentUsername = userRef.current?.username;

      if (currentUsername && currentSessionId) {
        endSession(currentUsername)
          .then(() => console.log(`✅ Backend session ${currentSessionId} ended`))
          .catch((err) => console.error('❌ Error ending backend session:', err));
      }

      if (greetingAudioRef.current) {
        try {
          greetingAudioRef.current.pause();
          greetingAudioRef.current = null;
          console.log('🧹 Cleared greeting audio');
        } catch (e) {
          console.warn('⚠️ Error cleaning up greeting audio:', e);
        }
      }
    };
  }, []);

  // Handle video end - now just shows end video after a delay
  const handleVideoEnd = useCallback(async () => {
    console.log('🎬 Video ended, showing end video after delay...');
    setVideoEnded(true);

    if (!sessionId) {
      const errorMsg = 'No Session ID available';
      console.error('❌', errorMsg);
      setError(errorMsg);
      return;
    }

    try {
      setLoading(true);
      setError('');

      console.log('📥 Fetching questions for session:', sessionId);
      const data = await getSessionQuestions(sessionId);
      console.log('📋 Questions received:', data);

      if (!data.success) {
        throw new Error(data.error || 'Failed to retrieve questions');
      }

      if (!data.questions) {
        throw new Error('Questions array is missing from response');
      }

      if (data.questions.length !== 3) {
        throw new Error(`Expected exactly 3 questions, but received ${data.questions.length}`);
      }

      const categoryOrder = { 'person': 0, 'place': 1, 'thing': 2 };
      const sortedQuestions = [...data.questions].sort((a, b) => {
        return (categoryOrder[a.category] || 999) - (categoryOrder[b.category] || 999);
      });

      const normalized = sortedQuestions.map((q) => {
        let image_src = null;
        if (q.image_data) {
          image_src = q.image_data;
        } else if (q.image_url) {
          if (/^https?:\/\//.test(q.image_url) || q.image_url.startsWith('/')) {
            image_src = q.image_url;
          } else {
            image_src = `/media/${q.image_url.replace(/^\/+/, '')}`;
          }
        }
        return { ...q, image_src };
      });

      console.log('✅ Validated 3 questions:', normalized.map((q, idx) => `[${idx}] ${q.category}: ${q.text}`).join(', '));
      setQuestions(normalized);
      setActiveQuestionIndex(0);

      // Show end video after 7 seconds
      setTimeout(() => {
        console.log('📹 Showing end video');
        setShowEndVideo(true);
      }, 7000);

    } catch (err) {
      console.error('❌ Error in handleVideoEnd:', err);
      setError(`Failed to load questions: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  // Handle logout
  const handleLogout = async () => {
    console.log('👋 Logging out...');

    const currentSessionId = sessionIdRef.current;
    const currentUsername = userRef.current?.username;

    if (currentUsername && currentSessionId) {
      try {
        await endSession(currentUsername);
        console.log(`✅ Backend session ${currentSessionId} ended during logout`);
      } catch (err) {
        console.error('❌ Error ending backend session during logout:', err);
      }
    }

    localStorage.removeItem('user');
    localStorage.removeItem('username');
    localStorage.removeItem('age_category');
    onLogout();
  };

  // Handle end video playback
  useEffect(() => {
    if (showEndVideo && endVideoRef.current) {
      const endVideo = endVideoRef.current;

      const requestFullscreen = async () => {
        try {
          if (endVideo.requestFullscreen) {
            await endVideo.requestFullscreen();
          } else if (endVideo.webkitRequestFullscreen) {
            await endVideo.webkitRequestFullscreen();
          } else if (endVideo.mozRequestFullScreen) {
            await endVideo.mozRequestFullScreen();
          } else if (endVideo.msRequestFullscreen) {
            await endVideo.msRequestFullscreen();
          }
        } catch (err) {
          console.warn('Could not request fullscreen:', err);
        }
      };

      endVideo.play().then(() => {
        requestFullscreen();
      }).catch(err => {
        console.error('Error playing end video:', err);
        requestFullscreen();
      });
    }
  }, [showEndVideo]);

  // Handle end video completion
  const handleEndVideoEnd = () => {
    console.log('✅ End video completed');
    setEndVideoFinished(true);
  };

  // Handle navigation to next page
  const handleNavigateToNext = () => {
    const yearGroup = localStorage.getItem('year_group');

    if (yearGroup === '1') {
      navigate('/nounspageone');
    } else {
      navigate('/quizoneintro');
    }
  };

  // Loading state
  if ((loading && !videoEnded) || loadingGreeting) {
    return (
      <div className="video-quiz-loading">
        <img
          src="/nouns_ai/loading.gif"
          alt="Loading animated snail"
          className="loading-snail"
        />
        <p>{loadingGreeting ? 'Preparing your personalized greeting...' : 'Getting your noun adventure ready...'}</p>
      </div>
    );
  }

  // Error state
  if (error && !videoEnded) {
    return (
      <div className="video-quiz-error">
        <Header username={user?.username || 'User'} onLogout={handleLogout} />
        <div className="error-card">
          <h2>⚠️ Oops! Something got scrambled</h2>
          <p>{error}</p>
          <button className="retry-button" onClick={loadVideoAndQuestions}>
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  // Main render
  return (
    <div className="video-quiz-page">
      {/* End video overlay */}
      {showEndVideo && (
        <div className="video-fullscreen" style={{ zIndex: 10000 }}>
          <video
            ref={endVideoRef}
            src="/nouns_ai/nouns end.mp4"
            onEnded={handleEndVideoEnd}
            className="fullscreen-video"
            autoPlay
            playsInline
          >
            Your browser does not support the video tag.
          </video>
          {/* Navigation button - appears after video finishes */}
          {endVideoFinished && (
            <div style={{
              position: 'absolute',
              bottom: '60px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10001,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              animation: 'fadeInUp 0.5s ease-out'
            }}>
              <style>
                {`
                  @keyframes fadeInUp {
                    from {
                      opacity: 0;
                      transform: translateX(-50%) translateY(20px);
                    }
                    to {
                      opacity: 1;
                      transform: translateX(-50%) translateY(0);
                    }
                  }
                `}
              </style>
              <button
                onClick={handleNavigateToNext}
                style={{
                  fontFamily: "'Sen', sans-serif",
                  fontWeight: 800,
                  color: 'white',
                  fontSize: '18px',
                  padding: '18px 35px',
                  borderRadius: '8px',
                  backgroundColor: '#0AAAE1',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(10, 170, 225, 0.4)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#0B8FC7';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(10, 170, 225, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#0AAAE1';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(10, 170, 225, 0.4)';
                }}
              >
                Continue to Next Activity
              </button>
            </div>
          )}
        </div>
      )}

      {/* Hide quiz UI when end video is playing */}
      {!showEndVideo && (
        <>
          {!videoEnded ? null : (
            <Header username={user?.username || 'User'} onLogout={handleLogout} />
          )}

          {!videoEnded ? (
            <div className="video-fullscreen">
              {videoUrl ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  autoPlay
                  onEnded={handleVideoEnd}
                  onPlay={handleVideoPlay}
                  className="fullscreen-video"
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="video-quiz-loading">
                  <img
                    src="/nouns_ai/loading.gif"
                    alt="Loading animated snail"
                    className="loading-snail"
                  />
                  <p>Preparing your personalized greeting...</p>
                </div>
              )}
            </div>
          ) : (
            <div className="quiz-playground">
              <div className="quiz-columns">
                <section className="question-showcase">
                  {questions.length > 0 ? (
                    <div className="featured-question-card">
                      <div className="question-display">
                        {questions[activeQuestionIndex]?.image_src ? (
                          <img
                            src={questions[activeQuestionIndex].image_src}
                            alt={`Question ${activeQuestionIndex + 1}`}
                            className="featured-image"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"%3E%3Crect width="160" height="160" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="14" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        ) : (
                          <div className="image-placeholder">
                            <span role="img" aria-label="sparkles">✨</span>
                            <p>Question {activeQuestionIndex + 1}</p>
                          </div>
                        )}
                        <div className="question-info">
                          <h3>{questions[activeQuestionIndex]?.text}</h3>
                          <p>Category: {questions[activeQuestionIndex]?.category}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="no-questions-card">
                      <h3>🚀 Questions Loading...</h3>
                      <p>Please wait while we prepare your questions.</p>
                    </div>
                  )}
                </section>

                <section className="agent-showcase">
                  <div className="info-card">
                    <h3>📚 Interactive Learning</h3>
                    <p>Watch the video to learn about nouns!</p>
                    {error && (
                      <div className="inline-error-card">
                        <strong>⚠️ Error:</strong> {error}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default VideoQuiz;