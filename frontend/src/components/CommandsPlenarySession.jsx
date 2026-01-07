import React from 'react';
import './PlenarySession.css';

const CommandsPlenarySession = () => {
 
  const username = 'Student';
  const status = 'ready';
  const isCameraOn = false;
  const showDefinition = false;
  const faceAbsent = false;
  const isSpeaking = false;
  const errorMessage = '';

  return (
    <div className="plenary-session-container">
      <div className="plenary-background">
        <img src="/warmupback.png" alt="Background" />
      </div>

      <div className="plenary-camera-widget">
        <div className="plenary-camera-frame">
          {isCameraOn ? (
            <>
              <video
                autoPlay
                playsInline
                muted
                className="plenary-camera-video"
                style={{ transform: 'scaleX(-1)' }}
              />
              <canvas
                width="640"
                height="480"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  transform: 'scaleX(-1)',
                  pointerEvents: 'none'
                }}
              />
            </>
          ) : (
            <div className="plenary-camera-placeholder">
              <svg className="plenary-camera-icon" width="48" height="48" viewBox="0 0 24 24" fill="#999">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
            </div>
          )}

          {faceAbsent && (
            <div style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'orange',
              color: 'black',
              padding: '8px 12px',
              borderRadius: '8px',
              fontWeight: 'bold',
              fontSize: '14px',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
            }}>
              😶 Where did you go?
            </div>
          )}

          <div className="plenary-camera-controls">
            <button className="plenary-camera-control-btn plenary-mic-btn" disabled={true}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
              </svg>
            </button>
            <button className="plenary-camera-control-btn plenary-video-btn" disabled={true}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Definition Display */}
      {showDefinition && (
        <div className="plenary-word-display-container">
          <div className="plenary-word-display">
            COMMANDS
          </div>
          <div className="plenary-definition-box">
            <p>A command is a sentence that <strong>tells us to do something</strong>.</p>
          </div>
        </div>
      )}

      <div className="plenary-main-content">
        {status === 'ready' && (
          <>
            <h1 className="plenary-welcome-title">Review Time, {username}!</h1>
            <button disabled={true} className="plenary-start-btn">
              Start Review
            </button>
          </>
        )}

        {status === 'initializing' && (
          <div className="plenary-status-container">
            <div className="plenary-spinner"></div>
            <p className="plenary-status-text">Getting things ready...</p>
          </div>
        )}

        {status === 'active' && (
          <div className="plenary-active-container">
            <div className="plenary-listening-indicator">
              <div className="plenary-pulse-ring"></div>
              <div className="plenary-pulse-ring plenary-delay-1"></div>
              <div className="plenary-pulse-ring plenary-delay-2"></div>
            </div>
            <p className="plenary-status-text">
              {isSpeaking ? '🗣️ Agent is speaking...' : '👂 Listening...'}
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="plenary-error-container">
            <p className="plenary-error-title">Oops! Something went wrong.</p>
            <p className="plenary-error-message">{errorMessage}</p>
            <button disabled={true} className="plenary-skip-btn">
              Skip to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandsPlenarySession;