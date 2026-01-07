import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './WarmUpSession.css';

import { Hands, HAND_CONNECTIONS } from '@mediapipe/hands';
import { FaceDetection } from '@mediapipe/face_detection';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';

const CommandsWarmUpSession = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState('initializing');
  const [errorMessage, setErrorMessage] = useState('');
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [pendingStream, setPendingStream] = useState(null);
  const [waveDetected, setWaveDetected] = useState(false);
  const [faceAbsent, setFaceAbsent] = useState(false);
  const waveDetectionEnabledRef = useRef(true);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const hasStartedRef = useRef(false);

  const handsRef = useRef(null);
  const faceDetectionRef = useRef(null);
  const animationFrameRef = useRef(null);

  const setupMediaPipe = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) {
      console.log('⚠️ Video or canvas ref not ready');
      return;
    }

    console.log('🎥 Setting up MediaPipe...');

    try {
      let xHistory = [];
      let tHistory = [];
      let lastDetected = 0;
      const MAX_HISTORY = 15;
      const MIN_AMPLITUDE = 0.015;
      const WAVE_SIGN_CHANGES = 2;
      const COOLDOWN_MS = 3000;

      let isFaceVisible = false;
      let lastFaceSeenTime = performance.now();
      let noFaceAlertTriggered = false;
      const FACE_ABSENCE_TIMEOUT_MS = 3000;
      const FACE_ALERT_COOLDOWN_MS = 10000;
      let lastNoFaceAlertTime = 0;

      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      const faceDetection = new FaceDetection({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`;
        }
      });
      faceDetection.setOptions({
        model: 'short',
        minDetectionConfidence: 0.5
      });

      function addSample(x) {
        const t = performance.now();
        xHistory.push(x);
        tHistory.push(t);
        if (xHistory.length > MAX_HISTORY) {
          xHistory.shift();
          tHistory.shift();
        }
      }

      function detectWave() {
        const now = performance.now();
        if (now - lastDetected < COOLDOWN_MS) return false;
        if (xHistory.length < 6) return false;

        const dx = [];
        for (let i = 1; i < xHistory.length; i++) {
          dx.push(xHistory[i] - xHistory[i - 1]);
        }

        const significant = dx.map(d => Math.abs(d) > MIN_AMPLITUDE);
        if (!significant.some(s => s)) return false;

        const significantDx = dx.filter((d, i) => significant[i]);
        const signs = significantDx.map(d => Math.sign(d));

        let signChanges = 0;
        for (let i = 1; i < signs.length; i++) {
          if (signs[i] !== signs[i - 1]) signChanges++;
        }

        if (signChanges >= WAVE_SIGN_CHANGES) {
          lastDetected = performance.now();
          return true;
        }
        return false;
      }

      hands.onResults((results) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const wrist = results.multiHandLandmarks[0][0];
          addSample(wrist.x);

          if (waveDetectionEnabledRef.current && detectWave()) {
            console.log('👋 WAVE DETECTED!');
            waveDetectionEnabledRef.current = false;
            console.log('🚫 Wave detection DISABLED');

            setWaveDetected(true);
            setTimeout(() => setWaveDetected(false), 3000);

            ctx.save();
            ctx.font = '48px Arial';
            ctx.fillStyle = 'lime';
            ctx.fillText('Hi! 👋', 20, 60);
            ctx.restore();
          }

          for (const landmarks of results.multiHandLandmarks) {
            drawConnectors(ctx, landmarks, HAND_CONNECTIONS,
              { color: '#1900ffff', lineWidth: 5 });
            drawLandmarks(ctx, landmarks,
              { color: '#FF0000', lineWidth: 2 });
          }
        }

        const now = performance.now();
        if (!isFaceVisible) {
          if (now - lastFaceSeenTime > FACE_ABSENCE_TIMEOUT_MS) {
            if (!noFaceAlertTriggered && (now - lastNoFaceAlertTime > FACE_ALERT_COOLDOWN_MS)) {
              console.log('😶 NO FACE DETECTED!');
              setFaceAbsent(true);
              noFaceAlertTriggered = true;
              lastNoFaceAlertTime = now;
            }
          }
        } else {
          if (noFaceAlertTriggered) {
            console.log('😊 FACE RETURNED!');
            setFaceAbsent(false);
            noFaceAlertTriggered = false;
          }
        }

        ctx.restore();
      });

      faceDetection.onResults((results) => {
        if (results.detections && results.detections.length > 0) {
          isFaceVisible = true;
          lastFaceSeenTime = performance.now();
        } else {
          isFaceVisible = false;
        }
      });

      handsRef.current = hands;
      faceDetectionRef.current = faceDetection;

      const processFrame = async () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          await hands.send({ image: videoRef.current });
          await faceDetection.send({ image: videoRef.current });
        }
        animationFrameRef.current = requestAnimationFrame(processFrame);
      };

      processFrame();
      console.log('✅ MediaPipe setup complete');

    } catch (error) {
      console.error('❌ MediaPipe setup error:', error);
    }
  }, []);

  useEffect(() => {
    const storedUsername = (localStorage.getItem('username') || 'Student').toUpperCase();
    setUsername(storedUsername);
    setStatus('ready');
  }, []);

  useEffect(() => {
    if (pendingStream && videoRef.current && !streamRef.current) {
      console.log('📹 Applying stream to video element...');
      videoRef.current.srcObject = pendingStream;
      videoRef.current.onloadedmetadata = () => {
        console.log('✅ Video metadata loaded, playing...');
        videoRef.current.play()
          .then(() => console.log('✅ Video is playing'))
          .catch(err => console.error('❌ Play failed:', err));
      };
      streamRef.current = pendingStream;
      setPendingStream(null);
    }
  }, [pendingStream]);

  useEffect(() => {
    return () => {
      console.log('🧹 Component unmounting, cleaning up...');
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (handsRef.current) {
        handsRef.current.close();
      }
      if (faceDetectionRef.current) {
        faceDetectionRef.current.close();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const stopCamera = useCallback(() => {
    console.log('🛑 Stopping camera...');

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (handsRef.current) {
      handsRef.current.close();
      handsRef.current = null;
    }
    if (faceDetectionRef.current) {
      faceDetectionRef.current.close();
      faceDetectionRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsCameraOn(false);
    console.log('✅ Camera stopped');
  }, []);

  const startCameraSession = async () => {
    if (hasStartedRef.current) {
      console.log('⚠️ Already started, ignoring duplicate call');
      return;
    }

    hasStartedRef.current = true;
    console.log('🚀 Starting camera session...');

    try {
      console.log('📹 Requesting camera access...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: false
      });

      console.log('✅ Got camera stream!');

      setPendingStream(stream);
      setIsCameraOn(true);
      setStatus('active');

      setTimeout(() => {
        console.log('🎥 Setting up MediaPipe detection...');
        setupMediaPipe();
      }, 1500);

    } catch (error) {
      console.error('❌ FAILED:', error);
      setErrorMessage(error.message || 'Failed to start session.');
      setStatus('error');
      hasStartedRef.current = false;
      setPendingStream(null);
      stopCamera();
    }
  };

  const handleComplete = () => {
    console.log('🎉 Session complete, navigating to Commands Intro...');
    stopCamera();
    navigate('/commandsintro');
  };

  const skipWarmUp = () => {
    stopCamera();
    navigate('/dash');
  };

  return (
    <div className="warmup-session-container">
      <div className="warmup-background">
        <img src="/warmupback.png" alt="Background" />
      </div>

      <div className="camera-widget">
        <div className="camera-frame">
          {isCameraOn ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="camera-video"
                style={{ transform: 'scaleX(-1)' }}
              />
              <canvas
                ref={canvasRef}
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
            <div className="camera-placeholder">
              <div className="camera-icon">📹</div>
            </div>
          )}

          {waveDetected && (
            <div style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'lime',
              color: 'black',
              padding: '8px 12px',
              borderRadius: '8px',
              fontWeight: 'bold',
              fontSize: '14px',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
            }}>
              👋 Wave Detected!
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

          <div className="camera-controls">
            <button className="camera-control-btn mic-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
              </svg>
            </button>
            <button className="camera-control-btn video-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="warmup-main-content">
        {status === 'ready' && (
          <>
            <h1 className="welcome-title">Welcome Back, {username}</h1>
            <button onClick={startCameraSession} className="start-btn">
              Start
            </button>
          </>
        )}

        {status === 'initializing' && (
          <div className="status-container">
            <div className="spinner"></div>
            <p className="status-text">Getting things ready...</p>
          </div>
        )}

        {status === 'active' && (
          <div className="active-container">
            <div className="listening-indicator">
              <div className="pulse-ring"></div>
              <div className="pulse-ring delay-1"></div>
              <div className="pulse-ring delay-2"></div>
            </div>
            <p className="status-text">Camera Active - Wave to continue!</p>

            <div style={{ marginTop: '30px' }}>
              <button
                onClick={handleComplete}
                style={{
                  padding: '15px 30px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#45a049';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#4CAF50';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                Continue to Commands Lesson
              </button>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="error-container">
            <p className="error-title">Oops! Something went wrong.</p>
            <p className="error-message">{errorMessage}</p>
            <button onClick={skipWarmUp} className="skip-btn">
              Skip to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandsWarmUpSession;