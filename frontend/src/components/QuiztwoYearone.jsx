import React, { useState, useEffect, useRef } from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
const useActivityTracking = () => ({
  recordMistake: async () => Promise.resolve(),
  startQuestion: () => { }
});
const updateScores = () => { };
import ScoreBoard from './common/ScoreBoard';
import CameraWidget from './common/CameraWidget';

const QuizTwoYearOne = () => {

  // --------- Helpers ----------
  const normalize = (w = '') => {
    return (w || '')
      .toString()
      .trim()
      .replace(/^[\s"'\(\)\[\]\{\}]+|[\s"'\.\,\!\?\:\;\)\]\}]+$/g, '')
      .toLowerCase();
  };

  // --------- Original question data - ALL WORDS CLICKABLE ----------
  const questions = [
    {
      id: 'a',
      sentence: ["The", "cat", "sleeps."],
      correctAnswers: ["cat"],
    },
    {
      id: 'b',
      sentence: ["I", "see", "a", "dog."],
      correctAnswers: ["dog."],
    },
    {
      id: 'c',
      sentence: ["The", "boy", "eats", "an", "apple."],
      correctAnswers: ["boy", "apple."],
    },
    {
      id: 'd',
      sentence: ["My", "mum", "is", "in", "the", "car."],
      correctAnswers: ["mum", "car."],
    },
    {
      id: 'e',
      sentence: ["The", "girl", "has", "a", "bag", "and", "a", "book."],
      correctAnswers: ["girl", "bag", "book."],
    }
  ];

  // Preprocess questions to add normalized forms
  const processedQuestions = questions.map(q => {
    const normalizedSentence = q.sentence.map(s => normalize(s));
    const normalizedCorrectAnswers = q.correctAnswers.map(s => normalize(s));
    return {
      ...q,
      normalizedSentence,
      normalizedCorrectAnswers
    };
  });

  // --------- State ----------
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [username, setUsername] = useState('');

  // Example intro states
  const [showExample, setShowExample] = useState(true);
  const [exampleSelected, setExampleSelected] = useState(false);
  const [exampleCorrect, setExampleCorrect] = useState(false);

  // Camera states
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [pendingStream, setPendingStream] = useState(null);

  // Refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const bearImgRef = useRef(null);
  const imageRowRef = useRef(null); // Ref for fluid scaling (from UI Reference)

  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [selectedWords, setSelectedWords] = useState([]);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [resultShown, setResultShown] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [attempts, setAttempts] = useState(0);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionStartTimes, setQuestionStartTimes] = useState({});

  // Activity tracking disabled (stubs)
  const { recordMistake } = useActivityTracking();
  const [recordedQuestions, setRecordedQuestions] = useState({});

  // --------- Responsive Scaling Effect (From UI Reference) ---------
  useEffect(() => {
    const handleResize = () => {
      if (!imageRowRef.current) return;
      const width = window.innerWidth;

      // Apply scaling to prevent overlap on all screens > 576px
      if (width > 576) {
        // Calculate available space
        const colFraction = 0.35;
        const targetColumnWidth = Math.min(width * colFraction, 560);

        // Fixed dimensions from CSS
        const contentWidth = 560;
        const contentHeight = 500;

        const scale = Math.min(1, targetColumnWidth / contentWidth);

        // Apply Transform visually
        imageRowRef.current.style.transform = `scale(${scale})`;
        imageRowRef.current.style.transformOrigin = 'top left';

        // Adjust physical dimensions to match scale so content flows around it correctly
        imageRowRef.current.style.width = `${contentWidth * scale}px`;
        imageRowRef.current.style.height = `${contentHeight * scale}px`;

      } else {
        // Reset for Mobile
        imageRowRef.current.style.transform = '';
        imageRowRef.current.style.width = '';
        imageRowRef.current.style.height = '';
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --------- Audio helper ----------
  const playAudio = (src, tempFeedback = null) => {
    return new Promise((resolve) => {
      if (isAudioPlaying) {
        resolve();
        return;
      }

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

  // Define specific audio for each question and attempt
  const getQuestionAudio = (questionId, attemptNumber, isCorrect) => {
    const questionAudioMap = {
      'a': { firstCorrect: 'Awesome!.mp3', laterCorrect: 'well done.mp3', firstWrong: "rethink.mp3", showAnswer: 'here is the correct answer.mp3' },
      'b': { firstCorrect: 'NICE WORK.mp3', laterCorrect: 'well done.mp3', firstWrong: 'Hmm, not this time.mp3', showAnswer: 'here is the correct answer.mp3' },
      'c': { firstCorrect: 'correct.mp3', laterCorrect: 'well done.mp3', firstWrong: 'Nice try- check again.mp3', showAnswer: 'here is the correct answer.mp3' },
      'd': { firstCorrect: 'Great job.mp3', laterCorrect: 'well done.mp3', firstWrong: 'almost there.mp3', showAnswer: 'here is the correct answer.mp3' },
      'e': { firstCorrect: 'you are crushing it.mp3', laterCorrect: 'well done.mp3', firstWrong: 'not quite try again.mp3', showAnswer: 'here is the correct answer.mp3' }
    };
    const questionAudio = questionAudioMap[questionId];
    if (isCorrect) return attemptNumber === 0 ? questionAudio.firstCorrect : questionAudio.laterCorrect;
    return attemptNumber === 0 ? questionAudio.firstWrong : questionAudio.showAnswer;
  };

  // Define specific GIFs for each question and attempt
  const getQuestionGif = (questionId, attemptNumber, isCorrect) => {
    const questionGifMap = {
      'a': { firstCorrect: 'Awesome!.gif', laterCorrect: 'well done.gif', firstWrong: "rethink.gif", showAnswer: 'Here is the correct answer.gif' },
      'b': { firstCorrect: 'NICE WORK.gif', laterCorrect: 'well done.gif', firstWrong: 'Hmm, not this time.gif', showAnswer: 'Here is the correct answer.gif' },
      'c': { firstCorrect: 'correct.gif', laterCorrect: 'well done.gif', firstWrong: 'Nice try- check again.gif', showAnswer: 'Here is the correct answer.gif' },
      'd': { firstCorrect: 'Great job.gif', laterCorrect: 'well done.gif', firstWrong: 'almost there.gif', showAnswer: 'Here is the correct answer.gif' },
      'e': { firstCorrect: 'you are crushing it.gif', laterCorrect: 'well done.gif', firstWrong: 'not quite try again.gif', showAnswer: 'Here is the correct answer.gif' }
    };
    const questionGif = questionGifMap[questionId];
    if (isCorrect) return attemptNumber === 0 ? questionGif.firstCorrect : questionGif.laterCorrect;
    return attemptNumber === 0 ? questionGif.firstWrong : questionGif.showAnswer;
  };

  const playAudioAndGif = async (questionId, attemptNumber, isCorrect, isThreeInRow = false) => {
    const bearImg = bearImgRef.current;
    if (!bearImg) return;

    let audioSrc, gifSrc;

    if (isThreeInRow) {
      audioSrc = 'wow three in arow.mp3';
      gifSrc = 'wow three in a row.gif';
    } else {
      audioSrc = getQuestionAudio(questionId, attemptNumber, isCorrect);
      gifSrc = getQuestionGif(questionId, attemptNumber, isCorrect);
    }

    // Show the GIF
    bearImg.src = '/' + gifSrc;

    // Play the audio and wait for it to complete
    await playAudio('/' + audioSrc);

    // Reset to default bear image after audio completes
    setTimeout(() => {
      bearImg.src = '/bear.png';
    }, 500);
  };

  // Example intro with audio and delayed answer selection
  useEffect(() => {
    if (showExample) {
      const introAudio = new Audio('/quiztwoone.mp3');
      introAudio.play().catch((error) => console.error("Intro audio playback failed:", error));

      const selectTimer = setTimeout(() => setExampleSelected(true), 30000);
      const correctTimer = setTimeout(() => setExampleCorrect(true), 32000);
      introAudio.onended = () => setTimeout(() => setShowExample(false), 5000);

      const fallbackTimer = setTimeout(() => setShowExample(false), 45000);

      return () => {
        clearTimeout(selectTimer);
        clearTimeout(correctTimer);
        clearTimeout(fallbackTimer);
        introAudio.pause();
        introAudio.currentTime = 0;
      };
    }
  }, [showExample]);

  // Start timer for current question
  useEffect(() => {
    if (showExample) return;
    const questionId = processedQuestions[currentQuestionIndex]?.id;
    if (questionId && !questionStartTimes[questionId]) {
      const startTime = new Date().toISOString();
      setQuestionStartTimes(prev => ({ ...prev, [questionId]: startTime }));
    }
  }, [currentQuestionIndex, showExample]);

  // --------- Selection handler ----------
  const handleWordClick = (word) => {
    if (resultShown || isAudioPlaying) return;
    const key = normalize(word);
    const isSelected = selectedWords.includes(key);
    setSelectedWords(prev => isSelected ? prev.filter((w) => w !== key) : [...prev, key]);
  };

  // --------- Main answer checker ----------
  const checkAnswer = async () => {
    const currentQuestion = processedQuestions[currentQuestionIndex];
    const selectedSet = new Set(selectedWords.map(w => normalize(w)));
    const correctSet = new Set(currentQuestion.normalizedCorrectAnswers);
    const currentAttempt = attempts;

    // Check if answer is completely correct
    const isAllCorrect = (selectedSet.size === correctSet.size && [...correctSet].every(ans => selectedSet.has(ans)));
    const correctSelectedWords = [...selectedSet].filter(word => correctSet.has(word));
    const incorrectSelectedWords = [...selectedSet].filter(word => !correctSet.has(word));

    // ---------- FIRST ATTEMPT ----------
    if (currentAttempt === 0) {
      if (isAllCorrect) {
        const fb = {};
        currentQuestion.normalizedCorrectAnswers.forEach(k => fb[k] = 'correct');
        setFeedback(fb);
        setFeedbackMessage("✅ Great job! All correct.");

        const newConsecutive = consecutiveCorrect + 1;
        setConsecutiveCorrect(newConsecutive);
        if (newConsecutive >= 3) {
          await playAudioAndGif(currentQuestion.id, 0, true, true);
          setConsecutiveCorrect(0);
        } else {
          await playAudioAndGif(currentQuestion.id, 0, true, false);
        }

        setCorrectCount(prev => prev + 1);
        setAttempts(2);
        setResultShown(true);
        return;
      }

      setAttempts(1);
      setConsecutiveCorrect(0);

      // Partial correct
      if (correctSelectedWords.length > 0 && correctSelectedWords.length < correctSet.size) {
        const fb = {};
        correctSelectedWords.forEach(w => fb[w] = 'correct');
        incorrectSelectedWords.forEach(w => fb[w] = 'incorrect');
        setFeedback(fb);
        const remaining = correctSet.size - correctSelectedWords.length;
        setFeedbackMessage(`Great start! You found ${correctSelectedWords.length} noun${correctSelectedWords.length > 1 ? 's' : ''}. But there ${remaining === 1 ? 'is' : 'are'} still ${remaining} more noun${remaining > 1 ? 's' : ''} to find. Try again!`);
        await playAudioAndGif(currentQuestion.id, 0, false, false);
        setTimeout(() => { setSelectedWords([]); setFeedback({}); }, 2000);
        return;
      }

      // Wrong selections
      if (incorrectSelectedWords.length > 0) {
        const fb = {};
        correctSelectedWords.forEach(w => fb[w] = 'correct');
        incorrectSelectedWords.forEach(w => fb[w] = 'incorrect');
        setFeedback(fb);
        setFeedbackMessage("Not quite right. Remember, nouns are people, places, or things. Try again!");
        await playAudioAndGif(currentQuestion.id, 0, false, false);
        setTimeout(() => { setSelectedWords([]); setFeedback({}); }, 2000);
        return;
      }
      setFeedbackMessage("Please select the nouns in the sentence.");
      return;
    }

    // ---------- SECOND ATTEMPT ----------
    if (isAllCorrect) {
      const fb = {};
      currentQuestion.normalizedCorrectAnswers.forEach(k => fb[k] = 'correct');
      setFeedback(fb);
      setFeedbackMessage("✅ Well done! You got them all!");
      await playAudioAndGif(currentQuestion.id, 1, true, false);
      setConsecutiveCorrect(0);
      setCorrectCount(prev => prev + 1);
      setAttempts(2);
      setResultShown(true);
      return;
    }

    // Second attempt failed
    const correctAnswerText = questions[currentQuestionIndex].correctAnswers.map(w => `"${w.replace('.', '')}"`).join(' and ');
    setFeedbackMessage(`The noun${correctSet.size > 1 ? 's' : ''} in this sentence ${correctSet.size > 1 ? 'are' : 'is'} ${correctAnswerText}.`);
    const finalFeedback = {};
    currentQuestion.normalizedCorrectAnswers.forEach(k => finalFeedback[k] = 'correct');
    setFeedback(finalFeedback);
    await playAudioAndGif(currentQuestion.id, 1, false, false);
    setWrongCount(prev => prev + 1);
    setAttempts(2);
    setResultShown(true);
  };

  // load username
  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) setUsername(storedUsername);
  }, []);

  // Camera functions (Functional Logic Maintained)
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false });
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
      if (videoRef.current) videoRef.current.srcObject = null;
      streamRef.current = null;
      setIsCameraOn(false);
    }
  };

  useEffect(() => {
    if (isCameraOn && pendingStream && videoRef.current) {
      videoRef.current.srcObject = pendingStream;
      streamRef.current = pendingStream;
      videoRef.current.play().catch(e => console.log('⚠️ Play error:', e));
      setPendingStream(null);
    }
  }, [isCameraOn, pendingStream]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // helper to check if we're on the last question
  const isLastQuestion = currentQuestionIndex === processedQuestions.length - 1;

  return (
    <div
      style={{
        backgroundColor: "white",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Comic Neue', sans-serif",
        overflowX: "hidden",
        width: "100%"
      }}
    >
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');

          /* --- UI Reference Structure CSS --- */
          .image-row {
            position: relative;
            top: 17vh;
            left: -24vh;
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
            left: 78px;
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
            text-align: center;
            max-width: 100%;
            font-size: clamp(24px, 3.5vw, 48px);
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
            box-sizing: border-box;
            margin-left: -7%;
            margin-bottom: 10%;
          }

          .hint {
            margin-left: 1px;
            margin-right: 0;
            margin-top: 0%;
            text-align: center;
            max-width: 725px;
            font-size: clamp(14px, 1.8vw, 25px);
            font-weight: 600;
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
          }

          .selectable-word {
            cursor: pointer;
            padding: 0.3rem 0.5rem;
            border-radius: 5px;
            transition: color 0.3s;
            color: black;
          }
          .selectable-word.selected { color: grey; font-weight: bold; }
          .selectable-word.correct { color: green; font-weight: bold; }
          .selectable-word.incorrect { color: rgba(255, 0, 0, 0.5); font-weight: bold; }

          /* Example Word Styles (Specific to this page) */
          .example-word {
            padding: 0.3rem 0.5rem;
            border-radius: 5px;
            transition: all 0.3s;
            margin: 0 8px;
          }
          .example-word.selected { color: #007bff; background-color: rgba(0, 123, 255, 0.15); font-weight: bold; }
          .example-word.correct { color: green; background-color: rgba(0, 255, 0, 0.1); font-weight: bold; }

          /* Camera Widget Custom Styles (Matches visual flow) */
          .camera-widget-container {
            position: absolute;
            top: 110%;
            left: 7%;
            z-index: 100;
            width: clamp(120px, 15vw, 180px);
            margin-top: -10px;
            aspect-ratio: 4/3;
            height: auto;
          }
          .camera-frame {
            width: 150%;
            height: 110%;
            border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
            position: relative;
            background: #2a2a2a;
            overflow: hidden;
          }
          .camera-video { width: 100%; height: 100%; object-fit: cover; }
          .camera-controls {
            position: absolute;
            bottom: 5px;
            right: 85px;
            z-index: 102;
          }
          .camera-control-btn {
             width: 24px; height: 24px; border-radius: 50%; border: none; background: white;
             display: flex; align-items: center; justify-content: center; cursor: pointer;
          }

          /* Fluid Button Styles */
          .fluid-btn {
            font-size: clamp(14px, 1.5vw, 18px) !important;
            padding: clamp(10px, 1.5vw, 16px) clamp(16px, 2vw, 25px) !important;
          }

          /* Scoreboard Styles (Aligned with reference) */
          .scoreboard-wrapper {
             position: absolute;
             top: 20px;
             right: 20px;
             z-index: 100;
          }

          /* --- RESPONSIVE OVERRIDES --- */
          /* TABLET & SMALL DESKTOP (577px - 1200px) */
          @media screen and (max-width: 1200px) {
             .quiz-task {
                margin-left: 0;
                font-size: clamp(20px, 4vw, 36px);
                text-align: center;
                padding-left: 15px; 
                padding-right: 180px;
   
                }
             .hint {
                text-align: center;
                margin-left: 0;
                font-size: clamp(14px, 2.5vw, 18px);
                padding-left: 15px;
             }
             .col-lg-3, .col-md-4, .col-sm-4 { width: 35% !important; max-width: 35%; }
             .col-lg-9, .col-md-8, .col-sm-6 { width: 65% !important; max-width: 65%; }

             .image-row {
                position: relative;
                top: 20vh;
                left: -2vw;
                width: 560px;
                height: 500px; 
                display: block; 
                margin-left: -9vh;
                transform-origin: top left;
             }
             .underscore-img { width: 230px; height: 370px; position: absolute; top: 0; margin-top: 85px; left: 78px; }
             .bear-img { width: 490px; height: 475px; left: 70px; position: absolute; margin-top: 25px; top: 0; }
          }

           /* Stacked Layout (Max Width 1000px) - Matching Reference */
           @media screen and (max-width: 1000px) {
              .col-lg-3, .col-lg-9, .col-md-4, .col-md-8, .col-sm-4, .col-sm-8 { width: 100% !important; max-width: 100%; }

              /* Center Image Row Block */
              .image-row {
                  position: relative !important;
                  width: 350px !important;
                  height: 350px !important;
                  margin: 0 auto !important;
                  top: 0 !important;
                  left: auto !important;
                  right: auto !important;
                  transform: scale(0.8) !important;
                  display: block;
              }

              /* Align Images inside Image Row */
              .underscore-img {
                  margin-top: 75px !important;
                  width: 180px !important;
                  height: 290px !important; 
                  left: 75px !important;
                  margin-left: 0 !important;
                  padding-top: 35px !important;
              }
              .bear-img {
                  margin-top: 20px !important;
                  width: 400px !important;
                  height: 380px !important;
                  left: 50px !important;
                  margin-left: 10% !important;
              }

              /* Full Width Centered Quiz Task */
              .quiz-task {
                  margin-top: 20px !important;
                  margin-left: 0 !important; 
                  width: 100% !important;
                  text-align: center !important;
                  padding: 0 15px !important;
              }
              .quiz-task p { width: 100% !important; text-align: center !important; }
              .matching-container { flex-direction: row; gap: 20px; justify-content: center; }
              .word-box { width: 100%; margin-right: 0; }
           }

           /* MOBILE (Max Width 576px) */
          @media screen and (max-width: 576px) {
             .container-fluid { height: auto; min-height: 100vh; }
             .row { display: flex; flex-direction: column-reverse; }
             
             .col-lg-3, .col-md-4, .col-sm-4, .col-xs-4 { width: 100% !important; max-width: 100%; }
             .col-lg-9, .col-md-8, .col-sm-6, .col-xs-6 { width: 100% !important; max-width: 100%; }

             .camera-widget-container {
                 position: relative !important;
                 top: auto !important;
                 left: auto !important;
                 margin: 0 auto 20px auto !important;
                 display: block !important;
                 width: 180px;
              }

              .quiz-task { 
                text-align: center; 
                font-size: 20px; 
                padding: 0 10px; 
                margin-top: 20px; 
                margin-left: 0 !important;
                margin-bottom: 20px !important;
              }
              .hint { text-align: center; }

             .image-row {
               position: relative;
               top: 0;
               left: 0;
               width: 100%;
               margin-left: 0;
               height: 250px;
             }
             .underscore-img { width: 140px; margin-top: 20px; }
             .bear-img { width: 220px; top: 10px; }
          }

           /* --- DEDICATED FIX FOR LAPTOP/SMALL DESKTOP (1201px - 1500px) --- */
           @media screen and (min-width: 1201px) and (max-width: 1500px) {
              .col-lg-4 { width: 35% !important; max-width: 35% !important; flex: 0 0 35% !important; }
              .col-lg-8 { width: 65% !important; max-width: 65% !important; flex: 0 0 65% !important; }
              .image-row { margin-left: 0 !important; margin-right: 0 !important; left: 0 !important; top: 15vh !important; }
              .quiz-task { text-align: center !important; margin-left: 0 !important; padding-right: 180px !important; }
           }
        `}
      </style>

      <main className="container-fluid bg-light py-4 min-vh-100 d-flex flex-column">
        <Header />

        {/* Banner Section - Background with Widgets Overlay */}
        <div className="position-relative w-100 mb-1" style={{ height: 'auto' }}>
          <img
            src="/nounpro/ACTIVITY 3.svg"
            alt="Header Background"
            className="img-fluid w-100"
            style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
          />

          {/* Camera Widget - Positioned via CSS relative to this container */}
          {/* <div className="camera-widget-container">
            <div className="camera-frame">
              {isCameraOn ? (
                <video ref={videoRef} autoPlay playsInline muted className="camera-video" />
              ) : (
                <div style={{ color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>📹</div>
              )}
              <div className="camera-controls">
                <button className="camera-control-btn">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                  </svg>
                </button>
              </div>
            </div>
          </div> */}

          {/* Scoreboard - placed in top-right overlay using `.scoreboard-wrapper` CSS */}

          <div className="card shadow border-0" style={{
            minWidth: '140px',
            borderRadius: '1rem',
            opacity: 0.97,
            background: 'linear-gradient(90deg, rgba(190, 225, 241, 0.14) 70%, rgba(190, 225, 241, 0.58))',
            padding: '0px'
          }}>
            <CameraWidget />
            <ScoreBoard correctCount={correctCount} wrongCount={wrongCount} />
          </div>
        </div>


        {/* Main Content Grid */}
        <div className="container">
          <div className="row">
            {/* Left Side - Image Row (Applied Ref for Resizing Logic) */}
            <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div
                className="image-row text-center"
                ref={imageRowRef}
              >
                <img src="/_.png" alt="Underscore" className="underscore-img" />
                <img ref={bearImgRef} src="/bear.png" alt="Bear or Feedback GIF" className="bear-img" />
              </div>
            </div>

            {/* Right Side - Quiz Task */}
            <div className="col-lg-8 col-md-8 col-sm-6 col-xs-6">
              <div className="quiz-task">
                <p style={{ marginBottom: '0px', marginTop: '10%' }}>
                  Click on all the <strong>nouns</strong> in each sentence.
                </p>
                <p className="hint" style={{ marginTop: '0%' }}>
                  (Hint: A noun is a person, place, or thing!)
                </p>

                {/* --- Quiz Sentence Display + Logic --- */}
                <div className="container mt-5">
                  <div className="card-body text-center">
                    {showExample ? (
                      /* Example sentence display */
                      <div style={{ minHeight: '180px' }}>
                        <p style={{ marginTop: '10%', marginLeft: '6%', fontSize: '33px', fontWeight: 'bold' }}>
                          <span className="example-word">Example: The</span>
                          <span
                            className={`example-word ${exampleCorrect ? 'correct' : exampleSelected ? 'selected' : ''}`}
                          >
                            baby
                          </span>
                          <span className="example-word">is</span>
                          <span className="example-word">crying.</span>
                        </p>
                      </div>
                    ) : (
                      /* Actual question display */
                      <>
                        <p style={{ marginTop: '10%', marginLeft: '6%', fontSize: '33px', fontWeight: 'bold' }}>
                          {questions[currentQuestionIndex].id}){" "}
                          {questions[currentQuestionIndex].sentence.map((word, index) => {
                            const key = normalize(word);
                            const isSelected = selectedWords.includes(key);
                            const wordStatus = feedback[key];

                            return (
                              <span
                                key={index}
                                onClick={() => handleWordClick(word)}
                                className={`mx-2 selectable-word 
                                  ${isSelected ? 'selected' : ''} 
                                  ${wordStatus === 'correct' ? 'correct' : ''} 
                                  ${wordStatus === 'incorrect' ? 'incorrect' : ''}`}
                              >
                                {word}
                              </span>
                            );
                          })}
                        </p>

                        {!resultShown && (
                          <button
                            className="btn btn-success mt-4 fluid-btn"
                            onClick={checkAnswer}
                            disabled={selectedWords.length === 0 || isAudioPlaying}
                          >
                            Check Answer
                          </button>
                        )}

                        {feedbackMessage && (
                          <div className="alert alert-info mt-5" style={{ marginLeft: '14%', maxWidth: '90%', margin: '0 auto' }}>
                            <p style={{ fontWeight: '600', fontSize: '25px', margin: 0 }}>
                              {feedbackMessage}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Buttons Wrapper */}
                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <div className="word-box-wrapper">
                    <div className="d-flex justify-content-end align-items-center gap-4 mt-5 button-wrapper">
                      {!showExample && (
                        <>
                          <button
                            className="btn btn-outline-danger fluid-btn"
                            style={{
                              fontFamily: "'Sen', sans-serif",
                              fontWeight: 800,
                              color: 'black',
                              borderRadius: '6px',
                              opacity: (isLastQuestion && attempts >= 2) ? 1 : 0.5,
                              cursor: (isLastQuestion && attempts >= 2) ? 'pointer' : 'not-allowed'
                            }}
                            onClick={() => {
                              setCurrentQuestionIndex(0);
                              setSelectedWords([]);
                              setFeedback({});
                              setFeedbackMessage('');
                              if (bearImgRef.current) bearImgRef.current.src = '/bear.png';
                              setResultShown(false);
                              setAttempts(0);
                              setCorrectCount(0);
                              setWrongCount(0);
                              setConsecutiveCorrect(0);
                              window.scrollTo(0, 0);
                            }}
                            disabled={!(isLastQuestion && attempts >= 2) || isAudioPlaying}
                          >
                            TRY AGAIN
                          </button>
                          <button
                            className="btn fluid-btn"
                            style={{
                              fontFamily: "'Sen', sans-serif",
                              fontWeight: 800,
                              color: 'white',
                              borderRadius: '6px',
                              backgroundColor: '#4DB9DE',
                              opacity: attempts >= 2 ? 1 : 0.5,
                              cursor: attempts >= 2 ? 'pointer' : 'not-allowed'
                            }}
                            onClick={() => {
                              if (currentQuestionIndex + 1 < processedQuestions.length) {
                                setCurrentQuestionIndex(prev => prev + 1);
                                setSelectedWords([]);
                                setFeedback({});
                                setFeedbackMessage('');
                                if (bearImgRef.current) bearImgRef.current.src = '/bear.png';
                                setResultShown(false);
                                setAttempts(0);
                                window.scrollTo(0, 0);
                              } else {
                                updateScores(correctCount, wrongCount);
                                window.location.href = "/QuizthreeYearone";
                              }
                            }}
                            disabled={attempts < 2 || isAudioPlaying}
                          >
                            NEXT QUESTION
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div >

        <footer className="quiz-footer" style={{
          width: '100%',
          position: 'relative',
          marginTop: 'auto',
          marginBottom: 0,
          zIndex: 5,
        }}>
          <img
            src="/footer.png"
            alt="Footer"
            className="img-fluid"
            style={{
              objectFit: 'cover',
              display: 'block',
              marginBottom: 0,
            }}
          />
        </footer>
      </main >
    </div >
  );
};

export default QuizTwoYearOne;