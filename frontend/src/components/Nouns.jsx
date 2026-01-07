import React from 'react';
import Sidebar from './Sidebar'; 
import Header from "./Header";
import './DashboardPage.css'; 
import { useState,useEffect,useRef,useCallback } from "react";
import { FaSearch, FaRegBell } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { Link, useNavigate } from 'react-router-dom';
const BANNER_BG_IMG = '/Frame (2).png';       
const WELCOME_BEAR_IMG = '/beargif.gif';        
const CONGRATS_BADGE_IMG = '/congrats.png';   
const NOUNS_BG_IMG = '/nouns (2).png';    
const STATEMENTS_BG_IMG = '/statement.png'; 
const SPELLINGS_BG_IMG = '/spelling.png';   
const COMPREHENSION_BG_IMG = '/comp.png';   
const FOOTER_IMG = '/Group 21.png';      
const USER_AVATAR_IMG = '/avatar1.png';      
const QUIZ_HEADER_IMG_PATH = '/nounf.svg';
const SearchIcon = FaSearch;
const BellIcon = FaRegBell;
const ArrowDownIcon = IoIosArrowDown;
const OptionsIcon = () => <span>[...]</span>; 


const Nouns = () => {
 useEffect(() => {
    // Inject Bootstrap CSS
    const bootstrapCSS = document.createElement('link');
    bootstrapCSS.rel = 'stylesheet';
    bootstrapCSS.href = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
    bootstrapCSS.integrity = 'sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH';
    bootstrapCSS.crossOrigin = 'anonymous';
    document.head.appendChild(bootstrapCSS);

    // Inject Bootstrap JS (optional)
    const bootstrapJS = document.createElement('script');
    bootstrapJS.src = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js';
    bootstrapJS.integrity = 'sha384-w76A2z02tPqdjfu2O2F3cHu91W+Xp+5x1L1YFBs2rjZV0h+XjCk5x0f5rJGpXh0E';
    bootstrapJS.crossOrigin = 'anonymous';
    document.body.appendChild(bootstrapJS);

    // Load username
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }

    // Cleanup on unmount
    return () => {
      document.head.removeChild(bootstrapCSS);
      document.body.removeChild(bootstrapJS);
    };
  }, []);


     const navigate = useNavigate();
     const [username, setUsername] = useState('');
     const [showOverlay, setShowOverlay] = useState(true);
     const [isPlaying, setIsPlaying] = useState(false);
     const [progress, setProgress] = useState(0);
     const [greetingAudio, setGreetingAudio] = useState(null);
     const videoRef = useRef(null);
     const audioRef = useRef(null);
     const [hasPlayedGreeting, setHasPlayedGreeting] = useState(false);

     const handleSpacePress = useCallback((event) => {
        if (event.code === 'Space' && !event.repeat && 
            !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)) {
          event.preventDefault(); // Prevent page scroll
          if (videoRef.current) {
            if (isPlaying) {
              videoRef.current.pause();
              if (audioRef.current) {
                audioRef.current.pause();
              }
            } else {
              videoRef.current.play();
              setShowOverlay(false);
              
              // Play greeting audio after 0.15 seconds if video is at start
              if (videoRef.current.currentTime < 0.1 && greetingAudio) {
                const audio = new Audio(greetingAudio);
                audioRef.current = audio;
                setTimeout(() => {
                  audio.play().catch(error => {
                    console.error('Error playing audio:', error);
                  });
                }, 150);
              }
            }
            setIsPlaying(!isPlaying);
          }
        }
      }, [isPlaying, greetingAudio]);
          useEffect(() => {
            const storedUsername = localStorage.getItem('username');
            if (storedUsername) {
              setUsername(storedUsername);
            }
          }, []);
          useEffect(() => {
            const storedUsername = localStorage.getItem('username');
            if (storedUsername) {
              setUsername(storedUsername);
              generateGreeting(storedUsername);
            }
        
            // Add keyboard event listener for spacebar
            window.addEventListener('keydown', handleSpacePress);
        
            // Cleanup listener on component unmount
            return () => {
              window.removeEventListener('keydown', handleSpacePress);
            };
          }, [handleSpacePress]);
        
          const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        
          const generateGreeting = async (name, retryCount = 0) => {
            console.log('Generating greeting for:', name);
            try {
              const cachedGreeting = localStorage.getItem(`greeting_${name}`);
              if (cachedGreeting) {
                console.log('Using cached greeting');
                setGreetingAudio(cachedGreeting);
                return;
              }
          
              console.log('Generating new greeting, attempt:', retryCount + 1);
              const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/pqHfZKP75CvOlQylNhV4', {
                method: 'POST',
                headers: {
                  'Accept': 'audio/mpeg',
                  'Content-Type': 'application/json',
                  'xi-api-key': 'sk_c94cbe12b86e58f62e95ba8fd2a63c57cf2aba1b67cdd0a4'
                },
                body: JSON.stringify({
                  text: `Hello!! ${name}!!`,
                  model_id: 'eleven_turbo_v2',
                  voice_settings: {
                    stability: 0.4,
                    similarity_boost: 0.5
                  }
                })
              });
          
              if (response.status === 429 && retryCount < 3) {
                console.log('Too many requests, retrying...');
                await sleep(2000 * (retryCount + 1));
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
              setGreetingAudio(audioUrl);  // Just setting the URL — audio will be created on interaction
            } catch (error) {
              console.error('Error generating greeting:', error);
              if (error.message.includes('too_many_concurrent_requests') && retryCount < 3) {
                await sleep(2000 * (retryCount + 1));
                return generateGreeting(name, retryCount + 1);
              }
            }
          };
          
          const handlePlayClick = () => {
            if (videoRef.current) {
              if (isPlaying) {
                videoRef.current.pause();
                if (audioRef.current) {
                  audioRef.current.pause();
                }
              } else {
                videoRef.current.play();
                setShowOverlay(false);
          
                // Only play greeting audio the first time
                if (!hasPlayedGreeting && greetingAudio) {
                  if (audioRef.current) {
                    audioRef.current.pause();
                    audioRef.current.currentTime = 0;
                  }
          
                  const audio = new Audio(greetingAudio);
                  audioRef.current = audio;
          
                  audio.onerror = (e) => {
                    console.error('Audio playback error:', e);
                  };
          
                  setTimeout(() => {
                    audio.play().catch(error => {
                      console.error('Error playing audio:', error);
                    });
                  }, 150);
          
                  setHasPlayedGreeting(true);
                }
              }
              setIsPlaying(!isPlaying);
            }
          };
          
          const handleVideoEnd = () => {
            setIsPlaying(false);
            setShowOverlay(true);
            if (videoRef.current) {
              videoRef.current.currentTime = 0;
            }
            if (audioRef.current) {
              audioRef.current.pause();
              audioRef.current.currentTime = 0;
            }
          };
        
          const handleTimeUpdate = () => {
            if (videoRef.current) {
              const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
              setProgress(progress);
            }
          };
        
          const handleProgressClick = (e) => {
            if (videoRef.current) {
              const progressBar = e.currentTarget;
              const clickPosition = (e.clientX - progressBar.getBoundingClientRect().left) / progressBar.offsetWidth;
              videoRef.current.currentTime = clickPosition * videoRef.current.duration;
            }
          };
        
          const handleForward = () => {
            if (videoRef.current) {
              videoRef.current.currentTime += 10;
            }
          };
        
          const handleRewind = () => {
            if (videoRef.current) {
              videoRef.current.currentTime -= 10;
            }
          };
        
          const toggleFullScreen = () => {
            if (videoRef.current) {
              if (document.fullscreenElement) {
                document.exitFullscreen();
              } else {
                videoRef.current.requestFullscreen();
              }
            }
          };
            
          
         
        
          const handleLogout = () => {
            localStorage.removeItem('authToken'); 
            navigate('/logout'); // Assuming <Route path="/logout" element={<Logout />} />
          };
          const buttonStyle = {
            background: 'linear-gradient(to right,rgb(37, 188, 202),rgb(135, 239, 241))', // red to pink
            color: '#fff',
            padding: '10px 24px',
            fontWeight: '600',
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            transition: 'all 0.3s ease',
          };
        
          const handleMouseOver = (e) => {
            e.target.style.background = 'linear-gradient(to right,rgb(37, 188, 202),rgb(135, 239, 241))';
          };
        
          const handleMouseOut = (e) => {
            e.target.style.background = 'linear-gradient(to right,rgb(46, 148, 167),rgb(114, 215, 224))';
          };
    return (
        
        <div className="dashboard-page font-sassoon">
          
           

            

                <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');

          .quiz-footer {
            margin-top: 0px;
            padding-top:0px;
          }
          .dashboard-header1 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem; 
    flex-shrink: 0;
    background-color: #ffffff;
    padding: 1rem 1rem;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.05);
    border-radius: 0;
    margin-top: -1.5rem;
    margin-left: -8rem;
    margin-right: -4rem;
    margin-bottom: 0px;
    height:10vh;
    
    position: relative; /* Needed if z-index is used */
    z-index: 5;
}

          .quiz-footer img {
            width: 100%;
            height: auto;
            display: block;
             margin-top: 0px;
            padding-top:0px;
          }

          .quiz-content {
            flex: 1;
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px;
            min-height: calc(100vh - 200px);
          }
            .header-tex{
             color: rgb(34, 123, 153);
             margin-right:0px;
             margin-left:1300px;
             margin-top:0px;
             padding-top:0px;
            }
          .header-actions1 {
  position: absolute;
  top: 0;
  right: 0;
  height: 90%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  z-index: 2;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .user-avatar {
    width: 32px;
    height: 32px;
    border-radius: 9999px;
    object-fit: cover;
  }
  
  .user-name {
    font-weight: 550;
    font-size:13px;
    color: black;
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
            text-align: center;
            margin-bottom: 30px;
            color: rgb(34, 123, 153);
          }
          .image-row {
            position: absolute;
            top: 0;
            left: 0;
          }

          .tree-img {
            width: 150px;
            height: 240px;
            position: absolute;
            top: 0;
            left: 0;
            z-index: 4;
            margin-left: 90px;
            padding-top: 245px;
          }
          .main-container {
            background-color: white;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            font-family: 'Comic Neue', sans-serif;
          }
          }

          .video-wrapper {
            position: relative;
            width: 50%;
            height: auto;
            overflow: hidden;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            padding-bottom:190px;
           
          }

          .video-wrapper {
            position: relative;
            width: 60%;
            overflow: hidden;
            border-radius: 20px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
           
            margin-top: 0px;
            margin-bottom:0px;
            padding-bottom:0px;
            
          }

          .video-wrapper video {
            width: 100%;
            height: 90%;
            object-fit: cover;
            
            z-index: 1;
          }

          .overlay-img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: 2;
          }

          .play-button {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 3;
            cursor: pointer;
            width: 64px;
            height: 64px;
            transition: transform 0.2s ease;
          }

          .play-button:hover {
            transform: translate(-50%, -50%) scale(1.1);
          }

          .video-controls {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 10px;
            background-color: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 3;
          }

          .control-button {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 5px;
            font-size: 18px;
          }

          .control-button:hover {
            opacity: 0.8;
          }

          .progress-bar {
            flex: 1;
            height: 4px;
            background-color: rgba(255, 255, 255, 0.3);
            cursor: pointer;
            position: relative;
          }

          .progress-filled {
            height: 100%;
            background-color: white;
            transition: width 0.1s linear;
          }

          

          .header-text {
            top: 0px;
            left: 10px;
            display: flex;
            align-items: center;
            gap: 0px;
            z-index: 10;
          }
           

          .username {
            font-family: 'Comic Neue', sans-serif;
            font-size: 16px;
            font-weight: bold;
            color: black;
          }

          .header-left {
            position: absolute;
            top: 45px;
            left: 10px;
            text-align: center;
            z-index: 10;
          }

          .header-icon {
            width: 80px;
            height: 70px;
            display: block;
            margin-left: 20px;
            padding-top:3px;
          }

           .home-link {
            font-family: 'Comic Neue', sans-serif;
            font-size: 20px;
            color: black;
            text-decoration: none;
            font-weight: bold;
            margin-top: 0px;
            margin-left:20px;
            display: block;
          }

          .bear-img {
            width: 390px;
            height: 375px;
            position: absolute;
            top: 0;
            left: 193px;
            z-index: 3;
            padding-top: 115px;
          }

          .quiz-task {
            margin-left: auto;
            margin-top: 55px;
            margin-right: 250px;
            text-align: left;
            max-width: 400px;
            font-size: 30px;
            font-family: 'Comic Neue', sans-serif;
          }

          .quiz-task strong {
            font-weight: bold;
          }

          .circle-highlight {
            border: 3px solid #FFBF00;
            border-radius: 30px;
            padding: 2px 6px;
            display: inline-block;
          }

          .word-box {
            margin-top: 30px;
            padding: 20px;
            background-color:white;
            border-radius: 25px;
            border: 2px solid grey;
            font-weight: bolder;
            box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
          }

          .word-options {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 30px;
            font-weight: bolder;
           font-family: 'Comic Neue', sans-serif;
          }

          .word-row {
            display: flex;
            gap: 30px;
            flex-wrap: wrap;
            justify-content: center;
          }

          .word-button {
            border-radius: 20px;
            border: 2px solid #333;
            background-color: white;
            border-color: rgb(192, 202, 209);
            cursor: pointer;
            font-size: 20px;
            font-weight: bolder;
            font-family: 'Comic Neue', sans-serif;
            transition: background-color 0.3s ease, color 0.3s ease;
          }

          .word-button.correct {
            color: black;
            font-size: 20px;
            font-weight: bolder;
            font-family: 'Comic Neue', sans-serif;
            border-color: #4caf50;
          }

          .word-button.wrong {
            color: black;
            font-size: 20px;
            font-weight: bolder;
            font-family: 'Comic Neue', sans-serif;
            border-color:rgba(240, 44, 14, 0.85);
          }

          .quiz-header {
           
            width: 100%;
            height: 10vh;
            overflow: hidden;
            display: flex;
            align-items: center;
            margin-top:0px;
            padding-top:0px;
          }

           .header-wrapper {
  position: relative;
  width: 100%;
}

