import React, { useEffect, useRef, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import Header from './Header';
import { useActivityTracking } from '../hooks/useActivityTracking';

const ResultPageNouns = () => {
  const { completeSession } = useActivityTracking();
  const hasCompletedRef = useRef(false);

  // Complete session when component mounts
  useEffect(() => {
    const handleCompleteSession = async () => {
      if (hasCompletedRef.current) return;
      
      // âœ… Get scores directly from localStorage
      const finalCorrect = parseInt(localStorage.getItem('finalCorrectCount') || '0');
      const finalWrong = parseInt(localStorage.getItem('finalWrongCount') || '0');
      
      console.log('ðŸ"Š Final Scores Retrieved:', { finalCorrect, finalWrong });
      
      try {
        console.log('ðŸ"§ Completing session with scores:', { finalCorrect, finalWrong });
        const result = await completeSession(finalCorrect, finalWrong);  // âœ… Pass scores
        
        if (result) {
          hasCompletedRef.current = true;
          console.log('âœ… Session completed and email sent');
          
          // âœ… Clear scores from localStorage
          localStorage.removeItem('finalCorrectCount');
          localStorage.removeItem('finalWrongCount');
          localStorage.removeItem('activityCorrectCount');
          localStorage.removeItem('activityWrongCount');
        }
      } catch (error) {
        console.error('âŒ Failed to complete session:', error);
      }
    };

    handleCompleteSession();
  }, [completeSession]);

  const handleFinish = async () => {
    // Just navigate - session already completed
    window.location.href = "/plenarysession";
  };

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
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&display=swap');
          
          @media screen and (min-width: 1920px) {
            .result-title {
              font-size: 48px;
            }
            .bear-image {
              width: 700px !important;
              height: 720px !important;
            }
            .badge-image {
              width: 150px !important;
            }
            .finish-button {
            margin-top: 40px !important;
              font-size: 1.8rem !important;
              padding: 15px 25px !important;
              width: 200px !important;
              max-width: 300px !important;
            }
          }
          
          @media screen and (max-width: 768px) {
            .result-title {
              font-size: 24px;
            }
            .bear-image {
              width: 400px !important;
              height: 400px !important;
            }
            .badge-image {
              width: 100px !important;
            }
            .finish-button {
              font-size: 0.9rem !important;
              padding: 10px 20px !important;
              width: 200px !important;
            }
          }
          
          @media screen and (max-width: 480px) {
            .result-title {
              font-size: 20px;
            }
            .bear-image {
              width: 500px !important;
              height: 300px !important;
            }
            .badge-image {
              width: 80px !important;
            }
            .finish-button {
              font-size: 0.8rem !important;
              padding: 8px 16px !important;
              width: 180px !important;
            }
          }
        `}
      </style>

      <Header />

      <main className="container-fluid p-0">
        {/* Blue Banner */}
        <div className="col-lg-12 col-md-12 col-sm-12 col-xs-12 w-100">
          <img src="/Nouns-nav.svg" alt="Header" className="img-fluid w-100" />
        </div>

        {/* Main Content */}
        <div className="container text-center py-5 flex-grow-1">
          <div className="row justify-content-center align-items-center g-4">
            {/* Bear Image */}
            <div className="col-12 col-lg-6 col-md-6 col-sm-12 mb-4 mb-md-0 d-flex justify-content-start align-items-center" style={{ minHeight: '650px' }}>
              <img
                src="/beargif.gif"
                alt="Bear"
                className="img-fluid bear-image"
                style={{ 
                  height: '750px',
                  width: '750px',
                  objectFit: 'contain',
                  maxWidth: '100%',
                  display: 'block',
                  marginLeft: 0,
                  marginRight: 'auto'
                }}
              />
            </div>

            {/* Message and Button */}
            <div className="col-12 col-lg-6 col-md-6 col-sm-12 d-flex flex-column align-items-center justify-content-center">
              <img
                src="/badge.jpg"
                alt="Badge"
                className="badge-image"
                style={{ 
                  width: '120px', 
                  marginBottom: '20px' 
                }}
              />
              <h4 
                className="fw-bold result-title" 
                style={{ 
                  color: '#181717',
                  fontFamily: 'Poppins, sans-serif'
                }}
              >
                YOU HAVE SUCCESSFULLY <br /> COMPLETED{' '}
                <span style={{ color: '#42B7DE' }}>NOUNS</span>
              </h4>

              <button
                className="btn text-white mt-4 finish-button"
                style={{
                  background: 'linear-gradient(to right, #3EC9F2, #0098DB)',
                  borderRadius: '12px',
                  padding: '12px 24px',
                  fontWeight: 'bold',
                  fontSize: '1rem',
                  border: 'none',
                  letterSpacing: '1px',
                  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                  width: '242px',
                  maxWidth: '250px',
                }}
                onClick={handleFinish}
              >
                FINISH
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer
          className="quiz-footer"
          style={{
            width: "100%",
            position: "relative",
            bottom: 0,
            left: 0,
            marginTop: 0,
            padding: 0,
            lineHeight: 0,
            zIndex: 5,
            height: "180px",
            overflow: "hidden",
          }}
        >
          <img
            src="/footer.png"
            alt="Footer"
            className="img-fluid"
            style={{
              height: "100%",
              width: "100%",
              objectFit: "cover",
              margin: 10,
              padding: 10,
              display: "block",
            }}
          />
        </footer>
      </main>
    </div>
  );
};

export default ResultPageNouns;
