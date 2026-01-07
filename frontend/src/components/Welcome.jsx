import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import './Welcome.css';
import '../fonts.css';

const positiveAudios = ['/public/pos1.mp3', '/public/pos2.mp3'];
const negativeAudios = ['/public/neg1.mp3', '/public/neg6.mp3'];

const Welcome = () => {
  const [username, setUsername] = useState('');
  const [showButton, setShowButton] = useState(false);
  const [buttonOpacity, setButtonOpacity] = useState(0);

  const [greetingAudio, setGreetingAudio] = useState(null);
  const [hasResponded, setHasResponded] = useState(false);
  const [showTimeout, setShowTimeout] = useState(null);
  const [isPlayingGreeting1, setIsPlayingGreeting1] = useState(false);
  const [currentGif, setCurrentGif] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);

  const audioRefs = useRef({ tts: null, greeting: null });

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    let isMounted = true;

    if (storedUsername) {
      setUsername(storedUsername);

      const setupAndPlay = async () => {
        let greetingUrl = localStorage.getItem(`greeting_${storedUsername}`);
        if (!greetingUrl) {
          await generateGreeting(storedUsername);
          greetingUrl = localStorage.getItem(`greeting_${storedUsername}`);
        }
        if (isMounted) {
          playGreeting(1, storedUsername);
        }
      };
      setupAndPlay();

      const timeout = setTimeout(() => {
        if (!hasResponded) {
          setShowButton(true);
          setTimeout(() => setButtonOpacity(1), 100);
        }
      }, 11000);
      setShowTimeout(timeout);
    }

    return () => {
      isMounted = false;
      if (audioRefs.current.tts) {
        audioRefs.current.tts.pause();
        audioRefs.current.tts.currentTime = 0;
      }
      if (audioRefs.current.greeting) {
        audioRefs.current.greeting.pause();
        audioRefs.current.greeting.currentTime = 0;
      }
      if (showTimeout) {
        clearTimeout(showTimeout);
      }
    };
  }, []);

  const handleMoodResponse = (isPositive) => {
    setHasResponded(true);
    setSelectedMood(isPositive ? 'positive' : 'negative');

    if (showTimeout) {
      clearTimeout(showTimeout);
    }

    const audio = new Audio();
    const audioFile = isPositive
      ? positiveAudios[Math.floor(Math.random() * positiveAudios.length)]
      : negativeAudios[Math.floor(Math.random() * negativeAudios.length)];

    const gifName = audioFile.split('/').pop().split('.')[0];
    setCurrentGif(`/public/${gifName}.gif`);
    setIsPlayingAudio(true);

    audio.src = audioFile;
    audio.onended = () => {
      setIsPlayingAudio(false);
      setCurrentGif(null);
      setShowButton(true);
      setTimeout(() => setButtonOpacity(1), 100);
    };
    audio.play();
  };

  const generateGreeting = async (name, retryCount = 0) => {
    try {
      const cachedGreeting = localStorage.getItem(`greeting_${name}`);
      if (cachedGreeting) {
        setGreetingAudio(cachedGreeting);
        return;
      }
      const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/pqHfZKP75CvOlQylNhV4', {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': 'sk_c94cbe12b86e58f62e95ba8fd2a63c57cf2aba1b67cdd0a4'
        },
        body: JSON.stringify({
          text: `Hello ${name}`,
          model_id: 'eleven_turbo_v2',
          voice_settings: { stability: 0.4, similarity_boost: 0.5 }
        })
      });

      if (response.status === 429 && retryCount < 3) {
        await new Promise(resolve => setTimeout(resolve, 2000 * (retryCount + 1)));
        return generateGreeting(name, retryCount + 1);
      }
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate audio: ${errorText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const audioBlob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);
      localStorage.setItem(`greeting_${name}`, audioUrl);
      setGreetingAudio(audioUrl);
    } catch (error) {
      console.error('Error generating greeting:', error);
    }
  };

  const playGreeting = async (step, name) => {
    if (step === 1) {
      let greetingUrl = localStorage.getItem(`greeting_${name}`);
      if (!greetingUrl) {
        await generateGreeting(name);
        greetingUrl = localStorage.getItem(`greeting_${name}`);
      }
      if (greetingUrl) {
        const greetingAudioObj = new Audio(greetingUrl);
        audioRefs.current.tts = greetingAudioObj;
        setIsPlayingGreeting1(true);

        greetingAudioObj.onended = () => {
          const mainAudio = new Audio('/public/greeting1.mp3');
          audioRefs.current.greeting = mainAudio;
          mainAudio.onended = () => setIsPlayingGreeting1(false);
          mainAudio.play();
        };
        greetingAudioObj.play();
      } else {
        const mainAudio = new Audio('/public/greeting1.mp3');
        audioRefs.current.greeting = mainAudio;
        setIsPlayingGreeting1(true);
        mainAudio.onended = () => setIsPlayingGreeting1(false);
        mainAudio.play();
      }
    }
  };

  return (
    <div className="welcome-container">
      <Header />
      <div className="background-container">
        <img src="/public/Mask group.jpg" alt="Background" className="background-image" />
        <div className="bear-container">
          {isPlayingGreeting1 ? (
            <img src="/public/greeting1.gif" alt="Greeting 1" className="bear-image" />
          ) : currentGif ? (
            <img src={currentGif} alt="Mood Response" className="bear-image" />
          ) : (
            <img src="/public/bear.png" alt="Bear" className="bear-image" />
          )}
        </div>
        <div className="rectangle-container">
          <img src="/public/Rectangle 1000.png" alt="Rectangle" className="rectangle-image" />
          <div className="greeting-text">
            <div className="greeting-step-1">
              <h1>Hello {username}</h1>
              <p>How's your day feeling so far?</p>
            </div>
            <div className="mood-buttons">
              <div className="mood-button-container">
                <img src="/public/Group 283 (1).png" alt="Happy" className={`mood-background ${selectedMood === 'negative' ? 'disabled' : ''}`} />
                <button
                  className={`mood-button ${selectedMood && selectedMood !== 'positive' ? 'disabled' : ''}`}
                  onClick={() => handleMoodResponse(true)}
                  disabled={isPlayingGreeting1 || selectedMood !== null}
                >
                  <img src="/public/thumbs_up 1.png" alt="Thumbs up" className="thumb-icon" />
                </button>
              </div>
              <div className="mood-button-container">
                <img src="/public/Group 282 (1).png" alt="Sad" className={`mood-background ${selectedMood === 'positive' ? 'disabled' : ''}`} />
                <button
                  className={`mood-button ${selectedMood && selectedMood !== 'negative' ? 'disabled' : ''}`}
                  onClick={() => handleMoodResponse(false)}
                  disabled={isPlayingGreeting1 || selectedMood !== null}
                >
                  <img src="/public/thumbs_down 1.png" alt="Thumbs down" className="thumb-icon" />
                </button>
              </div>
            </div>
          </div>

          {showButton && (
            <div className="greeting-text1" style={{ opacity: buttonOpacity }}>
              <div className="start-learning">
                <button disabled={isPlayingGreeting1 || isPlayingAudio}>
                  <Link to="/dash">Start Learning!</Link>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Welcome;
