import React, { useState, useEffect, useRef } from "react";
import { FaSearch, FaRegBell } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { Link } from 'react-router-dom';
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useActivityTracking } from '../hooks/useActivityTracking';
import { updateScores } from '../utils/scoreTracking';
import ScoreBoard from "./common/ScoreBoard";

const QuizPageOne = () => {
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

  // Activity tracking
  const { recordMistake, startQuestion } = useActivityTracking();
  const [questionStartTimes, setQuestionStartTimes] = useState({});
  const [introAudioPlaying, setIntroAudioPlaying] = useState(true);

  // Camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Game state
  const correctAnswers = ["cat", "hat", "book", "bed", "school"];
  const allOptions = [
    ["cat", "hat", "book"],
    ["bed", "school", "run"],
    ["jump", "red", "big", "fast"],
  ];
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [lastInteractionTime, setLastInteractionTime] = useState(Date.now());
  const [selected, setSelected] = useState({});
  const [attemptCount, setAttemptCount] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  // Track which words have already been recorded to prevent duplicates
  const recordedWordsRef = useRef(new Set());

  // ✅ Track page-level scores
  const pageStartCorrectRef = useRef(0);
  const pageStartWrongRef = useRef(0);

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

  // ✅ Store page start scores
  useEffect(() => {
    pageStartCorrectRef.current = correctCount;
    pageStartWrongRef.current = wrongCount;
  }, []);

  // ✅ CHECK FOR EXISTING SESSION (DON'T START NEW ONE)
  useEffect(() => {
    const checkSession = () => {
      const currentSessionId = localStorage.getItem('currentActivitySessionId');
      
      if (!currentSessionId) {
        console.error('❌ No session found in QuizoneYearone! Session should have been started in QuizPageOne.');
        console.error('⚠️ User may have navigated directly to this page.');
      } else {
        console.log('✅ QuizoneYearone using existing session:', currentSessionId);
      }
    };

    checkSession();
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

  // Play intro audio on mount
  useEffect(() => {
    const introAudio = new Audio('/quizoneone.mp3');

    introAudio.play().catch((error) => {
      console.error("Intro audio playback failed:", error);
    });

    introAudio.onended = () => {
      setIntroAudioPlaying(false);
      setIsAudioPlaying(false);
    };

    const fallbackTimer = setTimeout(() => {
      setIntroAudioPlaying(false);
    }, 60000);

    return () => {
      clearTimeout(fallbackTimer);
      introAudio.pause();
      introAudio.currentTime = 0;
    };
  }, []);

// ✅ Start timing for all words when page loads (FIXED - only runs once)
useEffect(() => {
  const times = {};
  allOptions.flat().forEach(word => {
    const questionId = `quizone_${word}`;
    // startQuestion returns the time synchronously, so we can use it immediately
    const startTime = startQuestion(questionId);
    times[questionId] = startTime;
  });
  setQuestionStartTimes(times);
  console.log('⏱️ Question start times recorded:', times);
}, []); // ✅ Empty dependency array - only run ONCE on mount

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
  console.log('🎬 Auto-starting camera for QuizoneYearone...');
  startCamera();

  return () => {
    stopCamera();
  };
}, []);

// Play audio and gif function
const playAudioAndGif = (audioKey, gifKey) => {
  // Stop any currently playing audio first
  Object.values(audioFiles.current).forEach(audio => {
    try {
      if (!audio.paused) {
        audio.pause();
      }
      audio.currentTime = 0;
    } catch (e) {
      // Ignore errors when stopping audio
    }
  });

  const audio = audioFiles.current[audioKey];
  const config = feedbackConfig[gifKey] || feedbackConfig.default;
  const bearImg = document.querySelector('.bear-img');

  if (!audio || !bearImg) {
    setIsAudioPlaying(false);
    return;
  }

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
    setIsAudioPlaying(false);
  };

  const onPlay = () => {
    playTimeout = setTimeout(() => {
      bearImg.src = gif.src;
    }, config.preloadTime);
  };

  const onEnd = () => {
    endTimeout = setTimeout(() => {
      bearImg.src = feedbackConfig.default.gif;
      cleanup();
    }, config.bufferTime);
  };

  audio.addEventListener('play', onPlay);
  audio.addEventListener('ended', onEnd);
  audio.addEventListener('error', cleanup);

  // Reset audio and set playing state
  audio.currentTime = 0;
  setIsAudioPlaying(true);

  // Use a small delay to ensure previous audio is fully stopped
  setTimeout(() => {
    audio.play().catch(e => {
      // Only log if it's not an AbortError (which is expected when switching audio)
      if (e.name !== 'AbortError') {
        console.error('Audio play failed:', e);
      }
      cleanup();
    });
  }, 100);
};

