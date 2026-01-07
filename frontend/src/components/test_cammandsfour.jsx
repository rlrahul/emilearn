import React, { useState, useRef, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import Header from './Header';
import { useNavigate } from "react-router-dom";
import { useActivityTracking } from '../hooks/useActivityTracking';
import { updateScores, finalizeScores } from '../utils/scoreTracking';
import { API_BASE_URL } from '../config';
import ScoreBoard from './common/ScoreBoard';

const Commandsfour = () => {
  const navigate = useNavigate();
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Scoreboard state
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  // Attempt tracking
  const [attempts, setAttempts] = useState(0);
  const [maxAttempts] = useState(2);
  const [answerRevealed, setAnswerRevealed] = useState(false);

  // Feedback system state
  const [feedbackGif, setFeedbackGif] = useState('/bear.png');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [introAudioPlaying, setIntroAudioPlaying] = useState(true);
  const [playedFeedback, setPlayedFeedback] = useState({ correct: [], wrong: [] });
  const [isChecking, setIsChecking] = useState(false);
  const bearImgRef = useRef(null);

  // Example intro states
  const [showExample, setShowExample] = useState(true);
  const [exampleAnswer, setExampleAnswer] = useState('');

  // ✅ Tracking with Local Timer
  const { recordMistake } = useActivityTracking();
  const [questionStartTimes, setQuestionStartTimes] = useState({});

  // Camera states
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [pendingStream, setPendingStream] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Highlighting state
  const [highlightedWords, setHighlightedWords] = useState([]);
  const [showHighlights, setShowHighlights] = useState(false);
  const inputRef = useRef(null);

  const feedbackConfig = {
    correct: [
      { gif: "/PERFECT.gif", audio: "/PERFECT.mp3", duration: 4000 },
      { gif: "/bear.png", audio: "/corr.mp3", duration: 3000 },
      { gif: "/NICE WORK.gif", audio: "/NICE WORK.mp3", duration: 4000 },
      { gif: "/correct.gif", audio: "/correct.mp3", duration: 3500 },
      { gif: "/well done.gif", audio: "/well done.mp3", duration: 4000 },
      { gif: '/You got it!.gif', audio: '/You got it!.mp3', duration: 3500 }
    ],
    wrong: [
      { gif: "/tryagain.gif", audio: "/tryagain.mp3", duration: 3500 },
      { gif: "/Hmm, not this time.gif", audio: "/Hmm, not this time.mp3", duration: 4000 },
      { gif: "/bear.png", audio: "/wro.mp3", duration: 3000 },
      { gif: "/bear.png", audio: "/a.mp3", duration: 2500 },
      { gif: "/Lets rethink that.gif", audio: "/Lets rethink that.mp3", duration: 4000 },
      { gif: "/Nice try- check again.gif", audio: "/Nice try- check again.mp3", duration: 10000 }
    ],
    default: { gif: "/bear.png" }
  };

  useEffect(() => {
    feedbackConfig.correct.concat(feedbackConfig.wrong).forEach(item => {
      new Audio(item.audio.startsWith("/") ? item.audio : `/${item.audio}`).load();
    });
  }, []);

  const imageData = [
    {
      id: 'c4_1',
      image: '/light2.gif',
      scenario: 'An animated GIF showing turning OFF a light or going to bed',
      scenarioDescription: 'turning OFF a light or going to bed',
      commands: ['Turn off the light.', 'Go to bed.', 'Switch off the light.']
    },
    {
      id: 'c4_2',
      image: '/toy2.gif',
      scenario: 'An animated GIF showing arranging/sorting toys, putting away, or cleaning room',
      scenarioDescription: 'arranging toys, putting toys away, making bed, or cleaning room',
      commands: ['Put toys away.', 'Tidy up the room.', 'Arrange the toys.']
    },
    {
      id: 'c4_3',
      image: '/raise2.gif',
      scenario: 'An animated GIF showing raising hand or putting hand up in classroom',
      scenarioDescription: 'raising hand or putting hand up in classroom',
      commands: ['Raise your hand.', 'Put your hand up.', 'Put your hand up high.']
    },
    {
      id: 'c4_4',
      image: '/wash2.gif',
      scenario: 'An animated GIF showing washing or cleaning a car',
      scenarioDescription: 'washing or cleaning a car',
      commands: ['Wash the car.', 'Clean the car.', 'Wash your car.']
    },
  ];

  // Example intro with audio and delayed answer
  useEffect(() => {
    if (showExample) {
      setIsAudioPlaying(true);
      const introAudio = new Audio('/commandfive.mp3');
      
      introAudio.play().catch((error) => {
        console.error("Intro audio playback failed:", error);
      });

      // Reveal answer at 33 seconds (33000ms)
      const answerTimer = setTimeout(() => {
        setExampleAnswer('Put on your helmet.');
      }, 33000);

      introAudio.onended = () => {
        // Wait a moment after audio ends to transition to first question
        setTimeout(() => {
          setShowExample(false);
          setIntroAudioPlaying(false);
          setIsAudioPlaying(false);
        }, 2000);
      };

      // Fallback in case audio fails to trigger onended
      const fallbackTimer = setTimeout(() => {
        setShowExample(false);
        setIntroAudioPlaying(false);
        setIsAudioPlaying(false);
      }, 60000); // 60 second fallback

      return () => {
        clearTimeout(answerTimer);
        clearTimeout(fallbackTimer);
        introAudio.pause();
        introAudio.currentTime = 0;
      };
    }
  }, [showExample]);

  // ✅ Fix: Only set start time if not already set for this ID
  useEffect(() => {
    if (currentIndex < imageData.length && !showExample) {
      const qId = imageData[currentIndex].id;
      if (!questionStartTimes[qId]) {
        setQuestionStartTimes(prev => ({
          ...prev,
          [qId]: new Date().toISOString()
        }));
        console.log(`⏱️ Started timer for ${qId}`);
      }
    }
  }, [currentIndex, showExample]);

  const renderEditableContent = (sentence, wordsToHighlight) => {
    if (!sentence) return '';
    if (!wordsToHighlight || wordsToHighlight.length === 0) return sentence;
    const parts = sentence.split(/(\s+)/);
    let htmlContent = '';
    parts.forEach((part) => {
      if (!part || /^\s*$/.test(part)) {
        htmlContent += part;
        return;
      }
      const cleanPart = part.replace(/[.,!?;:'"()[\]{}]/g, '').trim();
      const shouldHighlight = wordsToHighlight.some(word => {
        const cleanWord = word.toLowerCase().trim();
        const cleanPartLower = cleanPart.toLowerCase();
        return cleanPartLower === cleanWord;
      });
      if (shouldHighlight) {
        htmlContent += `<span style="background-color: #f6de09ff; border-radius: 3px; padding: 0 2px; margin: 0 1px; font-weight: bold;">${part}</span>`;
      } else {
        htmlContent += part;
      }
    });
    return htmlContent;
  };

  useEffect(() => {
    if (inputRef.current) {
      const currentHighlights = showHighlights ? highlightedWords : [];
      const htmlContent = renderEditableContent(userInput, currentHighlights);
      if (inputRef.current.innerHTML !== htmlContent) {
        inputRef.current.innerHTML = htmlContent;
      }
    }
  }, [userInput, highlightedWords, showHighlights, answerRevealed, currentIndex]);

  const handleContentEditableChange = (element) => {
    let text = element.textContent || '';
    setHighlightedWords([]);
    setShowHighlights(false);
    setUserInput(text);
  };

  const handleContentEditableKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!isAudioPlaying && !isChecking && !introAudioPlaying && !showExample && userInput.trim() && !answerRevealed) {
        handleCheck();
      }
    }
  };

  function playFeedback(type) {
    const available = feedbackConfig[type].filter(
      item => !playedFeedback[type].includes(item.audio + item.gif)
    );
    const feedback = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : feedbackConfig[type][0];

    setPlayedFeedback(prev => ({
      ...prev,
      [type]: [...prev[type], feedback.audio + feedback.gif]
    }));

    setFeedbackGif(feedback.gif);
    if (bearImgRef.current) bearImgRef.current.src = feedback.gif;

    const audio = new Audio(feedback.audio.startsWith("/") ? feedback.audio : `/${feedback.audio}`);
    setIsAudioPlaying(true);
    audio.onended = () => {
      setIsAudioPlaying(false);
      setFeedbackGif(feedbackConfig.default.gif);
    };
    audio.play().catch(e => console.error('Audio playback failed:', e));

    if (available.length === 0) {
      setPlayedFeedback(prev => ({ ...prev, [type]: [] }));
    }
  }

  const handleCheck = async () => {
    if (isChecking || isAudioPlaying || introAudioPlaying || showExample) return;
    const trimmedInput = userInput.trim();
    if (!trimmedInput) {
      setFeedback('❌ Please write a sentence first.');
      playFeedback('wrong');
      return;
    }

    setHighlightedWords([]);
    setShowHighlights(false);
    setIsChecking(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api13/validate-command/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sentence: trimmedInput,
          user_answer: trimmedInput,
          imageContext: imageData[currentIndex].scenarioDescription,
          current_index: currentIndex,
          currentIndex: currentIndex,
          attempt_number: attempts + 1,
          attemptNumber: attempts + 1,
          acceptedCommands: imageData[currentIndex].commands
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();

      const isCorrect = result.isValid;
      const startTime = questionStartTimes[imageData[currentIndex].id];
      
      // TRACKING
      await recordMistake({
        page_name: 'Commandsfour',
        page_type: 'write_sentence', 
        question_id: imageData[currentIndex].id,
        question_text: imageData[currentIndex].scenario,
        correct_answer: imageData[currentIndex].commands[0],
        user_attempt: trimmedInput,
        attempt_number: attempts + 1,
        mistake_type: isCorrect ? 'correct_answer' : (attempts >= 1 ? 'wrong_answer' : 'validation_error'),
        validation_errors: result.misspelled_words,
        time_started: startTime,
        time_completed: new Date().toISOString()
      });

      if (isCorrect) {
        setFeedback('✅ Correct!');
        setCorrectCount(prev => prev + 1);
        updateScores(1, 0);
        setAnswerRevealed(true);
        playFeedback('correct');
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);

        if (newAttempts >= maxAttempts) {
          const correctAnswer = imageData[currentIndex].commands[0];
          setFeedback(`The correct answer is: "${correctAnswer}"`);
          setWrongCount(prev => prev + 1);
          updateScores(0, 1);
          setAnswerRevealed(true);
          if (result.misspelled_words && result.misspelled_words.length > 0) {
            setHighlightedWords(result.misspelled_words);
            setShowHighlights(true);
          }
          playFeedback('wrong');
        } else {
          setFeedback(result.error);
          if (result.misspelled_words && result.misspelled_words.length > 0) {
            setHighlightedWords(result.misspelled_words);
            setShowHighlights(true);
          }
          playFeedback('wrong');
        }
      }
    } catch (error) {
      console.error('❌ Validation error:', error);
      setFeedback('❌ Connection error. Please try again.');
      playFeedback('wrong');
    } finally {
      setIsChecking(false);
    }
  };

  const handleTryAgain = () => {
    setCorrectCount(0);
    setWrongCount(0);
    setCurrentIndex(0);
    setCompleted(false);
    setAttempts(0);
    resetActivity();
  };

  const handleNextQuestion = () => {
    if (currentIndex < imageData.length - 1) {
      setCurrentIndex(currentIndex + 1);
      resetActivity();
    } else {
      // FINAL PAGE - Finalize Scores
      finalizeScores();
      navigate('/resultpagecommands');
    }
  };

  const resetActivity = () => {
    setUserInput('');
    setFeedback('');
    setAttempts(0);
    setAnswerRevealed(false);
    setIsChecking(false);
    setHighlightedWords([]);
    setShowHighlights(false);
    setQuestionStartTimes({});
    if (inputRef.current) inputRef.current.innerHTML = '';
  };

  // Camera setup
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
    <>
      <link href="https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap" rel="stylesheet"/>
      <style>{`
        * { font-family: 'Comic Neue', cursive; }
        .scoreboard-card { min-width: 140px; margin-top: 10px; border-radius: 1rem; opacity: 0.97; background: linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)); }
        .image-row { position: relative; top: 12vh; left: -35vh; display: flex; justify-content: flex-start; width: calc(100% + 40px); margin-left: -20px; }
        .underscore-img { width: 230px; height: 371px; position: absolute; top: 0; margin-top: -6rem; z-index: 2; padding-top: 35px; }
        .bear-img { width: 490px; height: 475px; left:30px; position: absolute; margin-top:-10rem; z-index: 3; padding-top: 10px; }
        .camera-widget { position: absolute; top: 260px; left: 120px; z-index: 100; width: 296px; height: 182px; }
        .camera-frame { width: 100%; height: 100%; border-radius: 15px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3); position: relative; }
        .camera-video { width: 100%; height: 100%; object-fit: cover; }
        .camera-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background-color: #2a2a2a; color: #fff; }
        .camera-icon { font-size: 40px; }
        .camera-controls { position: absolute; bottom: 8px; right: 89px; display: flex; gap: 6px; }
        .camera-control-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background-color: rgba(255, 255, 255, 0.95); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .content-editable-input { font-family: 'Comic Neue', sans-serif; font-size: 1.5rem; min-height: 58px; border: 1px solid #ced4da; border-radius: 0.375rem; padding: 0.75rem 0.75rem; background-color: white; outline: none; line-height: 1.5; overflow: auto; white-space: pre-wrap; word-break: break-word; width: 100%; }
        .content-editable-input:focus { border-color: #86b7fe; box-shadow: 0 0 0 0.25rem rgba(13,110,253,.25); }
        .content-editable-input[contentEditable="false"] { background-color: #e9ecef; cursor: not-allowed; }
        .content-editable-input.error { border-color: #dc3545; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header>
           {/* Your navbar content */}
        </Header>

        <div className="w-100 position-relative">
          <div className="camera-widget">
            <div className="camera-frame">
               {isCameraOn ? <video ref={videoRef} autoPlay playsInline muted className="camera-video"/> : <div className="camera-placeholder"><div className="camera-icon">📹</div></div>}
               <div className="camera-controls"><button className="camera-control-btn video-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg></button></div>
            </div>
          </div>
          <img src="/commandspro/ACTIVITY 5.svg" alt="Header" className="img-fluid w-100" />
          <ScoreBoard correctCount={correctCount} wrongCount={wrongCount} />
        </div>

        <div className="w-100 d-flex justify-content-between align-items-center px-3" style={{ marginBottom: '10px' }}>
          <div className="d-flex align-items-center" style={{ flex: 1 }}>
            <h5 className="mb-0" style={{ fontSize: '1.8rem', color: 'black', width: '54%', marginLeft: '45%' }}>
              Look at each picture. Write a command to match what is happening. <br/><strong>Start with a capital letter and end with a full stop or exclamation mark.</strong>
            </h5>
            
          </div>
             
          
        </div>

        <div className="container py-5" style={{ flexGrow: 1 }}>
           <div className="row">
             <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
             <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
               <div className="image-row text-center">
                 <img src="/__.png" alt="Underscore" className="underscore-img" />
                 <img ref={bearImgRef} src={feedbackGif ? feedbackGif : '/bear.png'} alt="Bear" className="bear-img" />
               </div>
             </div>
             <div className="col-lg-7 col-md-7 col-sm-7 col-xs-7" style={{ marginLeft: '12%' }}>
               {showExample ? (
                 /* Example display */
                 <>
                   <div className="mb-4 text-center">
                     <img src="/exampleimage.jpeg" alt="Example" className="img-fluid" style={{ maxHeight: '250px' }} />
                   </div>
                   <div className="mb-3 text-center">
                     <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '20px' }}>
                       Example: 
                       <span 
                         style={{ 
                           display: 'inline-block', 
                           minWidth: '200px', 
                           borderBottom: '3px solid #333',
                           margin: '0 10px',
                           padding: '5px 10px',
                           color: exampleAnswer ? '#28a745' : 'transparent',
                           fontWeight: 'bold',
                           fontSize: '1.5rem'
                         }}
                       >
                         {exampleAnswer || '\u00A0'}
                       </span>
                     </p>
                   </div>
                 </>
               ) : (
                 /* Actual question display */
                 <>
                   <div className="mb-4 text-center">
                     <img src={imageData[currentIndex].image} alt="Command" className="img-fluid" style={{ maxHeight: '250px' }} />
                   </div>
                   {!completed && (
                     <>
                       <div className="mb-3">
                          <div ref={inputRef} contentEditable={!isAudioPlaying && !answerRevealed && !introAudioPlaying} suppressContentEditableWarning={true} className={`content-editable-input ${feedback.includes('❌') ? 'error' : ''}`} data-placeholder="Type your command here" onInput={(e) => handleContentEditableChange(e.target)} onKeyDown={handleContentEditableKeyDown}/>
                       </div>
                       <div className="d-flex justify-content-center mb-3">
                         <button className="btn btn-success fw-bold" style={{ minWidth: '180px', fontSize: '22px', opacity: (isAudioPlaying || isChecking || !userInput.trim() || answerRevealed || introAudioPlaying) ? 0.5 : 1 }} onClick={handleCheck} disabled={isAudioPlaying || isChecking || !userInput.trim() || answerRevealed || introAudioPlaying}>
                           {isChecking ? (<><span className="spinner-border spinner-border-sm me-2" role="status"></span>Checking</>) : ('Check Answer')}
                         </button>
                       </div>
                       {feedback && (<div className="text-center large" style={{ backgroundColor: 'transparent', border: 'none', fontSize: '1.5rem', fontWeight: 'bold', color: feedback.includes('✅') || feedback.startsWith('The correct answer is:') ? '#198754' : '#dc3545', padding: '15px', marginTop: '10px' }}>{feedback}</div>)}
                     </>
                   )}
                 </>
               )}
               {!showExample && (
                 <div className="d-flex justify-content-end align-items-center gap-4 mt-2 button-wrapper" style={{ marginRight: '22%' }}>
                    <button className="btn btn-outline-danger" style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', fontSize: '15px', padding: '14.1px 25px', borderRadius: '6px', transition: 'background-color 0.3s ease', marginTop: '23.1px', cursor: (currentIndex === imageData.length - 1 && answerRevealed) ? 'pointer' : 'not-allowed', opacity: (currentIndex === imageData.length - 1 && answerRevealed) ? 1 : 0.5 }} disabled={!(currentIndex === imageData.length - 1 && answerRevealed) || isAudioPlaying || introAudioPlaying} onClick={handleTryAgain}>TRY AGAIN</button>
                    <button className="btn" style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', fontSize: '15px', padding: '16px 25px', borderRadius: '6px', marginTop: '20px', transition: 'background-color 0.3s ease', cursor: (!answerRevealed || isAudioPlaying || introAudioPlaying) ? 'not-allowed' : 'pointer', backgroundColor: '#0AAAE1', opacity: (!answerRevealed || isAudioPlaying || introAudioPlaying) ? 0.5 : 1 }} onClick={handleNextQuestion} disabled={!answerRevealed || isAudioPlaying || introAudioPlaying}>
                      {currentIndex + 1 < imageData.length ? 'NEXT QUESTION' : 'NEXT ACTIVITY'}
                    </button>
                 </div>
               )}
             </div>
           </div>
        </div>

        <footer className="quiz-footer" style={{ width: '100%', marginTop: 'auto', marginBottom: 0, padding: 0 }}>
           <img src="/footer.png" alt="Footer" className="img-fluid" style={{ height: '100%', width: '100%', objectFit: 'fit', margin: 0, padding: 0, display: 'block', }} />
        </footer>
      </div>
    </>
  );
};

export default Commandsfour;