import React from 'react';
import { Play } from 'lucide-react';

const InteractiveVideoQuiz = () => {
 
  const videoUrl = "/nouns 1.mp4";
  const isVideoEnded = false;
  const isPlaying = false;
  const isListening = false;
  const transcript = '';
  const showTranscription = false;
  const audioTranscription = '';
  const isGifVisible = false;
  const gifSrc = "/nouns 1.gif";
  const videoOpacity = 1;
  const gifOpacity = 0;
  const showControls = true;
  const isTransitioning = false;
  const conversationState = 'waiting';
  const showInstruction = false;
  const currentQuestionIndex = 0;

  const questions = [
    { question: "Is pilot a person, place or a thing?", correctAnswer: "person" },
    { question: "Do you know what a pilot does?", correctAnswer: "a person who flies an aircraft" },
    { question: "Is library a person, place or a thing?", correctAnswer: "place" },
    { question: "What is a library?", correctAnswer: "a place where books are kept" },
    { question: "Is ball a person, place or a thing?", correctAnswer: "thing" },
    { question: "What do we do with a ball?", correctAnswer: "we play games and sports with it" },
    { question: "Do you have a favorite sport? what is it?", correctAnswer: "any sport from the list" }
  ];

  return (
    <>
      <style>{`
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .hover-grow { transition: transform 0.3s ease; }
        .hover-grow:hover { transform: translateY(-5px); }
        .hover-grow-lg { transition: transform 0.3s ease; }
        .hover-grow-lg:hover { transform: scale(1.1); }
        .crossfade-layer { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; transition: opacity 420ms ease-in-out; }
        .transparent-mic-wrapper { display: flex; justify-content: center; align-items: center; }
        .transparent-mic-btn {
          width: 200px; height: 200px; border-radius: 50%; border: none; background: transparent; color: white;
          cursor: pointer; font-family: 'Comic Sans MS', cursive; display: flex; flex-direction: column; align-items: center;
          justify-content: center; position: relative; box-shadow: none; transition: all 0.3s ease; backdrop-filter: none;
        }
        .mic-icon { font-size: 2.8rem; pointer-events: none; z-index: 2; }
        .mic-label { margin-top: 8px; font-size: 1rem; font-weight: bold; color: white; pointer-events: none; z-index: 2; }
        .idle-glow { animation: idleGlow 2s infinite ease-in-out; box-shadow: 0 0 15px rgba(0, 255, 255, 0.5), 0 0 30px rgba(0, 255, 255, 0.2); }
        @keyframes idleGlow {
          0%, 100% { box-shadow: 0 0 15px rgba(0, 255, 255, 0.5), 0 0 30px rgba(0, 255, 255, 0.2); }
          50% { box-shadow: 0 0 25px rgba(0, 255, 255, 0.8), 0 0 45px rgba(0, 255, 255, 0.3); }
        }
        .recording { animation: redGlow 1.6s infinite ease-in-out; box-shadow: 0 0 20px rgba(255, 0, 0, 0.6), 0 0 40px rgba(255, 0, 0, 0.3); }
        @keyframes redGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 0, 0, 0.6), 0 0 40px rgba(255, 0, 0, 0.3); }
          50% { box-shadow: 0 0 30px rgba(255, 0, 0, 0.8), 0 0 55px rgba(255, 0, 0, 0.4); }
        }
      `}</style>

      <div className="position-relative w-100 vh-100 overflow-hidden bg-dark">
        {/* Video/GIF Container */}
        <div className="position-relative w-100 h-100">
          {/* Video Layer */}
          <video
            className="crossfade-layer"
            style={{ zIndex: 0, opacity: videoOpacity }}
            muted
            loop
            preload="auto"
            playsInline
          >
            <source src={videoUrl} type="video/mp4" />
          </video>

          {/* GIF Layer */}
          {isGifVisible && (
            <img
              src={gifSrc}
              className="crossfade-layer"
              alt="Background animation"
              style={{ zIndex: 1, opacity: gifOpacity, pointerEvents: 'none' }}
            />
          )}
        </div>

        {/* Video Controls (only for nouns 1.mp4) */}
        {videoUrl === '/nouns 1.mp4' && !isVideoEnded && (
          <>
            {!isPlaying && (
              <div className="position-absolute top-50 start-50 translate-middle" style={{ zIndex: 20 }}>
                <button
                  disabled={true}
                  className="btn btn-success rounded-circle p-5 shadow-lg border-white border-5 hover-grow-lg"
                  style={{ animation: 'pulse 2s infinite' }}
                >
                  <Play size={80} fill="currentColor" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Quiz Interface (for pilot, library, and ball questions) */}
        {isGifVisible && (
          <>
            {/* Background Overlay (transparent) */}
            <div
              className="position-absolute top-0 start-0 w-100 h-100"
              style={{ background: 'transparent', zIndex: 10 }}
            />

            {/* Quiz Content */}
            <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-end align-items-center p-4" style={{ zIndex: 20 }}>
              <div className="w-100" style={{ maxWidth: '64rem' }}>
                {/* Microphone Button */}
                <div className="text-center mb-5">
                  <div className="transparent-mic-wrapper">
                    <button
                      disabled={true}
                      className={`transparent-mic-btn ${isListening ? 'recording' : 'idle-glow'}`}
                      style={{ opacity: 0.5 }}
                    >
                      <span className="mic-icon">🎤</span>
                      <span className="mic-label">
                        {isListening ? 'Listening...' : 'Tap to Talk'}
                      </span>
                    </button>
                  </div>
                </div>

                <div style={{ height: '2.5rem' }}></div>

                {/* Question Card */}
                <div
                  className="text-center mb-2 hover-grow"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0, 123, 255, 0.3), rgba(0, 198, 255, 0.3))',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '36px',
                    overflow: 'hidden',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <div className="shadow-lg position-relative" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                    <div className="card-body p-5">
                      <h2
                        className="display-4 fw-bold mb-4"
                        style={{
                          color: '#ffffff',
                          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8), 0 0 8px rgba(0, 0, 0, 0.5)',
                          fontFamily: 'Comic Sans MS, cursive'
                        }}
                      >
                        {questions[currentQuestionIndex].question}
                      </h2>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default InteractiveVideoQuiz;