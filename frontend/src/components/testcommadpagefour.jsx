import React, { useState, useEffect, useRef } from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useActivityTracking } from '../hooks/useActivityTracking';
import { updateScores } from '../utils/scoreTracking';

const CommandPagefour = () => {

  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [introAudioPlaying, setIntroAudioPlaying] = useState(true);
  const [bearImageSrc, setBearImageSrc] = useState('/bear.png');
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackGif, setFeedbackGif] = useState('');
  const [resultShown, setResultShown] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [showNextButton, setShowNextButton] = useState(false);

  // Camera states
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [pendingStream, setPendingStream] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  
  // Layout Refs for Scaling (From QuizthreeYearone)
  const imageRowRef = useRef(null);

  // ✅ Tracking with Local Timer
  const { recordMistake } = useActivityTracking();
  const [questionStartTimes, setQuestionStartTimes] = useState({});

  let consecutiveCorrect = 0;

  const questions = [
    {
      id: 'a',
      topic: 'About Shoes',
      options: [
        { id: 'a1', text: 'do you have your shoes', type: 'question' },
        { id: 'a2', text: 'i am wearing my shoes', type: 'statement' },
        { id: 'a3', text: 'put on your shoes', type: 'command' }
      ],
      correctAnswer: 'a3',
      correctText: 'put on your shoes'
    },
    {
      id: 'b',
      topic: 'About Homework',
      options: [
        { id: 'b1', text: 'we finished our homework', type: 'statement' },
        { id: 'b2', text: 'did you do your homework', type: 'question' },
        { id: 'b3', text: 'finish your homework now', type: 'command' }
      ],
      correctAnswer: 'b3',
      correctText: 'finish your homework now'
    },
    {
      id: 'c',
      topic: 'About the Park',
      options: [
        { id: 'c1', text: 'go to the park now', type: 'command' },
        { id: 'c2', text: 'are you going to the park', type: 'question' },
        { id: 'c3', text: 'we are at the park', type: 'statement' }
      ],
      correctAnswer: 'c1',
      correctText: 'go to the park now'
    },
    {
      id: 'd',
      topic: 'About Reading',
      options: [
        { id: 'd1', text: 'read this page quietly', type: 'command' },
        { id: 'd2', text: 'what book are you reading', type: 'question' },
        { id: 'd3', text: 'i like this book', type: 'statement' }
      ],
      correctAnswer: 'd1',
      correctText: 'read this page quietly'
    }
  ];

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // --------- Scaling Logic (From QuizthreeYearone) ----------
  useEffect(() => {
    const handleResize = () => {
      if (!imageRowRef.current) return;
      const width = window.innerWidth;

      // Apply scaling to prevent overlap on all screens > 576px
      if (width > 576) {
        const colFraction = 0.35; // Matches the col-lg-4 width roughly
        const targetColumnWidth = Math.min(width * colFraction, 560);
        const contentWidth = 560;
        const contentHeight = 500;
        const scale = Math.min(1, targetColumnWidth / contentWidth);

        imageRowRef.current.style.transform = `scale(${scale})`;
        imageRowRef.current.style.transformOrigin = 'top left';
        imageRowRef.current.style.width = `${contentWidth * scale}px`;
        imageRowRef.current.style.height = `${contentHeight * scale}px`;
      } else {
        // Reset for mobile
        imageRowRef.current.style.transform = '';
        imageRowRef.current.style.width = '';
        imageRowRef.current.style.height = '';
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial call
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ✅ Fix: Only set start time if not already set for this ID
  useEffect(() => {
    if (currentQuestionIndex < questions.length) {
      const qId = questions[currentQuestionIndex].id;
      if (!questionStartTimes[qId]) {
        setQuestionStartTimes(prev => ({
          ...prev,
          [qId]: new Date().toISOString()
        }));
        console.log(`⏱️ Started timer for ${qId}`);
      }
    }
  }, [currentQuestionIndex]);

  // Play intro audio on mount
  useEffect(() => {
    setIsAudioPlaying(true);
    const introAudio = new Audio('/commandfour.mp3');

    introAudio.play().catch((error) => {
      console.error("Intro audio playback failed:", error);
    });

    introAudio.onended = () => {
      setIntroAudioPlaying(false);
      setIsAudioPlaying(false);
    };

    // Fallback timeout
    const fallbackTimer = setTimeout(() => {
      setIntroAudioPlaying(false);
      setIsAudioPlaying(false);
    }, 60000);

    return () => {
      clearTimeout(fallbackTimer);
      introAudio.pause();
      introAudio.currentTime = 0;
    };
  }, []);

  const playAudio = (src, tempFeedback = null) => {
    return new Promise((resolve) => {
      if (isAudioPlaying) return;
      const audio = new Audio(src);
      setIsAudioPlaying(true);
      if (tempFeedback) setFeedback(tempFeedback);
      audio.play().catch((error) => {
        console.error("Audio playback failed:", error);
        setIsAudioPlaying(false);
        resolve();
      });
      audio.onended = () => {
        setIsAudioPlaying(false);
        if (!resultShown && attempts === 0) {
          setFeedback({});
        }
        resolve();
      };
    });
  };

  const handleOptionClick = (optionId) => {
    if (resultShown || isAudioPlaying || introAudioPlaying) return;
    setSelectedOption(optionId);
  };

  const navigateToNext = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setFeedback({});
      setFeedbackMessage('');
      setFeedbackGif('');
      setBearImageSrc('/bear.png');
      setResultShown(false);
      setAttempts(0);
      setShowNextButton(false);
      window.scrollTo(0, 0);
    } else {
      window.location.href = "/commandsfour";
    }
  };

  const handleTryAgain = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setFeedback({});
    setFeedbackMessage("");
    setFeedbackGif("");
    setBearImageSrc("/bear.png");
    setResultShown(false);
    setAttempts(0);
    setShowNextButton(false);
    setIsAudioPlaying(false);
    setScore(0);
    setQuestionsAnswered(0);
    consecutiveCorrect = 0;
    window.scrollTo(0, 0);
    setQuestionStartTimes({});
  };

  const autoAdvanceToNext = () => {
    setTimeout(() => {
      if (currentQuestionIndex + 1 < questions.length) {
        navigateToNext();
      } else {
        setShowNextButton(true);
      }
    }, 2000);
  };

  const checkAnswer = async () => {
    if (isAudioPlaying || introAudioPlaying) return;
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    const selectedOptionText = currentQuestion.options.find(o => o.id === selectedOption)?.text || "";
    const startTime = questionStartTimes[currentQuestion.id];

    // TRACKING
    await recordMistake({
        page_name: 'CommandPagefour',
        page_type: 'word_clicking',
        question_id: currentQuestion.id,
        question_text: currentQuestion.topic,
        correct_answer: currentQuestion.correctText,
        user_attempt: selectedOptionText,
        attempt_number: attempts + 1,
        mistake_type: isCorrect ? 'correct_answer' : 'wrong_selection',
        time_started: startTime,
        time_completed: new Date().toISOString()
    });

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setQuestionsAnswered((prev) => prev + 1);
      consecutiveCorrect++;
      updateScores(1, 0); 

      setFeedback({ [selectedOption]: 'correct' });

      if (consecutiveCorrect === 3) {
        setFeedbackMessage('✅ Wow! Three in a row!');
        setBearImageSrc('wow three in a row.gif');
        setFeedbackGif('wow three in a row.gif');
        playAudio('wow three in arow.mp3').then(() => {
          setBearImageSrc('/bear.png');
          if (currentQuestionIndex === questions.length - 1) {
            setShowNextButton(true);
          } else {
            autoAdvanceToNext();
          }
        });
      } else if (attempts === 0) {
        const feedbackOptions = [
          { message: `✅ Great job! "${currentQuestion.correctText}" is a command - it tells someone what to do!`, gif: 'Great job.gif', audio: 'Great job.mp3' },
          { message: `✅ Nice work! "${currentQuestion.correctText}" is a command - it tells someone what to do!`, gif: 'NICE WORK.gif', audio: 'NICE WORK.mp3' },
          { message: `✅ Correct! "${currentQuestion.correctText}" is a command - it tells someone what to do!`, gif: 'correct.gif', audio: 'correct.mp3' },
          { message: `✅ You are crushing it! "${currentQuestion.correctText}" is a command!`, gif: 'you are crushing it.gif', audio: 'you are crushing it.mp3' }
        ];
        const randomFeedback = feedbackOptions[currentQuestionIndex % feedbackOptions.length];
        setFeedbackMessage(randomFeedback.message);
        setBearImageSrc(randomFeedback.gif);
        setFeedbackGif(randomFeedback.gif);
        playAudio(randomFeedback.audio).then(() => {
          setBearImageSrc('/bear.png');
          if (currentQuestionIndex === questions.length - 1) {
            setShowNextButton(true);
          } else {
            autoAdvanceToNext();
          }
        });
      } else {
        setFeedbackMessage('✅ Well done!');
        setBearImageSrc('well done.gif');
        setFeedbackGif('well done.gif');
        playAudio('well done.mp3').then(() => {
          setBearImageSrc('/bear.png');
          if (currentQuestionIndex === questions.length - 1) {
            setShowNextButton(true);
          } else {
            autoAdvanceToNext();
          }
        });
      }
      setResultShown(true);

    } else {
      if (attempts === 0) {
        setAttempts(1);
        setFeedback({ [selectedOption]: 'incorrect' });
        setFeedbackMessage('Not quite! Remember, a command tells someone what to do. Try again!');
        setBearImageSrc('not quite try again.gif');
        setFeedbackGif('not quite try again.gif');
        playAudio('not quite try again.mp3').then(() => {
          setTimeout(() => {
            setSelectedOption(null);
            setBearImageSrc('/bear.png');
            setFeedbackGif('');
            setFeedback({});
            setFeedbackMessage('');
          }, 2000);
        });
      } else {
        setQuestionsAnswered((prev) => prev + 1);
        updateScores(0, 1); 
        setFeedback({ 
          [selectedOption]: 'incorrect',
          [currentQuestion.correctAnswer]: 'correct' 
        });
        setFeedbackMessage(`The command in this set is "${currentQuestion.correctText}".`);
        setBearImageSrc('Here is the correct answer.gif');
        setFeedbackGif('Here is the correct answer.gif');
        playAudio('here is the correct answer.mp3').then(() => {
          setBearImageSrc('/bear.png');
          if (currentQuestionIndex === questions.length - 1) {
            setShowNextButton(true);
          } else {
            autoAdvanceToNext();
          }
        });
        setResultShown(true);
      }
    }
  };

  // Camera logic
  useEffect(() => {
    const startCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false });
          setPendingStream(stream);
          setIsCameraOn(true);
        } catch (error) {
          setIsCameraOn(false);
        }
    };
    startCamera();
    return () => {
        if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    if (isCameraOn && pendingStream && videoRef.current) {
      videoRef.current.srcObject = pendingStream;
      streamRef.current = pendingStream;
      videoRef.current.play().catch(e => console.log(e));
      setPendingStream(null);
    }
  }, [isCameraOn, pendingStream]);

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'Comic Neue', sans-serif", overflowX: "hidden", width: "100%" }}>
       <style>{`
         @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
         @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
         @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
         
         /* --- UI Reference Structure CSS (From QuizthreeYearone) --- */
         .image-row {
            position: relative;
            top: 17vh;
            left: -17vh;
            display: flex;
            justify-content: flex-start;
            width: calc(100% + 40px);
            margin-left: -20px;
         }

         .underscore-img {
            width: 230px;
            height: auto;
            position: absolute;
            top: 0;
            margin-top: 85px;
            z-index: 2;
            padding-top: 35px;
            object-fit: contain;
            left: 10%;
         }

         .bear-img {
            width: 490px;
            height: auto;
            left: 70px;
            position: absolute;
            margin-top: 25px;
            z-index: 3;
            padding-top: 10px;
            object-fit: contain;
         }

         .quiz-task {
            text-align: left;
            max-width: 100%;
            font-size: clamp(24px, 3.5vw, 48px);
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
            box-sizing: border-box;
            margin-left: -7%;
            margin-top: 50px;
         }
         
         /* --- Command Page Specific Styles (Merged) --- */
         .option-card { 
            cursor: pointer; 
            padding: 1rem 1.5rem; 
            border-radius: 12px; 
            border: 3px solid #e0e0e0; 
            background: #fff; 
            transition: all 0.3s ease; 
            margin-bottom: 12px; 
            font-size: 24px; 
            font-weight: 500; 
         }
         .option-card:hover { border-color: #4DB9DE; background: #f8f9fa; }
         .option-card.selected { border-color: #4DB9DE; background: #e3f2fd; }
         .option-card.correct { border-color: #28a745; background: #d4edda; color: #155724; }
         .option-card.incorrect { border-color: #dc3545; background: #f8d7da; color: #721c24; }
         
         .topic-badge { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 8px 20px; 
            border-radius: 20px; 
            font-size: 20px; 
            font-weight: 600; 
            display: inline-block; 
            margin-bottom: 20px; 
         }

         /* Camera Widget (Standardized from QuizthreeYearone) */
          .camera-widget-container {
            position: absolute; top: 110%; left: 1%; z-index: 100;
            width: clamp(120px, 15vw, 180px); margin-top: -10px;
            aspect-ratio: 4/3; height: auto;
          }
          .camera-frame {
            width: 150%; height: 120%; border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0,0,0,0.3); position: relative;
            background: #2a2a2a; overflow: hidden;
          }
          .camera-video { width: 100%; height: 100%; object-fit: cover; }
          .camera-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background-color: #2a2a2a; color: #fff; }
          .camera-icon { font-size: 40px; }
          .camera-controls { position: absolute; bottom: 5px; right: 85px; z-index: 102; }
          .camera-control-btn {
             width: 24px; height: 24px; border-radius: 50%; border: none; background: white;
             display: flex; align-items: center; justify-content: center; cursor: pointer;
          }
          
          /* Fluid Buttons */
          .fluid-btn {
            font-size: clamp(14px, 1.5vw, 18px) !important;
            padding: clamp(10px, 1.5vw, 16px) clamp(16px, 2vw, 25px) !important;
          }

          /* --- RESPONSIVE OVERRIDES --- */
          /* TABLET & SMALL DESKTOP (577px - 1200px) */
          @media screen and (max-width: 1200px) {
             .quiz-task { margin-left: 0; font-size: clamp(20px, 4vw, 36px); text-align: left; padding-left: 15px; padding-right: 180px; }
             .col-lg-4, .col-md-4, .col-sm-4 { width: 35% !important; max-width: 35%; }
             .col-lg-8, .col-md-8, .col-sm-6 { width: 65% !important; max-width: 65%; }

             .image-row { position: relative; top: 20vh; left: -2vw; width: 560px; height: 500px; display: block; margin-left: -9vh; transform-origin: top left; }
             .underscore-img { width: 230px; height: 370px; top: 0; margin-top: 85px; left: 85px; }
             .bear-img { width: 490px; height: 475px; left: 105px; top: 0; margin-top: 25px; }
          }

          /* MOBILE (Max Width 576px) */
          @media screen and (max-width: 576px) {
             .container-fluid { height: auto; min-height: 100vh; }
             .row { display: flex; flex-direction: column-reverse; }
             
             .col-lg-4, .col-md-4, .col-sm-4, .col-xs-4 { width: 100% !important; max-width: 100%; }
             .col-lg-8, .col-md-8, .col-sm-6, .col-xs-6 { width: 100% !important; max-width: 100%; }

             .camera-widget-container {
                 position: relative !important; top: auto !important; left: auto !important;
                 margin: 0 auto 20px auto !important; display: block !important; width: 180px;
              }

              .quiz-task { text-align: left; font-size: 20px; padding: 0 10px; margin-top: 20px; }

             .image-row { position: relative; top: 0; left: 0; width: 100%; margin-left: 0; height: 250px; }
             .underscore-img { width: 140px; margin-top: 20px; }
             .bear-img { width: 220px; top: 10px; }
             
             .option-card { font-size: 18px; padding: 0.8rem 1rem; }
          }
          
           /* LAPTOP FIX */
           @media screen and (min-width: 1201px) and (max-width: 1500px) {
              .col-lg-4 { width: 35% !important; max-width: 35% !important; flex: 0 0 35% !important; }
              .col-lg-8 { width: 65% !important; max-width: 65% !important; flex: 0 0 65% !important; }
              .image-row { margin-left: 0 !important; margin-right: 0 !important; left: 0 !important; top: 15vh !important; }
              .quiz-task { text-align: left !important; margin-left: 0 !important; padding-right: 180px !important; }
           }
        `}</style>

      <main className="container-fluid bg-light py-4 min-vh-100 d-flex flex-column position-relative">
        <Header />
        
        {/* Banner Section - Background with Widgets Overlay */}
        <div className="position-relative w-100 mb-1" style={{ height: 'auto' }}>
          
          {/* Camera Widget (New Structure) */}
          <div className="camera-widget-container">
            <div className="camera-frame">
              {isCameraOn ? <video ref={videoRef} autoPlay playsInline muted className="camera-video"/> : <div className="camera-placeholder"><div className="camera-icon">📹</div></div>}
              <div className="camera-controls">
                <button className="camera-control-btn video-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
                </button>
              </div>
            </div>
          </div>

           {/* Scoreboard (Inlined Card) */}
           <div className="position-absolute" style={{ top: '10%', right: '2%', zIndex: 1000 }}>
             <div className="card shadow border-0" style={{ minWidth: '140px', borderRadius: '1rem', opacity: 0.97, background: 'linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)' }}>
              <div className="card-body py-2 px-3 d-flex flex-column align-items-center justify-content-center">
                <div className="d-flex flex-row gap-3 align-items-center">
                  <div className="text-center">
                    <span className="badge text-success mb-1" style={{ fontSize: '1.2rem' }}>Correct</span>
                    <div className="fw-bold text-black" style={{ fontSize: '1.6rem' }}>{score}</div>
                  </div>
                  <div className="text-center">
                    <span className="badge text-danger mb-1" style={{ fontSize: '1.2rem' }}>Wrong</span>
                    <div className="fw-bold text-black" style={{ fontSize: '1.6rem' }}>{questionsAnswered - score}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <img src="/commandspro/ACTIVITY 4.svg" alt="Header" className="img-fluid w-100" style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }} />
        </div>

        <div className="container">
          <div className="row">
            {/* Left Side - Image Row (Ref for Resizing) */}
            <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center" ref={imageRowRef}>
                <img src="/nouns/commands_.png" alt="Underscore" className="underscore-img" />
                <img src={bearImageSrc} alt="Bear" className="bear-img" />
              </div>
            </div>

            {/* Right Side - Quiz Content */}
            <div className="col-lg-8 col-md-8 col-sm-6 col-xs-6">
              <div className="quiz-task">
                <p style={{ fontSize: 'clamp(22px, 3vw, 32px)', marginBottom: '10px' }}><strong>Find the Command + Add Punctuation</strong></p>
                <p style={{ fontSize: 'clamp(18px, 2.5vw, 24px)', marginBottom: '20px' }}>
                  Each question has 3 sentences. One is a command, one is a statement, and one is a question.
                  <br />
                  <span style={{ color: '#4DB9DE', fontWeight: 'bold' }}>✅ Tap or choose the command</span>
                </p>
                
                <div className="container mt-4 p-0">
                  <div className="card-body p-0">
                    <div className="text-center mb-3"><span className="topic-badge">🔹 {currentQuestionIndex + 1}. {questions[currentQuestionIndex].topic}</span></div>
                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                      {questions[currentQuestionIndex].options.map((option, index) => {
                        const labels = ['a', 'b', 'c'];
                        const isSelected = selectedOption === option.id;
                        const optionStatus = feedback[option.id];
                        return (
                          <div key={option.id} onClick={() => handleOptionClick(option.id)} className={`option-card ${isSelected && !optionStatus ? 'selected' : ''} ${optionStatus === 'correct' ? 'correct' : ''} ${optionStatus === 'incorrect' ? 'incorrect' : ''}`}>
                            <span className="option-label">{labels[index]}) </span>{option.text}
                          </div>
                        );
                      })}
                    </div>
                    {!resultShown && (<div className="text-center mt-4"><button className="btn btn-success" style={{ fontSize: '23px', padding: '10px 30px' }} onClick={checkAnswer} disabled={selectedOption === null || isAudioPlaying || introAudioPlaying}>Check Answer</button></div>)}
                    {feedbackMessage && (<div className="alert alert-info mt-4" style={{ maxWidth: '600px', margin: '20px auto 0' }}><p style={{ fontWeight: '600', fontSize: '22px', margin: 0 }}>{feedbackMessage}</p></div>)}
                  </div>
                </div>

                <div className="d-flex justify-content-center align-items-center gap-4 mt-4 mb-4">
                  <button 
                    className="btn btn-outline-danger fluid-btn" 
                    style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', borderRadius: '6px', opacity: (currentQuestionIndex === questions.length - 1 && resultShown) ? 1 : 0.5, cursor: (currentQuestionIndex === questions.length - 1 && resultShown) ? 'pointer' : 'not-allowed' }} 
                    onClick={handleTryAgain} 
                    disabled={!(currentQuestionIndex === questions.length - 1 && resultShown) || isAudioPlaying || introAudioPlaying}
                  >
                    TRY AGAIN
                  </button>
                  <button 
                    className="btn fluid-btn" 
                    style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', backgroundColor: '#4DB9DE', borderRadius: '6px', opacity: (currentQuestionIndex === questions.length - 1 && resultShown) ? 1 : 0.5, cursor: (currentQuestionIndex === questions.length - 1 && resultShown) ? 'pointer' : 'not-allowed' }} 
                    onClick={navigateToNext} 
                    disabled={!(currentQuestionIndex === questions.length - 1 && resultShown) || isAudioPlaying || introAudioPlaying}
                  >
                    {currentQuestionIndex + 1 < questions.length ? 'NEXT QUESTION' : 'NEXT QUESTION'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="quiz-footer" style={{ width: '100%', position: 'relative', marginTop: '8%', marginBottom: 0, zIndex: 5 }}>
          <img src="/footer.png" alt="Footer" className="img-fluid" style={{ objectFit: 'cover', display: 'block', marginBottom: 0 }} />
        </footer>
      </main>
    </div>
  );
};

export default CommandPagefour;