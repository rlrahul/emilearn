import React, { useState, useEffect, useRef } from "react";
import { FaSearch, FaRegBell } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { Link } from 'react-router-dom';
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useActivityTracking } from '../hooks/useActivityTracking';
import { updateScores, finalizeScores } from '../utils/scoreTracking';
import ScoreBoard from "./common/ScoreBoard";

const QuizthreeYearone = () => {
  const intro = useRef(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showBlast, setShowBlast] = useState(false);
  const blastRef = useRef(null);
  const [username, setUsername] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  // Camera states
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [pendingStream, setPendingStream] = useState(null);
  const [highlightPerson, setHighlightPerson] = useState(false);
  const [highlightPlace, setHighlightPlace] = useState(false);
  const [highlightThing, setHighlightThing] = useState(false);

  // Camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const pageStartCorrectRef = useRef(0);
  const pageStartWrongRef = useRef(0);

  // After your state declarations, add:


  // Word sorting game state
  const words = [
    { word: "vet", type: "Person" },
    { word: "shop", type: "Place" },
    { word: "cat", type: "Thing" },
    { word: "child", type: "Person" },
    { word: "table", type: "Thing" },
    { word: "ball", type: "Thing" },
    { word: "beach", type: "Place" },
    { word: "book", type: "Thing" },
    { word: "garden", type: "Place" },
    { word: "baker", type: "Person" }
  ];

  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [sortedWords, setSortedWords] = useState({
    Person: [],
    Place: [],
    Thing: []
  });
  const [showAnswer, setShowAnswer] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [lastInteractionTime, setLastInteractionTime] = useState(Date.now());
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);

  // Activity tracking
  const { recordMistake, startQuestion } = useActivityTracking();
  const [recordedQuestions, setRecordedQuestions] = useState({});
  const [questionStartTimes, setQuestionStartTimes] = useState({});
  const [introAudioPlaying, setIntroAudioPlaying] = useState(true);
  // Audio and feedback config
  const audioFiles = useRef({
    greatJob: new Audio("/brilliant.mp3"),
    notQuiteTryAgain: new Audio("/not quite try again.mp3"),
    notQuiteTryAgain1: new Audio("/tryagain.mp3"),
    wellDone: new Audio("/well done.mp3"),
    pro: new Audio("/Great job.mp3"),
    threeInARow: new Audio("/wow three in arow.mp3"),
    crushingIt: new Audio("/you are crushing it.mp3"),
    almostThere: new Audio("/almost there.mp3"),
    niceWork: new Audio("/u found all the nouns.mp3"),
    correct: new Audio("/adjectiveassets/CORRECT.mp3"),
    wrong: new Audio("/adjectiveassets/wrong.mp3"),
  });

  const feedbackConfig = {
    greatJob: {
      gif: "/brilliant.gif",
      bufferTime: 200,
      preloadTime: 100
    },
    notQuiteTryAgain1: {
      gif: "/tryagain.gif",
      bufferTime: 300,
      preloadTime: 100
    },
    notQuiteTryAgain: {
      gif: "/not quite try again.gif",
      bufferTime: 300,
      preloadTime: 100
    },
    wellDone: {
      gif: "/well done.gif",
      bufferTime: 250,
      preloadTime: 100
    },
    pro: {
      gif: "/Great job.gif",
      bufferTime: 400,
      preloadTime: 200
    },
    threeInARow: {
      gif: "/wow three in a row.gif",
      bufferTime: 400,
      preloadTime: 200
    },
    crushingIt: {
      gif: "/you are crushing it.gif",
      bufferTime: 400,
      preloadTime: 200
    },
    almostThere: {
      gif: "/almost there.gif",
      bufferTime: 300,
      preloadTime: 100
    },
    niceWork: {
      gif: "/u found all the nouns.gif",
      bufferTime: 500,
      preloadTime: 150
    },
    correct: {
      gif: "/bear.png",
      bufferTime: 200,
      preloadTime: 100
    },
    wrong: {
      gif: "/bear.png",
      bufferTime: 200,
      preloadTime: 100
    },
    default: {
      gif: "/bear.png",
      bufferTime: 0,
      preloadTime: 0
    }
  };
  useEffect(() => {
    pageStartCorrectRef.current = correctCount;
    pageStartWrongRef.current = wrongCount;
  }, []);
  useEffect(() => {
    if (showConfetti) {
      setTimeout(() => setShowConfetti(false), 2000);
    }
  }, [showConfetti]);

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);
  // Start timer for current word
  useEffect(() => {
    const currentWord = words[currentWordIndex]?.word;
    if (currentWord && !questionStartTimes[currentWord]) {
      const startTime = new Date().toISOString();
      setQuestionStartTimes(prev => ({
        ...prev,
        [currentWord]: startTime
      }));
      console.log(`⏱️ Started timer for word: ${currentWord}`);
    }
  }, [currentWordIndex]);

  // Play intro audio on mount
  useEffect(() => {
    setIsAudioPlaying(true);
    const introAudio = new Audio('/quizthreeone.mp3');

    introAudio.play().catch((error) => {
      console.error("Intro audio playback failed:", error);
    });

    // Highlight Person at 24 seconds
    const personTimer = setTimeout(() => {
      setHighlightPerson(true);
      setTimeout(() => setHighlightPerson(false), 2000);
    }, 25000);

    // Highlight Place at 26 seconds
    const placeTimer = setTimeout(() => {
      setHighlightPlace(true);
      setTimeout(() => setHighlightPlace(false), 2000);
    }, 27000);

    // Highlight Thing at 28 seconds
    const thingTimer = setTimeout(() => {
      setHighlightThing(true);
      setTimeout(() => setHighlightThing(false), 2000);
    }, 29000);

    introAudio.onended = () => {
      setIntroAudioPlaying(false);
      setIsAudioPlaying(false);
    };

    const fallbackTimer = setTimeout(() => {
      setIntroAudioPlaying(false);
      setIsAudioPlaying(false);
    }, 60000);

    return () => {
      clearTimeout(personTimer);
      clearTimeout(placeTimer);
      clearTimeout(thingTimer);
      clearTimeout(fallbackTimer);
      introAudio.pause();
      introAudio.currentTime = 0;
    };
  }, []);

  // Camera functions
  const startCamera = async () => {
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

      console.log('✅ Got camera stream!', stream);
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

  useEffect(() => {
    if (isCameraOn && pendingStream && videoRef.current) {
      console.log('📹 Video element is now ready! Setting stream...');
      videoRef.current.srcObject = pendingStream;
      streamRef.current = pendingStream;

      videoRef.current.play()
        .then(() => console.log('✅ Video playing successfully'))
        .catch(e => console.log('⚠️ Play error (might be ok):', e));

      setPendingStream(null);
      console.log('✅ Stream successfully attached to video element');
    }
  }, [isCameraOn, pendingStream]);

  useEffect(() => {
    console.log('🎬 Auto-starting camera for QuizPageOne...');
    startCamera();

    return () => {
      stopCamera();
    };
  }, []);

  // Play audio and gif function
  const playAudioAndGif = (audioKey, gifKey) => {
    setIsAudioPlaying(true);
    Object.values(audioFiles.current).forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });

    const audio = audioFiles.current[audioKey];
    const config = feedbackConfig[gifKey] || feedbackConfig.default;
    const bearImg = document.querySelector('.bear-img');

    if (!audio || !bearImg) return;

    const gif = new Image();
    gif.src = config.gif;

    let playTimeout;
    let endTimeout;

    const cleanup = () => {
      if (playTimeout) clearTimeout(playTimeout);
      if (endTimeout) clearTimeout(endTimeout);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('error', cleanup);
    };

    const onPlay = () => {
      playTimeout = setTimeout(() => {
        bearImg.src = gif.src;
      }, config.preloadTime);
    };

    const onEnd = () => {
      endTimeout = setTimeout(() => {
        bearImg.src = feedbackConfig.default.gif;
        setIsAudioPlaying(false);
        cleanup();
      }, config.bufferTime);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('error', cleanup);

    audio.play().catch(e => {
      console.error('Audio play failed:', e);
      cleanup();
    });
  };

  // --------- Record Answer Function ----------
  const recordAnswer = async (word, isCorrect, attemptNumber) => {
    const questionId = `quizthree_${word}`;

    if (recordedQuestions[questionId]) return;

    try {
      await recordMistake({
        page_name: 'QuizthreeYearone',
        page_type: 'word_clicking',
        question_id: questionId,
        question_text: `Sort the word: ${word}`,
        correct_answer: words.find(w => w.word === word)?.type || '',
        user_attempt: word,
        attempt_number: attemptNumber,
        mistake_type: isCorrect ? 'correct_answer' : 'wrong_selection',
        time_started: questionStartTimes[word],
        time_completed: new Date().toISOString(),
      });

      setRecordedQuestions(prev => ({ ...prev, [questionId]: true }));
      console.log(`✅ Recorded ${isCorrect ? 'correct' : 'wrong'} for: ${word}`);
    } catch (error) {
      console.error('❌ Failed to record:', error);
    }
  };

  // Handle category button click
  const handleCategoryClick = (category) => {
    if (isAudioPlaying || introAudioPlaying || currentWordIndex >= words.length) return;

    setLastInteractionTime(Date.now());
    const currentWord = words[currentWordIndex];
    const isCorrect = currentWord.type === category;

    if (isCorrect) {
      // Correct answer
      setShowBlast(true);
      setTimeout(() => setShowBlast(false), 1000);

      setSortedWords(prev => ({
        ...prev,
        [category]: [...prev[category], currentWord.word]
      }));

      setCorrectCount(prev => prev + 1);
      const newConsecutive = consecutiveCorrect + 1;
      setConsecutiveCorrect(newConsecutive);

      // Play appropriate audio
      if (newConsecutive === 3) {
        playAudioAndGif('threeInARow', 'threeInARow');
      } else if (correctCount + 1 === 5) {
        playAudioAndGif('pro', 'pro');
      } else if (currentWordIndex === words.length - 1) {
        setShowConfetti(true);
        playAudioAndGif('niceWork', 'niceWork');
      } else {
        playAudioAndGif('correct', 'correct');
      }

      setFeedback('Correct! 🎉');
      recordAnswer(currentWord.word, true, attempts + 1);
      setAttempts(0);
      setShowAnswer(false);

      // Move to next word after a short delay
      setTimeout(() => {
        setCurrentWordIndex(prev => prev + 1);
        setFeedback('');
      }, 1500);

    } else {
      // Wrong answer
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setConsecutiveCorrect(0);

      if (newAttempts >= 2) {
        // Show answer after 2 wrong attempts - now count as wrong
        setWrongCount(prev => prev + 1);
        setShowAnswer(true);
        setFeedback(`The correct answer is: ${currentWord.type}`);
        playAudioAndGif('notQuiteTryAgain', 'notQuiteTryAgain');
        recordAnswer(currentWord.word, false, 2);

        // Auto-sort to correct category after showing answer
        setTimeout(() => {
          setSortedWords(prev => ({
            ...prev,
            [currentWord.type]: [...prev[currentWord.type], currentWord.word]
          }));
          setAttempts(0);
          setShowAnswer(false);
          setCurrentWordIndex(prev => prev + 1);
          setFeedback('');
        }, 2500);
      } else {
        // First wrong attempt - don't count as wrong yet
        setFeedback('Try again! One more chance.');
        playAudioAndGif('wrong', 'wrong');
      }
    }
  };

  // Reset function
  const resetActivity = () => {
    Object.values(audioFiles.current).forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });

    setCurrentWordIndex(0);
    setAttempts(0);
    setSortedWords({ Person: [], Place: [], Thing: [] });
    setShowAnswer(false);
    setFeedback('');
    setCorrectCount(0);
    setWrongCount(0);
    setConsecutiveCorrect(0);
    setShowBlast(false);
    setShowConfetti(false);
    setLastInteractionTime(Date.now());
    setIsAudioPlaying(false);
    setRecordedQuestions({});
  };

  const gameCompleted = currentWordIndex >= words.length;
  const currentWord = words[currentWordIndex];

  // ... return statement continues below

  return (
    <div
      style={{
        backgroundColor: "white",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Comic Neue', sans-serif"
      }}
    >
      <style>
        {`
@import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');

/* Mobile-first base styles */
.quiz-footer img {
  width: 100%;
  height: auto;
  display: block;
}

/* Base (mobile) sizes */
.quiz-task {
  margin-left: 8px;
  margin-right: 8px;
  margin-top: 20px;
  text-align: left;
  font-size: 24px;
  font-family: 'Comic Neue', sans-serif;
  padding: 0 12px;
  box-sizing: border-box;
}

.bear-img {
  width: 180px;
  height: 175px;
  position: relative;
  margin: 10px auto;
  display: block;
  z-index: 3;
}

.current-word-display {
  padding: 14px 20px;
  margin: 14px auto;
  max-width: 320px;
}

.current-word { font-size: 28px; }

.category-btn { padding: 10px 18px; font-size: 18px; min-width: 100px; border-radius: 12px; }

.category-buttons { gap: 12px; margin: 18px 0; }

.camera-widget { position: absolute; top: 120px; left: 10px; width: 140px; height: 86px; z-index: 100; }

.scoreboard-container {
  position: absolute;
  margin-top: 9%;
  right: 1%;
  z-index: 1000;
  transform: scale(0.65);
  transform-origin: top right;
}

.scoreboard-card { min-width: 100px; padding: 0.35rem; border-radius: 1rem; opacity: 0.97; background: linear-gradient(90deg, rgba(190,225,241,0.14) 70%, rgba(190,225,241,0.58)); }
.scoreboard-label { font-size: 0.75rem; }
.scoreboard-value { font-size: 1rem; }
.scoreboard-content { gap: 0.4rem; }

/* Scale up at common breakpoints */
@media (min-width: 576px) {
  .quiz-task { font-size: 32px; margin-top: 30px; padding: 0 18px; }
  .bear-img { width: 280px; height: 272px; }
  .current-word { font-size: 36px; }
  .category-btn { font-size: 24px; padding: 12px 28px; }
  .camera-widget { top: 150px; left: 20px; width: 180px; height: 111px; }
  .scoreboard-container { transform: scale(0.75); margin-top: 20%; }
}

@media (min-width: 768px) {
  .quiz-task { font-size: 36px; margin-top: 35px; }
  .bear-img { width: 350px; height: 340px; }
  .current-word { font-size: 42px; }
  .category-btn { font-size: 28px; padding: 14px 36px; }
  .camera-widget { top: 180px; left: 30px; width: 220px; height: 135px; }
  .scoreboard-container { transform: scale(0.85); }
}

@media (min-width: 992px) {
  .quiz-task { font-size: 40px; margin-top: 45px; }
  .bear-img { width: 400px; height: 388px; }
  .current-word { font-size: 48px; }
  .category-btn { font-size: 32px; }
  .camera-widget { top: 200px; left: 50px; width: 250px; height: 154px; }
  .scoreboard-container { transform: scale(0.9); margin-top: 20%; }
}

@media (min-width: 1200px) {
  .quiz-task { font-size: 48px; margin-top: 55px; }
  .bear-img { width: 490px; height: 475px; }
  .current-word { font-size: 52px; }
  .scoreboard-container { transform: scale(0.95); margin-top: 20%; }
}

@media (min-width: 1400px) {
  .quiz-task { font-size: 52px; }
  .bear-img { width: 520px; height: 505px; }
  .scoreboard-container { transform: scale(1); margin-top: 16%; right: 1.5%; }
}

.quiz-content {
  flex: 1;
  position: relative;
  display: flex;
}

.image-row {
  position: relative;
  top: 17vh;
  left: -34vh;
  display: flex;
  justify-content: flex-start;
  width: calc(100% + 40px);
  margin-left: -20px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
  .image-row {
    top: 17vh;
    left: -34vh;
  }
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
  .image-row {
    top: 17vh;
    left: -34vh;
  }
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
  .image-row {
    top: 17vh;
    left: -30vh;
  }
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
  .image-row {
    top: 17vh;
    left: -25vh;
  }
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
  .image-row {
    top: 15vh;
    left: -20vh;
  }
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
  .image-row {
    top: 12vh;
    left: -15vh;
  }
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
  .image-row {
    top: 10vh;
    left: -10vh;
  }
}

.underscore-img {
  width: 230px;
  height: 345px;
  position: absolute;
  top: 0;
  margin-left: 25%;
  margin-top: 50%;
  z-index: 2;
  padding-top: 35px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
  .underscore-img {
    width: 250px;
    height: 375px;
    padding-top: 40px;
  }
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
  .underscore-img {
    width: 230px;
    height: 345px;
    padding-top: 35px;
  }
}

/* Tablet Large (992px - 1199px) - Hide underscore-img */
@media (max-width: 1199px) and (min-width: 992px) {
  .underscore-img {
    display: none;
  }
}

/* Tablet (768px - 991px) - Hide underscore-img */
@media (max-width: 991px) and (min-width: 768px) {
  .underscore-img {
    display: none;
  }
}

/* Mobile Large (576px - 767px) - Hide underscore-img */
@media (max-width: 767px) and (min-width: 576px) {
  .underscore-img {
    display: none;
  }
}

/* Mobile Small (below 576px) - Hide underscore-img */
@media (max-width: 575px) {
  .underscore-img {
    display: none;
  }
}

/* Extra Small Mobile (below 400px) - Hide underscore-img */
@media (max-width: 399px) {
  .underscore-img {
    display: none;
  }
}

.bear-img {
  width: 490px;
  height: 475px;
  left: 30px;
  margin-left: 25%;
  position: absolute;
  margin-top: 25px;
  z-index: 3;
  padding-top: 10px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
  .bear-img {
    width: 520px;
    height: 505px;
    margin-top: 25px;
    padding-top: 10px;
  }
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
  .bear-img {
    width: 490px;
    height: 475px;
    margin-top: 25px;
    padding-top: 10px;
  }
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
  .bear-img {
    width: 400px;
    height: 388px;
    margin-top: 55px;
    padding-top: 8px;
    margin-left: 80%;
  }
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
  .bear-img {
    width: 350px;
    height: 340px;
    margin-top: 18px;
    padding-top: 6px;
    margin-left: 130%;
  }
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
  .bear-img {
    width: 280px;
    height: 272px;
    margin-top: 15px;
    padding-top: 5px;
  }
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
  .bear-img {
    width: 220px;
    height: 214px;
    margin-top: 12px;
    padding-top: 4px;
  }
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
  .bear-img {
    width: 180px;
    height: 175px;
    margin-top: 10px;
    padding-top: 3px;
  }
}

.quiz-task {
  margin-left: 10px;
  margin-right: 10px;
  margin-top: 55px;
  text-align: left;
  font-size: 48px;
  font-family: 'Comic Neue', sans-serif;
  padding: 0 40px;
  box-sizing: border-box;
}

.circle-highlight {
  border: 3px solid #FFBF00;
  border-radius: 40px;
  padding: 3px 7px;
  display: inline-block;
}

/* Word Display Box */
.current-word-display {
  background: linear-gradient(135deg,rgb(74, 78, 97) 0%,rgb(184, 38, 38) 100%);
  border-radius: 20px;
  padding: 30px 50px;
  margin: 20px auto;
  text-align: center;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
  max-width: 300px;
}

.current-word {
  font-size: 52px;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  font-family: 'Comic Neue', sans-serif;
}

/* Category Buttons */
.category-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 30px 0;
}

.category-btn {
  padding: 15px 40px;
  font-size: 24px;
  font-weight: bold;
  border: 3px solid #333;
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Comic Neue', sans-serif;
  min-width: 120px;
}

.category-btn.person {
  background-color: #FFE4B5;
  border-color: #FFA500;
}

.category-btn.person:hover {
  background-color: #FFD700;
  transform: scale(1.05);
}

.category-btn.place {
  background-color: #B5FFB5;
  border-color: #32CD32;
}

.category-btn.place:hover {
  background-color: #90EE90;
  transform: scale(1.05);
}

.category-btn.thing {
  background-color: #B5D4FF;
  border-color: #4169E1;
}

.category-btn.thing:hover {
  background-color: #87CEEB;
  transform: scale(1.05);
}

.category-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* Sorting Table */
.sorting-table {
  width: 100%;
  max-width: 700px;
  margin: 20px auto;
  border-collapse: collapse;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border-radius: 15px;
  overflow: hidden;
}

.sorting-table th {
  padding: 15px;
  font-size: 22px;
  font-weight: bold;
  text-align: center;
  font-family: 'Comic Neue', sans-serif;
}

.sorting-table th.person-header {
  background-color: #FFE4B5;
  border-bottom: 3px solid #FFA500;
}

.sorting-table th.place-header {
  background-color: #B5FFB5;
  border-bottom: 3px solid #32CD32;
}

.sorting-table th.thing-header {
  background-color: #B5D4FF;
  border-bottom: 3px solid #4169E1;
}

.sorting-table td {
  padding: 15px;
  text-align: center;
  vertical-align: top;
  min-height: 100px;
  background-color: white;
  border: 1px solid #e0e0e0;
}

.sorted-word {
  display: inline-block;
  background-color: #f0f0f0;
  padding: 5px 12px;
  margin: 3px;
  border-radius: 10px;
  font-size: 18px;
  font-family: 'Comic Neue', sans-serif;
}

/* Feedback */
.feedback-message {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  margin: 15px 0;
  min-height: 35px;
  font-family: 'Comic Neue', sans-serif;
}

.feedback-message.correct {
  color: #4CAF50;
}

.feedback-message.wrong {
  color: #f44336;
}

/* Progress indicator */
.progress-indicator {
  text-align: center;
  font-size: 18px;
  color: #666;
  margin-bottom: 10px;
  font-family: 'Comic Neue', sans-serif;
}

/* Completion message */
.completion-message {
  text-align: center;
  font-size: 36px;
  font-weight: bold;
  color: #4CAF50;
  padding: 30px;
  font-family: 'Comic Neue', sans-serif;
}

.confetti-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1000;
  overflow: hidden;
}

.confetti-piece {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #f2d74e;
  border-radius: 20%;
  animation: fall 2s ease-in-out forwards;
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

.blast {
  position: fixed;
  width: 200px;
  height: 200px;
  background: url('/paper-blast.png');
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0;
  z-index: 1000;
}

.left-blast {
  left: 0;
  animation: leftBlast 0.5s ease-in-out forwards;
}

.right-blast {
  right: 0;
  animation: rightBlast 0.5s ease-in-out forwards;
}

@keyframes leftBlast {
  0% {
    transform: translateX(-100%) scale(0);
    opacity: 0;
  }
  50% {
    transform: translateX(-50%) scale(1.5);
    opacity: 1;
  }
  100% {
    transform: translateX(0) scale(2);
    opacity: 0;
  }
}

@keyframes rightBlast {
  0% {
    transform: translateX(100%) scale(0);
    opacity: 0;
  }
  50% {
    transform: translateX(50%) scale(1.5);
    opacity: 1;
  }
  100% {
    transform: translateX(0) scale(2);
    opacity: 0;
  }
}
  @keyframes highlight-button {
  0%, 100% { 
    transform: scale(1);
    box-shadow: 0 0 0 rgba(255, 193, 7, 0);
  }
  50% { 
    transform: scale(1.1);
    box-shadow: 0 0 20px rgba(255, 193, 7, 0.8);
  }
}

.category-btn.highlight {
  animation: highlight-button 1s ease-in-out infinite;
  border-width: 4px;
}

/* Camera Widget Styles - Responsive */
.camera-widget {
  position: absolute;
  top: 260px;
  left: 100px;
  z-index: 100;
  width: 296px;
  height: 182px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
  .camera-widget {
    top: 230px;
    left: 100px;
    width: 320px;
    height: 197px;
  }
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
  .camera-widget {
    top: 200px;
    left: 50px;
    width: 296px;
    height: 182px;
  }
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
  .camera-widget {
    top: 200px;
    left: 50px;
    width: 250px;
    height: 154px;
  }
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
  .camera-widget {
    top: 180px;
    left: 30px;
    width: 220px;
    height: 135px;
  }
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
  .camera-widget {
    top: 150px;
    left: 20px;
    width: 180px;
    height: 111px;
  }
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
  .camera-widget {
    top: 120px;
    left: 10px;
    width: 140px;
    height: 86px;
  }
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
  .camera-widget {
    top: 100px;
    left: 5px;
    width: 120px;
    height: 74px;
  }
}

.camera-frame {
  width: 100%;
  height: 100%;
  border-radius: 15px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  position: relative;
}

@media (max-width: 767px) {
  .camera-frame {
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  }
}

@media (max-width: 575px) {
  .camera-frame {
    border-radius: 10px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
  }
}

.camera-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}

.camera-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2a2a2a;
  color: #fff;
  border-radius: inherit;
  min-height: 100%;
}

@media (max-width: 767px) {
  .camera-placeholder {
    padding: 10px;
  }
}

@media (max-width: 575px) {
  .camera-placeholder {
    padding: 8px;
  }
}

@media (max-width: 399px) {
  .camera-placeholder {
    padding: 5px;
  }
}

.camera-icon {
  font-size: 40px;
}

@media (max-width: 1199px) and (min-width: 992px) {
  .camera-icon {
    font-size: 35px;
  }
}

@media (max-width: 991px) and (min-width: 768px) {
  .camera-icon {
    font-size: 30px;
  }
}

@media (max-width: 767px) and (min-width: 576px) {
  .camera-icon {
    font-size: 25px;
  }
}

@media (max-width: 575px) {
  .camera-icon {
    font-size: 20px;
  }
}

@media (max-width: 399px) {
  .camera-icon {
    font-size: 18px;
  }
}

.camera-controls {
  position: absolute;
  bottom: 8px;
  right: 89px;
  display: flex;
  gap: 6px;
}

@media (max-width: 1199px) and (min-width: 992px) {
  .camera-controls {
    bottom: 7px;
    right: 75px;
    gap: 5px;
  }
}

@media (max-width: 991px) and (min-width: 768px) {
  .camera-controls {
    bottom: 6px;
    right: 65px;
    gap: 5px;
  }
}

@media (max-width: 767px) and (min-width: 576px) {
  .camera-controls {
    bottom: 5px;
    right: 50px;
    gap: 4px;
  }
}

@media (max-width: 575px) {
  .camera-controls {
    bottom: 5px;
    right: 10px;
    gap: 4px;
  }
}

@media (max-width: 399px) {
  .camera-controls {
    bottom: 4px;
    right: 8px;
    gap: 3px;
  }
}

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
}

@media (max-width: 1199px) and (min-width: 992px) {
  .camera-control-btn {
    width: 28px;
    height: 28px;
  }
}

@media (max-width: 991px) and (min-width: 768px) {
  .camera-control-btn {
    width: 26px;
    height: 26px;
  }
}

@media (max-width: 767px) and (min-width: 576px) {
  .camera-control-btn {
    width: 24px;
    height: 24px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
}

@media (max-width: 575px) {
  .camera-control-btn {
    width: 22px;
    height: 22px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  }
}

@media (max-width: 399px) {
  .camera-control-btn {
    width: 20px;
    height: 20px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }
}

.camera-control-btn:hover {
  background-color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

.camera-control-btn svg,
.camera-svg-icon {
  width: 100%;
  height: 100%;
  max-width: 20px;
  max-height: 20px;
}

@media (max-width: 1199px) and (min-width: 992px) {
  .camera-control-btn svg,
  .camera-svg-icon {
    max-width: 18px;
    max-height: 18px;
  }
}

@media (max-width: 991px) and (min-width: 768px) {
  .camera-control-btn svg,
  .camera-svg-icon {
    max-width: 16px;
    max-height: 16px;
  }
}

@media (max-width: 767px) and (min-width: 576px) {
  .camera-control-btn svg,
  .camera-svg-icon {
    max-width: 14px;
    max-height: 14px;
  }
}

@media (max-width: 575px) {
  .camera-control-btn svg,
  .camera-svg-icon {
    max-width: 12px;
    max-height: 12px;
  }
}

@media (max-width: 399px) {
  .camera-control-btn svg,
  .camera-svg-icon {
    max-width: 10px;
    max-height: 10px;
  }
}

.scoreboard-container {
  position: absolute;
  margin-top: 20%;
  right: 1%;
  z-index: 1000;
  transform: scale(1);
  transform-origin: top right;
}

.scoreboard-card {
  min-width: 140px;
  border-radius: 1rem;
  opacity: 0.97;
  background: linear-gradient(90deg, rgba(190, 225, 241, 0.14) 70%, rgba(190, 225, 241, 0.58));
  padding: 0.75rem;
  transition: transform 0.3s ease;
}

.scoreboard-label {
  font-size: 1.2rem;
}

.scoreboard-value {
  font-size: 1.6rem;
}

.scoreboard-content {
  gap: 0.75rem;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
  .scoreboard-container {
    margin-top: 16%;
    right: 1.5%;
    transform: scale(1);
  }
  .scoreboard-card {
    min-width: 160px;
    padding: 0.75rem;
  }
  .scoreboard-label {
    font-size: 1.3rem;
  }
  .scoreboard-value {
    font-size: 1.8rem;
  }
  .scoreboard-content {
    gap: 0.75rem;
  }
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
  .scoreboard-container {
    margin-top: 20%;
    right: 1%;
    transform: scale(0.95);
  }
  .scoreboard-card {
    min-width: 140px;
    padding: 0.7rem;
  }
  .scoreboard-label {
    font-size: 1.15rem;
  }
  .scoreboard-value {
    font-size: 1.55rem;
  }
  .scoreboard-content {
    gap: 0.7rem;
  }
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
  .scoreboard-container {
    margin-top: 20%;
    right: 1%;
    transform: scale(0.9);
  }
  .scoreboard-card {
    min-width: 130px;
    padding: 0.6rem;
  }
  .scoreboard-label {
    font-size: 1.05rem;
  }
  .scoreboard-value {
    font-size: 1.4rem;
  }
  .scoreboard-content {
    gap: 0.65rem;
  }
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
  .scoreboard-container {
    margin-top: 20%;
    right: 1%;
    transform: scale(0.85);
  }
  .scoreboard-card {
    min-width: 120px;
    padding: 0.55rem;
  }
  .scoreboard-label {
    font-size: 0.95rem;
  }
  .scoreboard-value {
    font-size: 1.25rem;
  }
  .scoreboard-content {
    gap: 0.6rem;
  }
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
  .scoreboard-container {
    margin-top: 20%;
    right: 1%;
    transform: scale(0.75);
  }
  .scoreboard-card {
    min-width: 110px;
    padding: 0.45rem;
  }
  .scoreboard-label {
    font-size: 0.85rem;
  }
  .scoreboard-value {
    font-size: 1.15rem;
  }
  .scoreboard-content {
    gap: 0.5rem;
  }
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
  .scoreboard-container {
    margin-top: 9%;
    right: 1%;
    transform: scale(0.65);
  }
  .scoreboard-card {
    min-width: 100px;
    padding: 0.4rem;
  }
  .scoreboard-label {
    font-size: 0.75rem;
  }
  .scoreboard-value {
    font-size: 1rem;
  }
  .scoreboard-content {
    gap: 0.45rem;
  }
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
  .scoreboard-container {
    margin-top: 19%;
    right: 0.5%;
    transform: scale(0.55);
  }
  .scoreboard-card {
    min-width: 90px;
    padding: 0.35rem;
  }
  .scoreboard-label {
    font-size: 0.65rem;
  }
  .scoreboard-value {
    font-size: 0.9rem;
  }
  .scoreboard-content {
    gap: 0.4rem;
  }
}
`}
      </style>

      <main className="container-fluid bg-white d-flex flex-column position-relative">
        {/* Scoreboard */}
        <div className="scoreboard-container">
          <ScoreBoard correctCount={correctCount} wrongCount={wrongCount} />
        </div>

        {/* Confetti */}
        {showConfetti && (
          <div className="confetti-container">
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className="confetti-piece"
                style={{
                  left: `${Math.random() * 100}%`,
                  backgroundColor: `hsl(${Math.random() * 360}, 100%, 50%)`,
                  animationDelay: `${Math.random() * 0.5}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Blast */}
        {showBlast && (
          <>
            <div className="blast left-blast" />
            <div className="blast right-blast" />
          </>
        )}

        <Header />

        {/* Camera and Banner */}
        <div className="position-relative w-100 mb-1" style={{ height: 'auto' }}>
          <div className="camera-widget">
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
              <div className="camera-controls">
                <button className="camera-control-btn video-btn">
                  <svg className="camera-svg-icon" viewBox="0 0 24 24" fill="currentColor" style={{ width: '100%', height: '100%' }}>
                    <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <img
            src="/nounpro/ACTIVITY 4.svg"
            alt="Header Background"
            className="img-fluid w-100"
            style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
          />
        </div>

        {/* Quiz Content */}
        <div className="container">
          <div className="row">
            {/* Left Spacer - Hidden on mobile */}
            <div className="col-lg-1 col-md-1 col-sm-1 col-12 d-none d-sm-block"></div>
            
            {/* Bear Image Column - Mobile: Full width on top, Desktop: Left side */}
            <div className="col-lg-2 col-md-2 col-sm-4 col-12 order-1 order-sm-0 d-flex align-items-start justify-content-center mb-4 mb-sm-4">
              <div className="image-row text-center">
                <img src="/_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>

            {/* Main Content Column - Mobile: Below bear image, Desktop: Right side */}
            <div className="col-lg-8 col-md-8 col-sm-7 col-12 order-2 order-sm-0">
              <div className="quiz-task">
                <p style={{ fontSize: '32px', marginBottom: '10px' }}>
                  Let's sort some words!
                </p>
                <p style={{ fontSize: '24px', marginBottom: '20px' }}>
                  <span className="">Tap</span> <strong>Person</strong>, <strong>Place</strong>, or <strong>Thing</strong> to show what kind of noun it is!
                </p>

                {!gameCompleted ? (
                  <>
                    {/* Progress */}
                    <div className="progress-indicator">
                      Word {currentWordIndex + 1} of {words.length}
                    </div>

                    {/* Current Word Display */}
                    <div className="current-word-display">
                      <span className="current-word">{currentWord?.word}</span>
                    </div>

                    {/* Category Buttons */}
                    <div className="category-buttons">
                      <button
                        className={`category-btn person ${highlightPerson ? 'highlight' : ''}`}
                        onClick={() => handleCategoryClick('Person')}
                        disabled={isAudioPlaying || introAudioPlaying || showAnswer}
                      >
                        Person
                      </button>
                      <button
                        className={`category-btn place ${highlightPlace ? 'highlight' : ''}`}
                        onClick={() => handleCategoryClick('Place')}
                        disabled={isAudioPlaying || introAudioPlaying || showAnswer}
                      >
                        Place
                      </button>
                      <button
                        className={`category-btn thing ${highlightThing ? 'highlight' : ''}`}
                        onClick={() => handleCategoryClick('Thing')}
                        disabled={isAudioPlaying || introAudioPlaying || showAnswer}
                      >
                        Thing
                      </button>
                    </div>

                    {/* Feedback */}
                    <div className={`feedback-message ${feedback.includes('Correct') ? 'correct' : 'wrong'}`}>
                      {feedback}
                    </div>
                  </>
                ) : (
                  <div className="completion-message">
                    🎉 Great job! You sorted all the words! 🎉
                  </div>
                )}

                {/* Sorting Table */}
                <table className="sorting-table">
                  <thead>
                    <tr>
                      <th className="person-header">Person</th>
                      <th className="place-header">Place</th>
                      <th className="thing-header">Thing</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        {sortedWords.Person.map((word, idx) => (
                          <span key={idx} className="sorted-word">{word}</span>
                        ))}
                      </td>
                      <td>
                        {sortedWords.Place.map((word, idx) => (
                          <span key={idx} className="sorted-word">{word}</span>
                        ))}
                      </td>
                      <td>
                        {sortedWords.Thing.map((word, idx) => (
                          <span key={idx} className="sorted-word">{word}</span>
                        ))}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Action Buttons */}
                <div className="d-flex justify-content-center align-items-center gap-4 mt-3">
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
                      cursor: (!gameCompleted || isAudioPlaying) ? 'not-allowed' : 'pointer'
                    }}
                    onClick={resetActivity}
                    disabled={!gameCompleted || isAudioPlaying || introAudioPlaying}                  >
                    TRY AGAIN
                  </button>
                  <button
                    className="btn"
                    style={{
                      fontFamily: "'Sen', sans-serif",
                      fontWeight: 800,
                      color: 'white',
                      fontSize: '15px',
                      padding: '16px 25px',
                      borderRadius: '6px',
                      transition: 'background-color 0.3s ease',
                      cursor: (!gameCompleted || isAudioPlaying) ? 'not-allowed' : 'pointer',
                      backgroundColor: gameCompleted ? '#0AAAE1' : '#cccccc',
                    }}
                    onClick={() => {
                      const pageCorrect = correctCount - pageStartCorrectRef.current;
                      const pageWrong = wrongCount - pageStartWrongRef.current;
                      updateScores(pageCorrect, pageWrong);

                      finalizeScores();
                      window.location.href = "/resultNouns";
                    }}
                    disabled={!gameCompleted || isAudioPlaying || introAudioPlaying}                  >
                    NEXT QUESTION
                  </button>
                </div>
              </div>
            </div>

            {/* Right Spacer - Hidden on mobile */}
            <div className="col-lg-2 col-md-2 col-sm-2 col-12 d-none d-sm-block"></div>
          </div>
        </div>

        <footer className="quiz-footer" style={{
          width: '100%',
          position: 'relative',
          marginTop: '8%',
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
      </main>
    </div>
  );
};

export default QuizthreeYearone;