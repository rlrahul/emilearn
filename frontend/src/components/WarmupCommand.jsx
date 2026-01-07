import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './WarmupCommand.css';

import { HAND_CONNECTIONS } from '@mediapipe/hands';
import { Holistic } from '@mediapipe/holistic';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import snowballImg from '../assets/Snowball.png';
import snowBackground from '../assets/Snow_background.png';
import commandsVideo from '/commands_video.mp4';

const CommandsWarmUpSession = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState(() => {
        const storedUsername = localStorage.getItem('username');
        return storedUsername || 'Explorer';
    });a
    const [status, setStatus] = useState('intro_video');
    const [errorMessage, setErrorMessage] = useState('');

    // Camera & UI State
    const [isCameraOn, setIsCameraOn] = useState(false);
    const isCameraOnRef = useRef(false);
    const [showEndButton, setShowEndButton] = useState(false);

    // Game Logic State
    const [currentCommand, setCurrentCommand] = useState(null);
    const [commandCompleted, setCommandCompleted] = useState(false);
    const [faceAbsent, setFaceAbsent] = useState(false);

    // Phases: 'WARMUP' -> 'PART_A' -> 'PART_B' -> 'PART_C' -> 'COMPLETED'
    const [lessonPhase, setLessonPhase] = useState('WARMUP');
    const [visibleSentences, setVisibleSentences] = useState(0);

    const defaultPartB = [
        'The flowers are very colourful.',
        'Can you water the flowers?',
        'Pick a flower for me.'
    ];
    const defaultPartC = [
        'will you help your friend',
        'stop right there',
        'the sky is turning grey'
    ];
    const [partBSentences] = useState(defaultPartB);
    const [partCSentences] = useState(defaultPartC);

    // Refs
    const activeCommandRef = useRef(null);
    const commandCompletedRef = useRef(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const hasStartedRef = useRef(false);
    const holisticRef = useRef(null);
    const animationFrameRef = useRef(null);
    const lastHandLogRef = useRef(0);

    // Detection counters
    const detectionStateRef = useRef({
        clapCount: 0,
        isProcessingClap: false,
        prevWristDist: null,
        lastClapTime: 0,
        noseTouchStreak: 0,
        lastNoseTouchAt: 0,
        waveCount: 0,
        isWaving: false,
        waveStartTime: 0,
        lastWaveTime: 0,
        lastFaceDetectedTime: Date.now(),
        isAbsent: false,
        absenceNotified: false
    });

    // Camera cleanup
    const stopCamera = useCallback(() => {
        isCameraOnRef.current = false;
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (holisticRef.current) {
            holisticRef.current.close();
            holisticRef.current = null;
        }
        setIsCameraOn(false);
    }, []);

    // Initialization
    useEffect(() => {
        const storedUsername = localStorage.getItem('username');
        if (storedUsername) {
            setUsername(storedUsername);
        }
        console.log('═══════════════════════════════════════════════════════════════');
        console.log('🎬 COMPONENT INITIALIZED');
        console.log('  ✓ Username from localStorage:', storedUsername || 'Explorer (fallback)');
        console.log('  ✓ Initial status:', 'intro_video');
        console.log('═══════════════════════════════════════════════════════════════');
    }, []);

    // Handle Gesture Success
    const handleCommandSuccess = useCallback((commandType) => {
        console.log('✅ handleCommandSuccess called for:', commandType);
        if (commandCompletedRef.current) return;
        commandCompletedRef.current = true;
        setCommandCompleted(true);

        setTimeout(() => {
            setCurrentCommand(null);
            setCommandCompleted(false);
            activeCommandRef.current = null;
        }, 2000);
    }, []);

    // Face Absence Logic
    const handleFaceAbsent = useCallback(() => {
        setFaceAbsent(true);
    }, []);

    const handleFaceReturned = useCallback(() => {
        setFaceAbsent(false);
    }, []);

    // MediaPipe setup
    const initializeCamera = useCallback(async (stream) => {
        const video = videoRef.current;
        if (!video) return;

        video.srcObject = stream;

        await new Promise((resolve) => {
            video.onloadedmetadata = () => {
                video.play().then(resolve).catch(() => resolve());
            };
        });

        console.log('📷 Video Metadata loaded. Initializing Holistic Model...');

        const canvas = canvasRef.current;
        if (canvas) {
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            console.log('🔧 Canvas resized to:', canvas.width, 'x', canvas.height);
        }

        const VERSION = '0.5.1675471629';
        const holistic = new Holistic({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/holistic@${VERSION}/${file}`
        });

        holistic.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        holistic.onResults((results) => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Face absence detection
            const now = Date.now();
            const state = detectionStateRef.current;
            if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                state.lastFaceDetectedTime = now;
                if (state.isAbsent) {
                    state.isAbsent = false;
                    console.log('📹 Face returned');
                    handleFaceReturned();
                }
            } else if (now - state.lastFaceDetectedTime > 3000 && !state.isAbsent) {
                state.isAbsent = true;
                console.warn('📹 Face absent for 3s');
                handleFaceAbsent();
            }

            console.debug('🛰️ Holistic.onResults:', {
                pose: !!results.poseLandmarks,
                leftHand: !!results.leftHandLandmarks,
                rightHand: !!results.rightHandLandmarks,
                face: !!results.faceLandmarks
            });

            // Throttled hand logging
            try {
                const nowLog = Date.now();
                if (nowLog - lastHandLogRef.current > 500) {
                    lastHandLogRef.current = nowLog;
                    const left = results.leftHandLandmarks;
                    const right = results.rightHandLandmarks;
                    console.debug('🖐 Hands:', {
                        cmd: activeCommandRef.current,
                        leftCount: left ? left.length : 0,
                        rightCount: right ? right.length : 0
                    });
                }
            } catch (e) {
                // silent
            }

            ctx.save();
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const activeCommand = activeCommandRef.current;
            const state2 = detectionStateRef.current;
            const landmarks = results.poseLandmarks;

            if (landmarks) {
                // 1. WAVE
                if (activeCommand === 'WAVE') {
                    const handLandmarks = results.rightHandLandmarks || results.leftHandLandmarks;
                    if (handLandmarks) {
                        drawConnectors(ctx, handLandmarks, HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
                        drawLandmarks(ctx, handLandmarks, { color: '#FF0000', lineWidth: 1, radius: 3 });
                        const wrist = handLandmarks[0];
                        const indexTip = handLandmarks[8];
                        const middleTip = handLandmarks[12];
                        if (indexTip && middleTip && wrist && indexTip.y < wrist.y) {
                            const now = Date.now();
                            if (!state2.isWaving) {
                                state2.isWaving = true;
                                state2.waveStartTime = now;
                                state2.waveCount = 1;
                            } else if (now - state2.lastWaveTime > 200) {
                                state2.waveCount++;
                                state2.lastWaveTime = now;
                                if (state2.waveCount >= 3) {
                                    handleCommandSuccess('WAVE');
                                    state2.waveCount = 0;
                                }
                            }
                        }
                    }
                }

                // 2. CLAP
                if (activeCommand === 'CLAP') {
                    const leftWrist = landmarks[15];
                    const rightWrist = landmarks[16];
                    const leftIndex = landmarks[19];
                    const rightIndex = landmarks[20];

                    if (leftWrist && rightWrist && leftIndex && rightIndex) {
                        const wristDist = Math.hypot(leftWrist.x - rightWrist.x, leftWrist.y - rightWrist.y);
                        const indexDist = Math.hypot(leftIndex.x - rightIndex.x, leftIndex.y - rightIndex.y);

                        if ((wristDist < 0.25 || indexDist < 0.25) && !state2.isProcessingClap) {
                            state2.isProcessingClap = true;
                            state2.clapCount += 1;
                            console.debug('👏 Clap count:', state2.clapCount);
                            if (state2.clapCount >= 2) handleCommandSuccess('CLAP');
                            setTimeout(() => { state2.isProcessingClap = false; }, 500);
                        }
                    }
                }

                // 3. NOSE TOUCH
                if (activeCommand === 'NOSE_TOUCH' && results.faceLandmarks) {
                    const noseIndices = [1, 4, 5, 6, 197, 195];
                    const nosePoints = noseIndices.map(idx => results.faceLandmarks[idx]).filter(p => p);
                    const leftHand = results.leftHandLandmarks;
                    const rightHand = results.rightHandLandmarks;

                    const checkTouch = (hand) => {
                        if (!hand) return false;
                        const fingerTips = [4, 8, 12, 16, 20].map(idx => hand[idx]);
                        return fingerTips.some(tip => {
                            return nosePoints.some(nose => {
                                if (!tip || !nose) return false;
                                const dist = Math.hypot(tip.x - nose.x, tip.y - nose.y);
                                return dist < 0.20;
                            });
                        });
                    }

                    if (checkTouch(leftHand) || checkTouch(rightHand)) {
                        state2.noseTouchStreak++;
                        const now = Date.now();
                        if (state2.noseTouchStreak >= 3 && now - state2.lastNoseTouchAt > 1500) {
                            state2.lastNoseTouchAt = now;
                            handleCommandSuccess('NOSE_TOUCH');
                        }
                    } else {
                        state2.noseTouchStreak = 0;
                    }
                }

                // 4. RAISE HAND
                if (activeCommand === 'RAISE_HAND') {
                    const nose = landmarks[0];
                    const leftWrist = landmarks[15];
                    const rightWrist = landmarks[16];
                    if (nose && leftWrist && rightWrist) {
                        if (leftWrist.y < nose.y || rightWrist.y < nose.y) {
                            handleCommandSuccess('RAISE_HAND');
                        }
                    }
                }
            }

            ctx.restore();
        });

        holisticRef.current = holistic;

        const processFrame = async () => {
            if (!streamRef.current || !isCameraOnRef.current) return;

            const videoEl = videoRef.current;
            if (videoEl && videoEl.readyState === 4 && videoEl.videoWidth > 0) {
                try {
                    await holistic.send({ image: videoEl });
                } catch (err) {
                    console.error('Holistic error:', err);
                }
            }

            animationFrameRef.current = requestAnimationFrame(processFrame);
        };

        processFrame();

    }, [handleCommandSuccess, handleFaceAbsent, handleFaceReturned]);

    // Video handlers
    const handleVideoEnd = () => {
        console.log('📹 VIDEO ENDED — Starting camera');
        startCameraSession();
    };

    // Start camera session (simplified without agent)
    const startCameraSession = async () => {
        isCameraOnRef.current = true;
        console.log('═══════════════════════════════════════════════════════════════');
        console.log('🎥 STARTING SESSION');
        if (hasStartedRef.current) {
            console.log('  ⚠️  Session already started, returning.');
            return;
        }
        hasStartedRef.current = true;
        console.log('  ✓ hasStartedRef set to true');
        setStatus('active');
        console.log('  ✓ Status set to: active');

        try {
            console.log('\n  📋 Step 1: Get camera stream...');
            const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
            streamRef.current = stream;
            console.log('    ✓ Camera stream obtained');

            console.log('\n  📋 Step 2: Trigger React render...');
            setIsCameraOn(true);
            console.log('    ✓ isCameraOn set to true');

            console.log('\n  📋 Step 3: Wait for <video> tag to appear in DOM...');
            await new Promise(resolve => setTimeout(resolve, 300));
            console.log('    ✓ Waited 300ms');

            console.log('\n  📋 Step 4: Initialize MediaPipe...');
            if (videoRef.current) {
                console.log('    ✓ videoRef ready, initializing camera...');
                await initializeCamera(stream);
            } else {
                console.log('    ⚠️  videoRef not ready, waiting one more time...');
                await new Promise(resolve => setTimeout(resolve, 500));
                if (videoRef.current) {
                    console.log('    ✓ videoRef now ready, initializing camera...');
                    await initializeCamera(stream);
                }
            }

            // Auto-start warmup commands
            console.log('\n  📋 Step 5: Starting warmup commands...');
            setTimeout(() => {
                setCurrentCommand('👋 WAVE');
                activeCommandRef.current = 'WAVE';
            }, 2000);

        } catch (error) {
            console.error('❌ FAILED:', error);
            setErrorMessage('Failed to start. Check camera permissions.');
            setStatus('error');
            hasStartedRef.current = false;
            stopCamera();
        }
    };

    // Manual phase progression (since no agent)
    const handleNextPhase = () => {
        if (lessonPhase === 'WARMUP') {
            stopCamera();
            setLessonPhase('PART_A');
            setVisibleSentences(0);
        } else if (lessonPhase === 'PART_A') {
            setLessonPhase('PART_B');
            setVisibleSentences(3); // Show all sentences
        } else if (lessonPhase === 'PART_B') {
            setLessonPhase('PART_C');
            setVisibleSentences(3); // Show all sentences
        } else if (lessonPhase === 'PART_C') {
            setStatus('completed');
            setShowEndButton(true);
        }
    };

    // Manual command cycling for warmup
    const handleNextCommand = () => {
        if (lessonPhase !== 'WARMUP') return;

        const commands = ['WAVE', 'CLAP', 'NOSE_TOUCH', 'RAISE_HAND'];
        const currentIndex = commands.indexOf(activeCommandRef.current);

        if (currentIndex < commands.length - 1) {
            const nextCommand = commands[currentIndex + 1];
            activeCommandRef.current = nextCommand;
            commandCompletedRef.current = false;

            const commandLabels = {
                'WAVE': '👋 WAVE',
                'CLAP': '👏 CLAP',
                'NOSE_TOUCH': '👃 TOUCH NOSE',
                'RAISE_HAND': '✋ RAISE HAND'
            };

            setCurrentCommand(commandLabels[nextCommand]);
            setCommandCompleted(false);
        } else {
            // All commands done, move to next phase
            handleNextPhase();
        }
    };

    const skipSession = () => {
        stopCamera();
        navigate('/dash');
    };

    return (
        <div className="cmd-session-container">
            <div
                className="cmd-background"
                style={{
                    backgroundColor: '#4aa0e7ff',
                    backgroundImage: `url(${snowBackground})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundBlendMode: 'overlay'
                }}
                aria-hidden="true"
            />

            {status !== 'intro_video' && (
                <div className="cmd-camera-widget">
                    <div className="cmd-camera-frame">

                        {/* PHASE 1: WARMUP (Camera On) */}
                        {lessonPhase === 'WARMUP' && isCameraOn && (
                            <>
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="cmd-camera-video"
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
                                        transform: 'scaleX(-1)'
                                    }}
                                />
                            </>
                        )}

                        {/* PHASE 2: PART_A (Snowball) */}
                        {lessonPhase === 'PART_A' && (
                            <div className="cmd-verbal-challenge-container">
                                <div className="cmd-snowfall-overlay" aria-hidden="true" />
                                <img src={snowballImg} alt="Snowball" className="cmd-snowball-img" />
                                <h1 className="cmd-big-sentence">
                                    <span className="cmd-highlight-word">Throw</span> the snowball high.
                                </h1>
                                <p className="cmd-instruction-sub">Say the <b>Bossy Verb</b> out loud!</p>
                            </div>
                        )}

                        {/* PHASE 3: PART_B (Quiz) */}
                        {lessonPhase === 'PART_B' && (
                            <div className="cmd-verbal-challenge-container" style={{ minHeight: '400px' }}>
                                <h2 className="cmd-quiz-title">Which one is a COMMAND?</h2>

                                <div className="cmd-sentence-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>

                                    {partBSentences.map((text, idx) => (
                                        <div
                                            key={idx}
                                            className="cmd-sentence-item"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '15px',
                                                padding: '15px',
                                                borderRadius: '12px',
                                                background: 'rgba(255, 255, 255, 0.95)',
                                                opacity: visibleSentences >= idx + 1 ? 1 : 0,
                                                transition: 'opacity 0.45s ease, transform 0.45s ease',
                                                transform: visibleSentences >= idx + 1 ? 'translateY(0)' : 'translateY(10px)'
                                            }}
                                        >
                                            <span className="cmd-number-badge" style={{
                                                background: '#FF5722', color: 'white',
                                                width: '35px', height: '35px', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center',
                                                borderRadius: '50%', fontWeight: 'bold'
                                            }}>{idx + 1}</span>
                                            <p style={{ margin: 0, color: '#333', fontSize: '1.2rem', fontWeight: '500' }}>{text}</p>
                                        </div>
                                    ))}

                                </div>
                            </div>
                        )}

                        {/* PHASE 4: PART_C (Missing Punctuation) */}
                        {lessonPhase === 'PART_C' && (
                            <div className="cmd-verbal-challenge-container" style={{ minHeight: '400px' }}>
                                <div className="cmd-snowball-animation">❄️</div>

                                <p className="cmd-instruction-sub">Find the COMMAND!</p>
                                <div className="cmd-sentence-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
                                    {partCSentences.map((text, i) => (
                                        <div key={i} className="cmd-sentence-item"
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.95)',
                                                opacity: visibleSentences >= i + 1 ? 1 : 0,
                                                transform: visibleSentences >= i + 1 ? 'translateY(0)' : 'translateY(10px)',
                                                transition: 'all 0.5s ease'
                                            }}>
                                            <span className="cmd-number-badge" style={{ background: '#2196F3', color: 'white', width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontWeight: 'bold' }}>{i + 1}</span>
                                            <p style={{ margin: 0, color: '#333', fontSize: '1.2rem', fontWeight: '500', fontFamily: 'monospace' }}>{text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Camera Off Placeholder */}
                        {lessonPhase === 'WARMUP' && !isCameraOn && (
                            <div className="cmd-camera-placeholder"><div className="camera-icon">📹</div></div>
                        )}

                        {/* Feedback Overlays */}
                        {commandCompleted && lessonPhase === 'WARMUP' && (
                            <div className="cmd-mini-feedback success">✅ Nice!</div>
                        )}
                        {commandCompleted && lessonPhase !== 'WARMUP' && (
                            <div className="cmd-feedback-overlay success">✅ Great Job!</div>
                        )}
                        {faceAbsent && lessonPhase === 'WARMUP' && <div className="cmd-mini-feedback warning">😶 Where did you go?</div>}

                    </div>
                </div>
            )}

            {/* Command text at bottom (Only for Warmup) */}
            {currentCommand && lessonPhase === 'WARMUP' && (
                <div className="cmd-word-display-container">
                    <div className="cmd-word-display" style={{ backgroundColor: commandCompleted ? '#4CAF50' : '#2196F3' }}>
                        {currentCommand}
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="cmd-main-content">
                {status === 'intro_video' && (
                    <div className="video-wrapper" style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        backgroundColor: '#000',
                        zIndex: 9999,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <video
                            src={commandsVideo}
                            autoPlay
                            controls
                            onEnded={handleVideoEnd}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <button
                            onClick={handleVideoEnd}
                            style={{
                                position: 'absolute',
                                bottom: '40px',
                                right: '40px',
                                padding: '15px 40px',
                                background: 'rgba(255, 255, 255, 0.2)',
                                color: 'white',
                                border: '2px solid rgba(255, 255, 255, 0.5)',
                                borderRadius: '50px',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                fontWeight: 'bold',
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.4)';
                                e.currentTarget.style.transform = 'scale(1.05)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                                e.currentTarget.style.transform = 'scale(1)';
                            }}
                        >
                            Skip Video ⏭️
                        </button>
                    </div>
                )}

                {status === 'active' && (
                    <div className="cmd-active-container">
                        <div className="cmd-controls" style={{
                            display: 'flex',
                            gap: '15px',
                            justifyContent: 'center',
                            marginTop: '20px'
                        }}>
                            {lessonPhase === 'WARMUP' && (
                                <button
                                    onClick={handleNextCommand}
                                    style={{
                                        padding: '12px 24px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        backgroundColor: '#4CAF50',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    Next Command
                                </button>
                            )}
                            <button
                                onClick={handleNextPhase}
                                style={{
                                    padding: '12px 24px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    backgroundColor: '#2196F3',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                Next Phase
                            </button>
                        </div>

                        <div style={{
                            marginTop: '20px',
                            padding: '15px',
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            borderRadius: '12px',
                            textAlign: 'center'
                        }}>
                            <p style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                                Current Phase: {lessonPhase}
                            </p>
                            <p style={{ margin: '10px 0 0 0', fontSize: '14px', color: '#666' }}>
                                Use the buttons above to navigate through the lesson
                            </p>
                        </div>
                    </div>
                )}

                {status === 'completed' && (
                    <div className="cmd-status-container">

                        {showEndButton && (
                            <div style={{
                                marginTop: '30px',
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
                        transform: translateY(20px);
                      }
                      to {
                        opacity: 1;
                        transform: translateY(0);
                      }
                    }
                  `}
                                </style>
                                <button
                                    onClick={() => navigate('/commandpagetwo')}
                                    style={{
                                        fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
                                        fontWeight: 800,
                                        color: 'white',
                                        fontSize: '18px',
                                        padding: '18px 35px',
                                        borderRadius: '8px',
                                        backgroundColor: '#4aa0e7',
                                        border: 'none',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 4px 15px rgba(74, 160, 231, 0.4)',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = '#3a8fd7';
                                        e.target.style.transform = 'translateY(-2px)';
                                        e.target.style.boxShadow = '0 6px 20px rgba(74, 160, 231, 0.5)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.backgroundColor = '#4aa0e7';
                                        e.target.style.transform = 'translateY(0)';
                                        e.target.style.boxShadow = '0 4px 15px rgba(74, 160, 231, 0.4)';
                                    }}
                                >
                                    Continue to Next Activity
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {status === 'error' && <div className="cmd-error-container"><p>{errorMessage}</p><button onClick={skipSession} className="cmd-skip-btn">Skip</button></div>}
            </div>
        </div>
    );
};

export default CommandsWarmUpSession;