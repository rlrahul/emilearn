import React, { useRef, useState, useEffect } from 'react';

const CameraWidget = ({ style, className }) => {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [cameraError, setCameraError] = useState('');
    const [pendingStream, setPendingStream] = useState(null);

    const startCamera = async () => {
        try {
            if (streamRef.current) return; // Already running

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                },
                audio: false
            });

            console.log('✅ Got camera stream!', stream);

            // Store stream and set isCameraOn to true
            setPendingStream(stream);
            setIsCameraOn(true);
            setCameraError('');

        } catch (error) {
            console.error('❌ Camera access failed:', error);
            setCameraError('Could not access camera');
            setIsCameraOn(false);
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            streamRef.current = null;
            setIsCameraOn(false);
            console.log('📹 Camera stopped');
        }
    };

    // Effect to set stream when video element is mounted
    useEffect(() => {
        if (isCameraOn && pendingStream && videoRef.current) {
            console.log('📹 Video element is now ready! Setting stream...');
            videoRef.current.srcObject = pendingStream;
            streamRef.current = pendingStream;

            // Try to play
            videoRef.current.play()
                .catch(e => console.log('⚠️ Play error (might be ok):', e));

            // Clear pending stream
            setPendingStream(null);
        }
    }, [isCameraOn, pendingStream]);

    // Start camera when component mounts
    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    return (
        <div className={`camera-widget mt-3 ${className || ''}`} style={style}>
            {/* Intrinsic Styles */}
            <style>
                {`
          .camera-frame {
            width: 100%;
            height: 100%;
            border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
            position: relative;
            background-color: #f8f8f8ff;
            overflow: hidden;
          }

          /* User-requested Desktop Styles - Consolidating QuizPageOne feel with Hanging Position */
          .camera-widget {
             position: absolute;
             top: 115%;
             left: 7%; /* Mirror ScoreBoard right: 1% */
             z-index: 100;
             width: clamp(200px, 20vw, 296px);
             aspect-ratio: 16/9;
             height: auto;
             min-height: 120px;
          }

          /* Tablet Adjustment to prevent banner overlap */
          @media screen and (max-width: 1200px) {
            .camera-widget {
              width: clamp(150px, 25vw, 220px);
            }
          }

          /* Mobile Adjustment */
          @media screen and (max-width: 600px) {
            .camera-widget {
              top: 102%;
              left: 2%;
              width: 120px; /* Smaller for mobile */
              min-width: 100px;
            }
          }

          .camera-video {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .camera-placeholder {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #2a2a2a;
            color: #fff;
          }

          .camera-icon {
            font-size: 40px;
          }

          .camera-controls {
            position: absolute;
            bottom: 8px;
            right: 89px; /* Matches previous specific styling */
            display: flex;
            gap: 6px;
            z-index: 10;
          }
          
          /* If we want the button centered or somewhere else in a reusable widget, 
             we might need to adjust 'right: 89px' which looks very specific to the quiz layout.
             For now, I'll keep it to preserve the exact look. */

          .camera-control-btn {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            border: none;
            background-color: rgba(255, 255, 255, 0.95);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
            color: black;
          }

          .camera-control-btn:hover {
            background-color: rgba(255, 255, 255, 1);
            transform: scale(1.1);
          }
        `}
            </style>

            <div className="camera-frame">
                {isCameraOn ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="camera-video"
                    />
                ) : (
                    <div className="camera-placeholder">
                        <div className="camera-icon">📹</div>
                    </div>
                )}

                {/* Camera Controls */}
                <div className="camera-controls">
                    <button
                        className="camera-control-btn"
                        onClick={() => isCameraOn ? stopCamera() : startCamera()}
                        title={isCameraOn ? "Stop Camera" : "Start Camera"}
                    >
                        {isCameraOn ? (
                            /* Stop Icon (Square) */
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <rect x="6" y="6" width="12" height="12" rx="2" />
                            </svg>
                        ) : (
                            /* Start/Video Icon */
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CameraWidget;