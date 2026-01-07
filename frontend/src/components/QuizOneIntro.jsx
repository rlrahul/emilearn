import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from "./Header";
import './DashboardPage.css'; // Keep your own styles

const QuizOneIntro = () => {
  const navigate = useNavigate();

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

    // Cleanup on unmount
    return () => {
      document.head.removeChild(bootstrapCSS);
      document.body.removeChild(bootstrapJS);
    };
  }, []);

  const handleVideoEnd = () => {
    navigate('/quizone'); // Redirect to QuizPageOne
  }

  return (
    <div className="container-fluid">
      <Header />
      <div className="position-relative w-100 mb-1">
        <img
          src="/nouns/banner_nouns_2.svg"
          alt="Header Background"
          className="img-fluid w-100"
          style={{ objectFit: "cover", padding: "0px", height: '90%', width: '90%' }}
        />
      </div>
      <div className="video-container">
        <video 
          src="/nouns_intro.mp4" 
          style={{
            height: '80%',
            width: '78%',
            marginLeft: '10%',
            paddingBottom: '0%',
            pointerEvents: 'none' // Prevent user interaction
          }}
          autoPlay 
          playsInline 
          onEnded={handleVideoEnd}
          className="intro-video w-30"
        />
      </div>
      <footer className="quiz-footer position-relative w-100">
        <img
          src="/footer.png"
          alt="Footer"
          className="img-fluid w-100"
          style={{
            height: '180px',
            objectFit: 'cover',
            marginBottom: '0%',
            paddingBottom: '0%',
            display: 'block'
          }}
        />
      </footer>
    </div>
  );
}

export default QuizOneIntro;