.header-bg {
  margin-top: 10px;
  padding-top: 99px;
  width: 100%;
  height: 25vh;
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
          .next-button{
          
          font-family: 'Sen', sans-serif;
            font-weight: 800;
            color: white;
            font-size: 25px;
            background-color: #0AAAE1;
            border: rgb(12, 71, 91);
            padding: 20px 30px;
            margin-top: 30px;
            margin-left: 20px;
            cursor: pointer;
            border-radius: 6px;
             
            transition: background-color 0.3s ease;
          
          margin-bottom:0px;
          
          
          } 
          
          .previous-button {
    font-family: 'Sen', sans-serif;
    font-weight: 800;
    color: black;
    font-size: 25px;
    background-color: rgb(231, 232, 232);
    border: 2px solid rgb(51, 176, 218);
    padding: 20px 30px;
    margin-top: 0px;
    margin-right: 5px;
    margin-bottom: 0px;
    cursor: pointer;
    margin-left: 200px;
    border-radius: 6px;
    transition: background-color 0.3s ease;
}

          .next-button:hover {
            background-color: #0AAAE1;
          }
            .head{
          padding-top:0px;
            margin-top:0px;
            
            }
          .previous-button:hover {
            background-color:rgb(251, 252, 253);
          }
            .button-wrapper{
            margin-top:0px;
            margin-bottom:0px;
            padding-bottom:0px;
            }

            
.dashboard-footer1 {
    width: calc(100% + 6rem); 
    margin: 3rem -1rem -1.5rem -3rem; 
    position: relative;
    z-index: 1;
    margin-top: 0px;
    padding-top:0px;
    line-height: 0;
}










.noun-module {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f9f9f9;
  padding: 0px;
  font-family: 'Inter', sans-serif;
  border-radius: 10px;
  margin: 0px auto;
}

.noun-info h2 {
margin-left:0px;
  font-weight: 700;
  margin: -20;
  margin-left:15px;
  color: #2d2d2d;
}

.rating {
  margin-top: 8px;
  display: flex;
  gap: 10px;
  font-size: 14px;
  color: #a0a0a0;
  align-items: center;
}

.rating-score {
  color: #2d2d2d;
  font-weight: 500;
}

.star {
  color: gold;
}

.noun-actions {
  display: flex;
  gap: 35px;
}

.play-again {
  background: transparent;
  border: 1px solid #0077cc;
  padding: 10px 20px;
  font-weight: bold;
  color: #000;
  border-radius: 8px;
  cursor: pointer;
}

.work-book {
  background: linear-gradient(to right, #4facfe, #00f2fe);
  border: none;
  padding: 10px 20px;
  font-weight: bold;
  color: white;
  border-radius: 8px;
  cursor: pointer;
}




.dashboard-footer1 img { display: block; width: 100%; height: auto; }
        `}








        
      </style>


      
      <main className="dashboard-main-content">
            <Header />
            <div className="position-relative w-100 mb-1" style={{ height: 'auto', overflow: 'hidden' }}>
              <img
              src="/nounf.svg"
              alt="Header Background"
              className="img-fluid w-100"
              style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
              />
              </div>
            
     
     
  
      <main className="quiz-content">
        <div className="video-wrapper">
          <video
            ref={videoRef}
            src="home/blizznew.mp4"
            className="video-element"
            onEnded={handleVideoEnd}
            onTimeUpdate={handleTimeUpdate}
            controls={false}
          />
          {showOverlay && (
            <>
              <img
                src="home/playimg.jpg"
                alt="Overlay"
                className="overlay-img"
              />
 <button
                onClick={handlePlayClick}
                className="play-button-wrapper"
              >
                <img
                  src="home/play.png"
                  alt="Play"
                  className="play-button"
                />
              </button>
            </>
          )}
          <div className="video-controls">
            <button className="control-button" onClick={handlePlayClick}>
              {isPlaying ? '⏸' : '▶️'}
            </button>
            <button className="control-button" onClick={handleRewind}>⏪</button>
            <button className="control-button" onClick={handleForward}>⏩</button>
            <div className="progress-bar" onClick={handleProgressClick}>
              <div
                className="progress-filled"
                style={{ width:`${progress}%`}}
              />
            </div>
            <button className="control-button" onClick={toggleFullScreen}>⛶</button>
          </div>
        </div>

        
        


    <div className="noun-module">
      <div className="noun-info">
        <h2>Nouns</h2>
        <div className="rating">
          <span className="rating-score">5.0</span>
          <span className="star">⭐</span>
          <span className="reviews">Review (1k)</span>
          <span className="students">10k Students</span>
        </div>
      </div>
      <div className="noun-actions">
      <div className="button-wrapper">
          <button
            className="previous-button"
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.currentTime = 0;
                setShowOverlay(false);
                videoRef.current.play();
                setIsPlaying(true);
                
                // Play greeting audio after 0.15 seconds
                if (greetingAudio) {
                  const audio = new Audio(greetingAudio);
                  audioRef.current = audio;
                  
                  audio.onerror = (e) => {
                    console.error('Audio playback error:', e);
                  };
                  
                  setTimeout(() => {
                    audio.play().catch(error => {
                      console.error('Error playing audio:', error);
                    });
                  }, 100); 
                }
              }
            }}
          >
            PLAY AGAIN
          </button>
          <button
            className="next-button"
            onClick={() => (window.location.href = "/NounsPageOne")}
          >
            WORK BOOK
          </button>

        </div>
      </div>
    </div>
  



      </main>

                 
                 <footer className="dashboard-footer1">
                    <img src='footer.png' alt="Footer Decoration" />
                </footer>
            </main>
        </div>
    );
};

export default Nouns;