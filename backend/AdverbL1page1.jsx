import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";

const PictureMatchingQuiz = () => {
  const navigate = useNavigate();
  // Audio refs for correct/wrong
  const correctAudioRef = useRef(null);
  const wrongAudioRef = useRef(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showBlast, setShowBlast] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedMatches, setSelectedMatches] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [lastResults, setLastResults] = useState([]);
  const blastRef = useRef(null);

  // Picture and word data
  const pictureData = [
    { id: 1, image: "/sing copy.jpg", correctWord: "loudly", description: "child singing" },
    { id: 2, image: "/run copy.jpg", correctWord: "quickly", description: "child running" },
    { id: 3, image: "/fight copy.jpg", correctWord: "angrily", description: "children fighting" },
    { id: 4, image: "/gif copy.jpg", correctWord: "happily", description: "child smiling with present" },
    { id: 5, image: "/sleep copy.jpg", correctWord: "quietly", description: "child sleeping" }
  ];

  // Shuffle words for each quiz session
  const originalWords = ["loudly", "quickly", "angrily", "happily", "quietly"];
  const [wordOptions, setWordOptions] = useState([]);

  useEffect(() => {
    // Fisher-Yates shuffle
    const arr = [...originalWords];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setWordOptions(arr);
  }, []);

  // Audio files configuration
  const audioFiles = useRef({
    wrong: new Audio("/wrong.mp3"),
    correct: new Audio("/correct.mp3"),
    threeInARow: new Audio("/wow three in arow.mp3"),
    greatJob: new Audio("/Great job.mp3"),
  });

  const feedbackConfig = {
    wrong: { gif: "/bear.png", bufferTime: 300, preloadTime: 100 },
    correct: { gif: "/bear.png", bufferTime: 300, preloadTime: 100 },
    threeInARow: { gif: "/wow three in a row.gif", bufferTime: 400, preloadTime: 200 },
    greatJob: { gif: "/Great job.gif", bufferTime: 200, preloadTime: 100 },
    default: { gif: "/bear.png", bufferTime: 0, preloadTime: 0 }
  };

  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => setShowConfetti(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  const playAudioAndGif = (audioKey, gifKey) => {
    setIsAudioPlaying(true);
    Object.values(audioFiles.current).forEach(audio => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) {}
    });

    const audio = audioFiles.current[audioKey];
    const config = feedbackConfig[gifKey] || feedbackConfig.default;
    const bearImg = document.querySelector('.bear-img');

    if (!audio || !bearImg) {
      setIsAudioPlaying(false);
      return;
    }

    const gif = new window.Image();
    gif.src = config.gif;

    let playTimeout;
    let endTimeout;

    const cleanup = () => {
      if (playTimeout) clearTimeout(playTimeout);
      if (endTimeout) clearTimeout(endTimeout);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('error', onError);
    };

    const onPlay = () => {
      bearImg.src = gif.src;
    };

    const onEnd = () => {
      endTimeout = setTimeout(() => {
        bearImg.src = feedbackConfig.default.gif;
        setIsAudioPlaying(false);
        cleanup();
      }, config.bufferTime);
    };

    const onError = () => {
      setIsAudioPlaying(false);
      cleanup();
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('error', onError);

    audio.play().catch(e => {
      setIsAudioPlaying(false);
      cleanup();
    });
  };

  const handleImageClick = (pictureId) => {
    if (isAudioPlaying) return;
    if (selectedMatches[pictureId]) return;
    setSelectedImage(pictureId);
  };

  const [showCorrectLineForRow, setShowCorrectLineForRow] = useState(null);

  const handleWordClick = (word) => {
    if (isAudioPlaying || selectedImage === null) return;
    if (!window.imageWrongAttempts) window.imageWrongAttempts = {};
    const wrongAttempts = window.imageWrongAttempts[selectedImage] || 0;
    if (wrongAttempts >= 2 && !window.imageAllowRetryAfterShow) return;

    const picture = pictureData.find(p => p.id === selectedImage);
    const isCorrect = picture.correctWord === word;

    setSelectedMatches(prev => ({
      ...prev,
      [selectedImage]: word
    }));

    if (isCorrect) {
      const newConsecutiveCorrect = consecutiveCorrect + 1;
      setConsecutiveCorrect(newConsecutiveCorrect);
      setCorrectCount(prev => prev + 1);
      setAttemptCount(prev => prev + 1);

      if (correctCount + 1 === pictureData.length) {
        // All correct - show great job feedback
        if (correctAudioRef.current) {
          correctAudioRef.current.currentTime = 0;
          correctAudioRef.current.play();
          const onEnded = () => {
            playAudioAndGif('greatJob', 'greatJob');
            correctAudioRef.current.removeEventListener('ended', onEnded);
          };
          correctAudioRef.current.addEventListener('ended', onEnded);
        }
      } else if (newConsecutiveCorrect >= 3 && newConsecutiveCorrect % 3 === 0) {
        // Three in a row - special celebration
        if (audioFiles.current.threeInARow) {
          audioFiles.current.threeInARow.currentTime = 0;
          audioFiles.current.threeInARow.play();
          playAudioAndGif('threeInARow', 'threeInARow');
        }
      } else {
        // Single correct answer
        if (correctAudioRef.current) {
          correctAudioRef.current.currentTime = 0;
          correctAudioRef.current.play();
          playAudioAndGif('correct', 'correct');
        }
      }

      setShowBlast(true);
      setTimeout(() => setShowBlast(false), 1000);
      setSelectedImage(null);
      setShowCorrectLineForRow(null);
      if (window.imageWrongAttempts) window.imageWrongAttempts[selectedImage] = 0;
      if (window.imageAllowRetryAfterShow) delete window.imageAllowRetryAfterShow[selectedImage];
      return;
    }

    // Incorrect answer handling
    setConsecutiveCorrect(0);
    setWrongCount(prev => prev + 1);

    if (!window.imageWrongAttempts) window.imageWrongAttempts = {};
    window.imageWrongAttempts[selectedImage] = (window.imageWrongAttempts[selectedImage] || 0) + 1;

    if (wrongAudioRef.current) {
      wrongAudioRef.current.currentTime = 0;
      wrongAudioRef.current.play();
      playAudioAndGif('wrong', 'wrong');
    }

    setTimeout(() => {
      setSelectedMatches(prev => {
        const updated = { ...prev };
        delete updated[selectedImage];
        return updated;
      });
      setSelectedImage(null);
    }, 1000);
  };

  const handleTryAgain = () => {
    setSelectedMatches({});
    setSelectedImage(null);
    setAttemptCount(0);
    setCorrectCount(0);
    setWrongCount(0);
    setConsecutiveCorrect(0);
    setLastResults([]);
    setShowBlast(false);
    setShowConfetti(false);
    setIsAudioPlaying(false);

    const bearImg = document.querySelector('.bear-img');
    if (bearImg) {
      bearImg.src = feedbackConfig.default.gif;
    }
    window.imageWrongAttempts = {};
    window.imageAllowRetryAfterShow = {};
  };

  const containerRef = useRef(null);
  const imageRefs = useRef({});
  const wordRefs = useRef({});
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [containerRectState, setContainerRectState] = useState(null);
  const [imageRects, setImageRects] = useState({});
  const [wordRects, setWordRects] = useState({});

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `@keyframes dashMove { to { stroke-dashoffset: -16; } }`;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  React.useLayoutEffect(() => {
    const updateRects = () => {
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (!containerRect) return;
      setContainerRectState(containerRect);
      setContainerSize({
        width: containerRect.width,
        height: containerRect.height
      });

      const newImageRects = {};
      const newWordRects = {};

      pictureData.forEach((picture) => {
        const imgEl = imageRefs.current[picture.id];
        if (imgEl) {
          newImageRects[picture.id] = imgEl.getBoundingClientRect();
        }
      });

      wordOptions.forEach((word) => {
        const wordEl = wordRefs.current[word];
        if (wordEl) {
          newWordRects[word] = wordEl.getBoundingClientRect();
        }
      });

      setImageRects(newImageRects);
      setWordRects(newWordRects);
    };

    updateRects();
    window.addEventListener('resize', updateRects);
    let observer;
    if (containerRef.current && window.ResizeObserver) {
      observer = new ResizeObserver(updateRects);
      observer.observe(containerRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateRects);
      if (observer) observer.disconnect();
    };
  }, [selectedMatches, wordOptions]);

  return (
    <>
      <audio ref={correctAudioRef} src="/correct.mp3" preload="auto" />
      <audio ref={wrongAudioRef} src="/wrong.mp3" preload="auto" />
      <div style={{
        backgroundColor: "white",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Comic Neue', sans-serif"
      }}>
        <style>
          {`
            @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');

            .bear-section {
              position: relative;
              width: 490px;
              height: 475px;
              margin: 0 auto;
            }

            .underscore-img {
              width: 230px;
              height: 345px;
              position: absolute;
              top: 400px;
              margin-top: 85px;
              z-index: 2;
              padding-top: 3px;
              left: 115px;
            }

            .bear-img {
              width: 490px;
              height: 475px;
              left: 150px;
              position: absolute;
              margin-top: 3px;
              z-index: 3;
              padding-top: 10px;
              top: 400px;
            }

            .quiz-task {
              font-size: clamp(24px, 4vw, 36px);
              font-family: 'Comic Neue', sans-serif;
              font-weight: bold;
              color: #333;
              margin-bottom: 200px;
            }

            .matching-container {
              display: flex;
              gap: 552px;
              align-items: flex-start;
              justify-content: center;
              margin-top: -28px;
            }

            .images-column {
              display: flex;
              flex-direction: column;
              gap: 50px;
              align-items: center;
              width: 200px;
              left: -77px;
            }

            .image-item {
              font-size: 48px;
              width: 130px;
              height: 110px;
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 10px 0;
              cursor: pointer;
              border: 1px solid #ccc;
              border-radius: 8px;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              transition: all 0.3s ease;
              background: white;
              padding: 5px;
            }

            .image-item:hover {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
            }

            .match-image {
              width: 100%;
              height: 100%;
              object-fit: contain;
              border-radius: 8px;
            }

            .words-column {
              display: flex;
              flex-direction: column;
              gap: 110px;
              align-items: center;
              width: 130px;
              max-width: 100%;
              min-height: 600px;
              height: 160px;
              left: -153px;
            }

            .word-button {
              background: white;
              border: 2px solid #ccc;
              border-radius: 25px;
              padding: 18px 32px;
              font-size: 28px;
              font-weight: bold;
              font-family: 'Comic Neue', sans-serif;
              cursor: pointer;
              transition: all 0.3s ease;
              color: #333;
              min-width: 220px;
              min-height: 80px;
            }

            .word-button:hover:not(:disabled) {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              transform: translateY(-2px);
              box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            }

            .word-button:disabled {
              opacity: 0.5;
              cursor: not-allowed;
            }

            .word-button.selected {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              border-color: #007bff;
            }

            .word-button.used {
              background: #6c757d;
              color: white;
              border-color: #6c757d;
            }

            @keyframes fall {
              0% {
                transform: translateY(0) rotate(0deg);
                opacity: 1;
              }
              100% {
                transform: translateY(100vh) rotate(360deg);
                opacity: 0;
              }
            }

            @keyframes blast {
              0% {
                transform: translate(-50%, -50%) scale(0);
                opacity: 0;
              }
              50% {
                transform: translate(-50%, -50%) scale(1.5);
                opacity: 1;
              }
              100% {
                transform: translate(-50%, -50%) scale(3);
                opacity: 0;
              }
            }

            .action-buttons {
              margin-top: 40px;
              display: flex;
              gap: 15px;
              justify-content: center;
              flex-wrap: wrap;
            }

            .btn-custom {
              padding: 12px 24px;
              font-family: 'Sen', sans-serif;
              font-weight: 800;
              font-size: 14px;
              border-radius: 8px;
              border: none;
              cursor: pointer;
              transition: all 0.3s ease;
            }

            .btn-try-again {
              background: white;
              color: #dc3545;
              border: 2px solid #dc3545;
            }

            .btn-try-again:hover {
              background: #dc3545;
              color: white;
            }

            .btn-next {
              background: #007bff;
              color: white;
            }

            .btn-next:hover {
              background: #0056b3;
            }

            .footer-container {
              margin-top: auto;
              height: 120px;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .footer-image {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }

            @media (max-width: 768px) {
              .matching-container {
                flex-direction: column;
                gap: 30px;
              }

              .quiz-task {
                font-size: 24px;
                text-align: center;
              }

              .word-button {
                font-size: 14px;
                padding: 10px 16px;
                min-width: 120px;
              }
            }
          `}
        </style>

        <Header />

        <div
          className="position-absolute"
          style={{ marginTop: '18%', right: '1%', zIndex: 1000 }}
        >
          <div className="card shadow border-0" style={{ minWidth: '140px', borderRadius: '1rem', opacity: 0.97, background: 'linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)' }}>
            <div className="card-body py-2 px-3 d-flex flex-column align-items-center justify-content-center">
              <div className="d-flex flex-row gap-3 align-items-center">
                <div className="text-center">
                  <span className="badge text-success mb-1" style={{ fontSize: '1.2rem' }}>Correct</span>
                  <div className="fw-bold text-black" style={{ fontSize: '1.6rem' }}>{correctCount}</div>
                </div>
                <div className="text-center">
                  <span className="badge text-danger mb-1" style={{ fontSize: '1.2rem' }}>Wrong</span>
                  <div className="fw-bold text-black" style={{ fontSize: '1.6rem' }}>{wrongCount}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="position-relative w-100 mb-1" style={{ height: 'auto', overflow: 'hidden' }}>
          <img
            src="/noun1_frame.svg"
            alt="Header Background"
            className="img-fluid w-100"
            style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
          />
        </div>

        <div className="container">
          <div className="row">
            <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
            <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>
            <div className="col-lg-9 col-md-9 col-sm-7 col-xs-12">
              <div className="d-flex align-items-center mb-8" style={{ width: '100%', position: 'relative', left: '-1px' }}>
                <div className="quiz-task text-left" style={{ marginBottom: '3vw', width: '80vw', maxWidth: '1200px', margin: '5vw auto', marginLeft: '-35px' }}>
                  <span className="">Look at each picture. Match it to the way the action is done.</span>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1">
                  <div className="matching-container" style={{ position: 'relative' }} ref={containerRef}>
                    <svg
                      width={containerSize.width}
                      height={containerSize.height}
                      style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 0 }}
                    >
                      {showCorrectLineForRow !== null && (() => {
                        const picture = pictureData.find(p => p.id === showCorrectLineForRow);
                        if (!picture) return null;
                        const imageRect = imageRects[picture.id];
                        const wordRect = wordRects[picture.correctWord];
                        const containerRect = containerRectState;
                        if (!imageRect || !wordRect || !containerRect) return null;
                        const startX = imageRect.right - containerRect.left;
                        const startY = imageRect.top + imageRect.height / 2 - containerRect.top;
                        const endX = wordRect.left - containerRect.left;
                        const endY = wordRect.top + wordRect.height /2 -containerRect.top;
                        return (
                          <path
                            key={picture.id + '-correct'}
                            d={`M ${startX} ${startY} L ${endX} ${endY}`}
                            stroke={'green'}
                            strokeWidth="5"
                            strokeDasharray="8,5"
                            fill="none"
                            style={{ animation: 'dashMove 1.2s linear infinite' }}
                          />
                        );
                      })()}
                      {pictureData.map((picture) => {
                        const matchWord = selectedMatches[picture.id];
                        if (!matchWord) return null;
                        const imageRect = imageRects[picture.id];
                        const wordRect = wordRects[matchWord];
                        const containerRect = containerRectState;
                        if (!imageRect || !wordRect || !containerRect) return null;
                        const startX = imageRect.right - containerRect.left;
                        const startY = imageRect.top + imageRect.height / 2 - containerRect.top;
                        const endX = wordRect.left - containerRect.left;
                        const endY = wordRect.top + wordRect.height / 2 - containerRect.top;
                        const isCorrect = picture.correctWord === matchWord;
                        return (
                          <path
                            key={picture.id}
                            d={`M ${startX} ${startY} L ${endX} ${endY}`}
                            stroke={isCorrect ? 'green' : 'red'}
                            strokeWidth="5"
                            strokeDasharray="8,5"
                            fill="none"
                            style={{ animation: 'dashMove 1.2s linear infinite' }}
                          />
                        );
                      })}
                    </svg>

                    <div className="images-column" style={{ position: 'relative', zIndex: 1 }}>
                      {pictureData.map((picture) => {
                        const isMatched = selectedMatches[picture.id];
                        const isSelected = selectedImage === picture.id;
                        return (
                          <div
                            key={picture.id}
                            className="image-item"
                            ref={el => imageRefs.current[picture.id] = el}
                            onClick={() => handleImageClick(picture.id)}
                            style={{
                              ...(isSelected ? { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' } : {}),
                              border: '3px solid #ccc',
                              boxShadow: 'none'
                            }}
                          >
                            <img
                              src={picture.image}
                              alt={picture.description}
                              className="match-image"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div 
                              style={{ 
                                display: 'none',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                textAlign: 'center',
                                borderRadius: '8px'
                              }}
                            >
                              {picture.description}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="words-column" style={{ position: 'relative', zIndex: 1 }}>
                      {wordOptions.map((word) => {
                        const isUsed = Object.values(selectedMatches).includes(word);
                        const isSelectable = selectedImage !== null && !isUsed && !isAudioPlaying;
                        return (
                          <button
                            key={word}
                            ref={el => wordRefs.current[word] = el}
                            className={`word-button${isUsed ? ' used' : ''}`}
                            onClick={() => isSelectable ? handleWordClick(word) : undefined}
                            disabled={!isSelectable}
                            style={{
                              visibility: 'visible',
                              opacity: isUsed ? 0.5 : 1,
                              background: '#fff',
                              color: isUsed ? 'black' : '#000',
                              border: '3px solid #ccc',
                              boxShadow: 'none'
                            }}
                          >
                            {word}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="action-buttons">
                <button
                  className="btn btn-outline-danger"
                  style={{
                    fontFamily: "'Sen', sans-serif",
                    fontWeight: 800,
                    color: 'black',
                    fontSize: '15px',
                    padding: '16px 25px',
                    borderRadius: '6px',
                    transition: 'background-color 0.3s ease',
                  }}
                  onClick={handleTryAgain}
                  disabled={isAudioPlaying}
                >
                  TRY AGAIN
                </button>
                <button
                  className="btn btn-primary"
                  style={{
                    fontFamily: "'Sen', sans-serif",
                    fontWeight: 'bold',
                    color: 'white',
                    fontSize: '15px',
                    padding: '16px 25px',
                    borderRadius: '6px',
                    transition: 'background-color 0.3s ease',
                    backgroundColor: '#0B5ED7',
                    cursor: correctCount === pictureData.length && !isAudioPlaying ? 'pointer' : 'not-allowed',
                    opacity: correctCount === pictureData.length ? 1 : 0.5
                  }}
                  onClick={() => navigate('/adverbpage3')}
                  disabled={correctCount !== pictureData.length || isAudioPlaying}
                >
                  NEXT QUESTION
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-container">
          <img
            src="/footer.png"
            alt="Footer"
            className="footer-image"
          />
        </div>
      </div>
    </>
  );
};

export default PictureMatchingQuiz;