// Reset function to restart the activity
const resetActivity = () => {
  Object.values(audioFiles.current).forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });

  // Clear recorded words tracking
  recordedWordsRef.current.clear();

  setSelected({});
  setCorrectCount(0);
  setWrongCount(0);
  setConsecutiveCorrect(0);
  setAttemptCount(0);
  setShowBlast(false);
  setShowConfetti(false);
  setLastInteractionTime(Date.now());
  setIsAudioPlaying(false);
  
  // ✅ Don't reset questionStartTimes - they should persist unless page refreshes
};

// ✅ FIXED Record answer function with session validation
const recordAnswer = async (word, isCorrect, attemptNumber) => {
  // Prevent duplicate recording for the same word
  // Use just the word as key since each word should only be recorded once
  if (recordedWordsRef.current.has(word)) {
    console.log(`⏭️ Skipping duplicate record for: ${word}`);
    return;
  }
  
  const sessionId = localStorage.getItem('currentActivitySessionId');
  
  if (!sessionId) {
    console.error('❌ No session ID found in QuizoneYearone! Cannot record mistake.');
    console.error('⚠️ Make sure you started from NounsPageOne in Year 1 flow.');
    return;
  }

  const questionId = `quizone_${word}`;
  // Get start time from component's state
  // The hook's recordMistake will try to get it from hook's state first,
  // but if that's undefined (due to async state), it will use this value
  const startTime = questionStartTimes[questionId];

  // Mark as recording to prevent duplicate calls
  recordedWordsRef.current.add(word);

  try {
    await recordMistake({
      page_name: 'QuizoneYearone',
      page_type: 'word_clicking',
      question_id: questionId,
      question_text: `Click the noun: ${word}`,
      correct_answer: correctAnswers.includes(word) ? word : correctAnswers.join(', '),
      user_attempt: word,
      attempt_number: attemptNumber,
      mistake_type: isCorrect ? 'correct_answer' : 'wrong_selection',
      // Provide time_started as fallback in case hook's state doesn't have it yet
      // The hook will use its own state if available, otherwise this value
      time_started: startTime,
    });

    console.log(`✅ Recorded ${isCorrect ? 'correct' : 'wrong'} for: ${word}`);
  } catch (error) {
    // Only remove from set on specific errors (like "already recorded")
    // This allows retry for other errors
    if (error.response?.data?.errors?.question_id?.includes('already recorded')) {
      console.log(`⚠️ Question ${word} already recorded, keeping in set`);
    } else {
      // Remove from set on other errors so it can be retried
      recordedWordsRef.current.delete(word);
    }
    console.error('❌ Failed to record:', error);
  }
};

  const handleClick = (word) => {
    console.log('🔍 handleClick - introAudioPlaying:', introAudioPlaying);

    if (isAudioPlaying || introAudioPlaying) return;
    if (selected[word]) return;

    setLastInteractionTime(Date.now());
    const isCorrect = correctAnswers.includes(word);

    // Show blast animation for correct answers
    if (isCorrect) {
      setShowBlast(true);
      const selectedWords = Object.entries(selected);
      const correctSelections = selectedWords.filter(([w, result]) => result === "correct").length;
      if (correctSelections + 1 === 5) {
        setShowConfetti(true);
      }
      setTimeout(() => {
        setShowBlast(false);
      }, 1000);
    }

    // Update the selected state
    setSelected((prev) => {
      if (prev[word]) return prev;

      const newSelected = { ...prev, [word]: isCorrect ? "correct" : "wrong" };
      const correctSelections = Object.values(newSelected).filter(result => result === "correct").length;
      const wrongSelections = Object.values(newSelected).filter(result => result === "wrong").length;

      let playAudio = false;
      let audioKey = null;
      let gifKey = null;

      if (!prev[word]) {
        setAttemptCount(prev => prev + 1);

        if (isCorrect) {
          const newConsecutive = consecutiveCorrect + 1;
          setConsecutiveCorrect(newConsecutive);
          recordAnswer(word, true, 1);

          if (newConsecutive == 3) {
            playAudio = true;
            audioKey = 'threeInARow';
            gifKey = 'threeInARow';
          } else if (correctSelections === 2) {
            playAudio = true;
            audioKey = 'pro';
            gifKey = 'pro';
          } else if (correctSelections === 5) {
            playAudio = true;
            audioKey = 'niceWork';
            gifKey = 'niceWork';
          } else {
            playAudio = true;
            audioKey = 'correct';
            gifKey = 'correct';
          }
        } else {
          setConsecutiveCorrect(0);
        }
      }

      if (playAudio && audioKey && gifKey) {
        playAudioAndGif(audioKey, gifKey);
      }

      return newSelected;
    });

    // Handle wrong answers
    if (!isCorrect) {
      const newSelected = { ...selected, [word]: "wrong" };
      const wrongWords = Object.entries(newSelected)
        .filter(([w, result]) => result === "wrong")
        .map(([w]) => w);

      let wrongAudioKey = null;
      let wrongGifKey = null;

      if (wrongWords.length === 1) {
        wrongAudioKey = 'wrong';
        wrongGifKey = 'wrong';
      } else if (wrongWords.length === 2) {
        wrongAudioKey = 'notQuiteTryAgain';
        wrongGifKey = 'notQuiteTryAgain';
      } else if (wrongWords.length === 3) {
        wrongAudioKey = 'almostThere';
        wrongGifKey = 'almostThere';
      } else if (wrongWords.length === 4) {
        wrongAudioKey = 'notQuiteTryAgain1';
        wrongGifKey = 'notQuiteTryAgain1';
      } else {
        wrongAudioKey = 'wrong';
        wrongGifKey = 'wrong';
      }

      if (wrongAudioKey && wrongGifKey) {
        playAudioAndGif(wrongAudioKey, wrongGifKey);
      }
      recordAnswer(word, false, 1);

      setSelected(newSelected);
    }
  };

  useEffect(() => {
    const selectedWords = Object.entries(selected);
    const correctSelections = selectedWords.filter(([word, result]) => result === "correct").length;
    const wrongSelections = selectedWords.filter(([word, result]) => result === "wrong").length;

    setCorrectCount(correctSelections);
    setWrongCount(wrongSelections);
  }, [selected]);

  const gameCompleted = Object.values(selected).filter(result => result === "correct").length >= 5;

  // ✅ FIXED handleNext function - properly calculate THIS page's scores
  const handleNext = () => {
    // Calculate THIS page's scores only
    const pageCorrect = correctCount - pageStartCorrectRef.current;
    const pageWrong = wrongCount - pageStartWrongRef.current;
    
    // Update cumulative scores
    updateScores(pageCorrect, pageWrong);
    console.log('📊 Page scores added:', { pageCorrect, pageWrong });
    
    const currentSessionId = localStorage.getItem('currentActivitySessionId');
    console.log('📤 Moving to next page with session:', currentSessionId);
    
    // Navigate to next page (adjust this URL to your actual next page)
    window.location.href = "/QuiztwoYearone";
  };  // ... return statement follows
  // Keep all your existing JSX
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
      {/* Keep all your existing styles */}
      <style>
        {`
@import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');
@media screen and (min-width: 0px) {
.quiz-task {
font-size: 34px;
max-width: 650px;
}

   

.tree-img {
width: 10vw;
height: auto;
margin-left: 5vw;
}
}

.quiz-footer {
width: 100%;
position: relative;
margin-top: 8%;
margin-bottom: 0;
z-index: 5;
}

.quiz-footer img {
width: 100%;
height: auto;
display: block;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.quiz-footer {
margin-top: 8%;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.quiz-footer {
margin-top: 8%;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.quiz-footer {
margin-top: 6%;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.quiz-footer {
margin-top: 5%;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.quiz-footer {
margin-top: 4%;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.quiz-footer {
margin-top: 3%;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.quiz-footer {
margin-top: 2%;
}
}

.quiz-content {
flex: 1;
position: relative;
display: flex;
}

.header-tex{
position: absolute;
top: 0px;
right: 20px;
align-items: center;
margin-top:5px;
margin-right:0px;
margin-left:0px;
color: rgb(34, 123, 153);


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

.header-text {
position: absolute;
top: 0px;
right: 20px;
align-items: center;
margin-top: 5px;
margin-right: 570px;
margin-left: 0px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.header-text {
margin-right: 600px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.header-text {
margin-right: 570px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.header-text {
margin-right: 400px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.header-text {
margin-right: 300px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.header-text {
margin-right: 200px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.header-text {
margin-right: 100px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.header-text {
margin-right: 50px;
}
}

.profile-section {
position: absolute;
top: 10px;
left: 10px;
display: flex;
align-items: center;
gap: 10px;
z-index: 10;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.profile-section {
top: 12px;
left: 12px;
gap: 12px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.profile-section {
top: 10px;
left: 10px;
gap: 10px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.profile-section {
top: 8px;
left: 8px;
gap: 8px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.profile-section {
top: 6px;
left: 6px;
gap: 6px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.profile-section {
top: 5px;
left: 5px;
gap: 5px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.profile-section {
top: 4px;
left: 4px;
gap: 4px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.profile-section {
top: 3px;
left: 3px;
gap: 3px;
}
}

.profile-icon {
margin-top: 0px;
height: 40px;
margin-left: 25px;
object-fit: cover;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.profile-icon {
height: 45px;
margin-left: 28px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.profile-icon {
height: 40px;
margin-left: 25px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.profile-icon {
height: 35px;
margin-left: 20px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.profile-icon {
height: 30px;
margin-left: 15px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.profile-icon {
height: 28px;
margin-left: 12px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.profile-icon {
height: 24px;
margin-left: 10px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.profile-icon {
height: 20px;
margin-left: 8px;
}
}

.username {
font-family: 'Comic Neue', sans-serif;
font-size: 16px;
font-weight: bold;
color: black;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.username {
font-size: 18px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.username {
font-size: 16px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.username {
font-size: 15px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.username {
font-size: 14px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.username {
font-size: 13px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.username {
font-size: 12px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.username {
font-size: 11px;
}
}

.header-left {
position: absolute;
top: 45px;
left: 10px;
text-align: center;
z-index: 10;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.header-left {
top: 50px;
left: 12px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.header-left {
top: 45px;
left: 10px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.header-left {
top: 40px;
left: 8px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.header-left {
top: 35px;
left: 6px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.header-left {
top: 30px;
left: 5px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.header-left {
top: 25px;
left: 4px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.header-left {
top: 20px;
left: 3px;
}
}

.header-icon {
width: 80px;
height: 70px;
display: block;
margin-left: 10px;
padding-top: 15px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.header-icon {
width: 90px;
height: 80px;
margin-left: 12px;
padding-top: 18px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.header-icon {
width: 80px;
height: 70px;
margin-left: 10px;
padding-top: 15px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.header-icon {
width: 70px;
height: 60px;
margin-left: 8px;
padding-top: 12px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.header-icon {
width: 60px;
height: 50px;
margin-left: 6px;
padding-top: 10px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.header-icon {
width: 50px;
height: 45px;
margin-left: 5px;
padding-top: 8px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.header-icon {
width: 45px;
height: 40px;
margin-left: 4px;
padding-top: 6px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.header-icon {
width: 40px;
height: 35px;
margin-left: 3px;
padding-top: 5px;
}
}

.home-link {
font-family: 'Comic Neue', sans-serif;
font-size: 20px;
color: black;
text-decoration: none;
font-weight: bold;
margin-top: 0px;
margin-left: 20px;
display: block;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.home-link {
font-size: 22px;
margin-left: 22px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.home-link {
font-size: 20px;
margin-left: 20px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.home-link {
font-size: 18px;
margin-left: 16px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.home-link {
font-size: 16px;
margin-left: 12px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.home-link {
font-size: 14px;
margin-left: 10px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.home-link {
font-size: 12px;
margin-left: 8px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.home-link {
font-size: 11px;
margin-left: 6px;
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
margin-top: 20px;
padding-top: 8px;
margin-left: 180%;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.bear-img {
width: 350px;
height: 340px;
margin-top: 18px;
padding-top: 6px;
margin-left: 123%;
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
font-size: 40px;
font-family: 'Comic Neue', sans-serif;
padding: 0 40px;
box-sizing: border-box;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.quiz-task {
margin-top: 60px;
font-size: 50px;
padding: 0 0px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.quiz-task {
margin-top: 55px;
font-size: 46px;
padding: 0 40px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.quiz-task {
margin-top: 75px;
font-size: 38px;
padding: 0 30px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.quiz-task {
margin-top: 93px;
font-size: 32px;
padding: 0 25px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.quiz-task {
margin-top: 30px;
font-size: 32px;
padding: 0 20px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.quiz-task {
margin-top: 25px;
font-size: 28px;
padding: 0 15px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.quiz-task {
margin-top: 20px;
font-size: 24px;
padding: 0 10px;
}
}

.quiz-task strong {
font-weight: bold;
}

.circle-highlight {
border: 3px solid #FFBF00;
border-radius: 40px;
padding: 3px 7px;
display: inline-block;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.circle-highlight {
border: 3px solid #FFBF00;
border-radius: 45px;
padding: 4px 8px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.circle-highlight {
border: 3px solid #FFBF00;
border-radius: 40px;
padding: 3px 7px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.circle-highlight {
border: 2.5px solid #FFBF00;
border-radius: 35px;
padding: 3px 6px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.circle-highlight {
border: 2.5px solid #FFBF00;
border-radius: 30px;
padding: 2px 5px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.circle-highlight {
border: 2px solid #FFBF00;
border-radius: 25px;
padding: 2px 5px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.circle-highlight {
border: 2px solid #FFBF00;
border-radius: 20px;
padding: 2px 4px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.circle-highlight {
border: 1.5px solid #FFBF00;
border-radius: 18px;
padding: 1px 3px;
}
}

/* Word Box Styles - Responsive */
.word-box {
width: 800px;
margin-top: 20px;
margin-right: 0;
margin-left: 20%;
background-color: white;
border-radius: 30px;
border: 2px solid grey;
font-weight: bolder;
box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
padding: 20px;
box-sizing: border-box;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-box {
width: 900px;
margin-left: 22%;
padding: 25px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-box {
width: 600px;
margin-left: 20%;
padding: 20px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-box {
width: 500px;
margin-left: 15%;
padding: 18px;
border-radius: 25px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-box {
width: 90%;
max-width: 600px;
margin-left: auto;
margin-right: auto;
padding: 15px;
border-radius: 20px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-box {
width: 95%;
margin-left: auto;
margin-right: auto;
padding: 12px;
border-radius: 18px;
margin-top: 15px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-box {
width: 98%;
margin-left: auto;
margin-right: auto;
padding: 10px;
border-radius: 15px;
margin-top: 10px;
border-width: 1.5px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-box {
width: 100%;
margin-left: 0;
margin-right: 0;
padding: 8px;
border-radius: 12px;
margin-top: 8px;
}
}

.word-options {
display: flex;
flex-direction: column;
align-items: center;
gap: 40px;
font-weight: bolder;
font-family: 'Comic Neue', sans-serif;
width: 100%;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-options {
gap: 45px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-options {
gap: 40px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-options {
gap: 35px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-options {
gap: 25px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-options {
gap: 20px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-options {
gap: 15px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-options {
gap: 12px;
}
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-options {
gap: 45px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-options {
gap: 40px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-options {
gap: 35px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-options {
gap: 25px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-options {
gap: 20px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-options {
gap: 15px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-options {
gap: 12px;
}
}

.word-row {
display: flex;
gap: 110px;
flex-wrap: wrap;
justify-content: center;
width: 100%;
align-items: center;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-row {
gap: 120px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-row {
gap: 110px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-row {
gap: 80px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-row {
gap: 50px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-row {
gap: 30px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-row {
gap: 20px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-row {
gap: 15px;
}
}

.word-button {
border-radius: 20px;
border: 3px solid #333;
background-color: white;
border-color: rgb(192, 202, 209);
cursor: pointer;
font-size: 40px;
font-weight: bolder;
font-family: 'Comic Neue', sans-serif;
transition: background-color 0.3s ease, color 0.3s ease, transform 0.2s ease;
padding: 10px 15px;
white-space: nowrap;
min-width: fit-content;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-button {
font-size: 42px;
padding: 10px 18px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-button {
font-size: 40px;
padding: 10px 15px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-button {
font-size: 32px;
padding: 8px 12px;
border-radius: 18px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-button {
font-size: 28px;
padding: 7px 10px;
border-radius: 16px;
border-width: 2.5px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-button {
font-size: 24px;
padding: 6px 10px;
border-radius: 14px;
border-width: 2.5px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-button {
font-size: 20px;
padding: 5px 8px;
border-radius: 12px;
border-width: 2px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-button {
font-size: 18px;
padding: 4px 6px;
border-radius: 10px;
border-width: 1.5px;
}
}

.word-button:hover {
transform: scale(1.05);
}

@media (max-width: 575px) {
.word-button:hover {
transform: scale(1.02);
}
}

.blast-animation {
position: absolute;
width: 100px;
height: 100px;
background: rgba(255, 255, 255, 0.9);
border-radius: 50%;
box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
display: flex;
align-items: center;
justify-content: center;
font-size: 40px;
font-weight: bold;
color: #4CAF50;
z-index: 1000;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.blast-animation {
width: 110px;
height: 110px;
font-size: 42px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.blast-animation {
width: 100px;
height: 100px;
font-size: 40px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.blast-animation {
width: 80px;
height: 80px;
font-size: 32px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.blast-animation {
width: 70px;
height: 70px;
font-size: 28px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.blast-animation {
width: 60px;
height: 60px;
font-size: 24px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.blast-animation {
width: 50px;
height: 50px;
font-size: 20px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.blast-animation {
width: 40px;
height: 40px;
font-size: 18px;
}
}

.blast-left {
animation: blast-left 0.5s ease-in-out;
}

.blast-right {
animation: blast-right 0.5s ease-in-out;
}

@keyframes blast-left {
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

@keyframes blast-right {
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

.word-button.correct {
color: green;
font-size: 40px;
font-weight: bolder;
font-family: 'Comic Neue', sans-serif;
border-color: #4caf50;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-button.correct {
font-size: 42px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-button.correct {
font-size: 40px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-button.correct {
font-size: 32px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-button.correct {
font-size: 28px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-button.correct {
font-size: 24px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-button.correct {
font-size: 20px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-button.correct {
font-size: 18px;
}
}

.word-button.wrong {
color: red;
font-size: 40px;
font-weight: bolder;
font-family: 'Comic Neue', sans-serif;
border-color: rgba(240, 44, 14, 0.85);
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.word-button.wrong {
font-size: 42px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.word-button.wrong {
font-size: 40px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.word-button.wrong {
font-size: 32px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.word-button.wrong {
font-size: 28px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.word-button.wrong {
font-size: 24px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.word-button.wrong {
font-size: 20px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.word-button.wrong {
font-size: 18px;
}
}

.quiz-header {
position: relative;
width: 100%;
height: 25vh;
display: flex;
align-items: center;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.quiz-header {
height: 25vh;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.quiz-header {
height: 25vh;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.quiz-header {
height: 22vh;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.quiz-header {
height: 20vh;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.quiz-header {
height: 18vh;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.quiz-header {
height: 15vh;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.quiz-header {
height: 12vh;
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

.header-bg {
padding-top: 0px;
width: 100%;

object-fit: cover;
display: block;
}

.group-icon {
position: absolute;
top: 60px;
right: 40px;
width: 40vh;
height: auto;
z-index: 5;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.group-icon {
top: 65px;
right: 45px;
width: 42vh;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.group-icon {
top: 60px;
right: 40px;
width: 40vh;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.group-icon {
top: 50px;
right: 30px;
width: 35vh;
}
}
/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.group-icon {
top: 45px;
right: 25px;
width: 30vh;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.group-icon {
top: 40px;
right: 20px;
width: 25vh;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.group-icon {
top: 35px;
right: 15px;
width: 20vh;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.group-icon {
top: 30px;
right: 10px;
width: 18vh;
}
}



.header-actions1 {
position: absolute;
top: 0;
left: 700px;
right: 0;
height: 90%;
display: flex;
gap: 0.5rem;
padding: 1rem;
z-index: 2;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.header-actions1 {
left: 750px;
padding: 1.2rem;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.header-actions1 {
left: 700px;
padding: 1rem;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.header-actions1 {
left: 500px;
padding: 0.8rem;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.header-actions1 {
left: 400px;
padding: 0.6rem;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.header-actions1 {
left: auto;
right: 10px;
padding: 0.5rem;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.header-actions1 {
left: auto;
right: 8px;
padding: 0.4rem;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.header-actions1 {
left: auto;
right: 5px;
padding: 0.3rem;
}
}

.user-info {
display: flex;

gap: 0.5rem;
}

.user-avatar {
width: 32px;
height: 32px;
border-radius: 9999px;
object-fit: cover;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.user-avatar {
width: 36px;
height: 36px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.user-avatar {
width: 32px;
height: 32px;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.user-avatar {
width: 30px;
height: 30px;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.user-avatar {
width: 28px;
height: 28px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.user-avatar {
width: 26px;
height: 26px;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.user-avatar {
width: 24px;
height: 24px;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.user-avatar {
width: 22px;
height: 22px;
}
}

.user-name {
font-size: 0.95rem;
font-weight: 900;
color: #2d3748;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.user-name {
font-size: 1rem;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.user-name {
font-size: 0.95rem;
}
}

/* Tablet Large (992px - 1199px) */
@media (max-width: 1199px) and (min-width: 992px) {
.user-name {
font-size: 0.9rem;
}
}

/* Tablet (768px - 991px) */
@media (max-width: 991px) and (min-width: 768px) {
.user-name {
font-size: 0.85rem;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.user-name {
font-size: 0.8rem;
}
}

/* Mobile Small (below 576px) */
@media (max-width: 575px) {
.user-name {
font-size: 0.75rem;
}
}

/* Extra Small Mobile (below 400px) */
@media (max-width: 399px) {
.user-name {
font-size: 0.7rem;
}
}

.icon-button {
background: transparent;
border: none;
cursor: pointer;
color: black;
}

.icon-button.small {
padding: 0 4px;
}


.header-text {

margin-bottom: 0px;
color: rgb(34, 123, 153);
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
    margin-top: 16%;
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
    margin-top: 17%;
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
.next-button:hover {
background-color: #0AAAE1;
}
.rahultry{width:100%;
padding:0px;
margin-top:-30px;
}

/* Camera Widget Styles - Responsive */
.camera-widget {
position: absolute;
top: 108%;
left: 100px;
z-index: 100;
width: 296px;
height: 182px;
}

/* Large Desktop (1400px and above) */
@media (min-width: 1400px) {
.camera-widget {
top: 245px;
left: 120px;
width: 320px;
height: 197px;
}
}

/* Desktop (1200px - 1399px) */
@media (max-width: 1399px) and (min-width: 1200px) {
.camera-widget {
top: 190px;
left: 100px;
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
top: 140px;
left: 30px;
width: 220px;
height: 135px;
}
}

/* Specific resolution: 1024x600 - Camera aligned at top of bear image */
@media screen and (min-width: 1024px) and (max-width: 1024px) and (min-height: 600px) and (max-height: 600px) {
.camera-widget {
top: 100%;
left: 50px;
width: 250px;
height: 154px;
}
}

/* Mobile Large (576px - 767px) */
@media (max-width: 767px) and (min-width: 576px) {
.camera-widget {
top: 140px;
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
                  left: `${Math.random() * window.innerWidth}px`,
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
            src="/nounpro/ACTIVITY 2.svg"
            alt="Header Background"
            className="img-fluid w-100"
            style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
          />
        </div>

        {/* Quiz Content */}
        <div className="container">
          <div className="row">
            <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
            <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>

            <div className="col-lg-8 col-md-8 col-sm-7 col-xs-7">
              <div className="quiz-task">
                <p>
                  <span className="circle-highlight" style={{ marginLeft: '10%' }}> Click</span> the{" "}
                  <strong>nouns</strong> below
                </p>

                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <div className="word-box-wrapper">
                    <div className="word-box">
                      <div className="word-options">
                        {allOptions.map((row, rowIndex) => (
                          <div className="word-row" key={rowIndex}>
                            {row.map((word) => (
                              <div key={word}>
                                <button
                                  key={word}
                                  className={`word-button ${selected[word] || ""}`}
                                  onClick={() => handleClick(word)}
                                  disabled={isAudioPlaying || introAudioPlaying || selected[word] || gameCompleted}
                                  ref={selected[word] === "correct" ? blastRef : null}                                >
                                  {word}
                                </button>

                                {showBlast && selected[word] === "correct" && (
                                  <>
                                    <div
                                      className="blast-animation blast-left"
                                      style={{
                                        top: blastRef.current?.offsetTop,
                                        left: blastRef.current?.offsetLeft - 100,
                                        transform: 'translate(-50%, -50%)'
                                      }}
                                    >
                                      ✨
                                    </div>
                                    <div
                                      className="blast-animation blast-right"
                                      style={{
                                        top: blastRef.current?.offsetTop,
                                        left: blastRef.current?.offsetLeft + 100,
                                        transform: 'translate(-50%, -50%)'
                                      }}
                                    >
                                      ✨
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="d-flex justify-content-center align-items-center gap-4 mt-2 button-wrapper" style={{ width: '140%' }}>
                      <button
                        className="btn btn-outline-danger"
                        style={{
                          fontFamily: "'Sen', sans-serif",
                          fontWeight: 800,
                          color: 'black',
                          fontSize: '15px',
                          padding: '16px 25px',
                          borderRadius: '6px',
                          marginTop: '20px',
                          transition: 'background-color 0.3s ease',
                          cursor: (!gameCompleted || isAudioPlaying) ? 'not-allowed' : 'pointer'
                        }}
                        onClick={resetActivity}
                        disabled={!gameCompleted || isAudioPlaying || introAudioPlaying}
                      >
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
                          marginTop: '20px',
                          transition: 'background-color 0.3s ease',
                          cursor: (!gameCompleted || isAudioPlaying) ? 'not-allowed' : 'pointer',
                          backgroundColor: gameCompleted ? '#0AAAE1' : '#0d6efd',
                        }}
                        onClick={() => {
                          updateScores(correctCount, wrongCount);
                          window.location.href = "/QuiztwoYearone";
                        }}
                        disabled={!gameCompleted || isAudioPlaying || introAudioPlaying}
                      >
                        NEXT QUESTION
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-2 col-md-2 col-sm-2 col-xs-2"></div>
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

export default QuizPageOne;
