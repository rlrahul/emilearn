import React from 'react';
import Header from './Header';

const ResultPageIts = ({ 
  title = "YOU HAVE SUCCESSFULLY COMPLETED", 
  subtitle = "ITS AND IT'S",
  subtitleColor = "#42B7DE",
  bearImage = "/beargif.gif",
  badgeImage = "/badge.jpg",
  redirectUrl = "/dash",
  buttonText = "FINISH"
}) => {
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
          
          .banner-container {
            position: relative;
            width: 100%;
            height: 160px;
            background: url('/Frame_2.png');
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }
          
          .banner-heading {
            font-family: 'Comic Neue', cursive, sans-serif;
            font-weight: 800;
            font-size: 5rem;
            color: black;
            text-align: center;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            letter-spacing: 2px;
            z-index: 2;
          }
          
          @media screen and (min-width: 1920px) {
            .banner-heading {
              font-size: 4.5rem;
            }
            .banner-container {
              height: 200px;
            }
            .result-title {
              font-size: 48px;
            }
            .bear-image {
              width: 500px !important;
              height: 500px !important;
            }
            .badge-image {
              width: 140px !important;
            }
            .finish-button {
              font-size: 1.2rem !important;
              padding: 16px 32px !important;
              width: 280px !important;
              max-width: 300px !important;
            }
          }
          
          @media screen and (max-width: 768px) {
            .banner-heading {
              font-size: 3rem;
            }
            .banner-container {
              height: 120px;
            }
            .result-title {
              font-size: 24px;
            }
            .bear-image {
              width: 300px !important;
              height: 300px !important;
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
            .banner-heading {
              font-size: 2rem;
            }
            .banner-container {
              height: 100px;
            }
            .result-title {
              font-size: 20px;
            }
            .bear-image {
              width: 200px !important;
              height: 200px !important;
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

      {/* Header Component */}
      <Header />

      <main className="container-fluid p-0">
        {/* Blue Banner with Centered Heading */}
        <div className="banner-container">
          <h1 className="banner-heading"><b>ITS AND IT'S</b></h1>
        </div>

        {/* Main Content */}
        <div className="container text-center py-5 flex-grow-1">
          <div className="row justify-content-center align-items-center g-4">
            {/* Bear Image */}
            <div className="col-12 col-lg-4 col-md-6 col-sm-12 mb-4 mb-md-0">
              <img
                src={bearImage}
                alt="Success Animation"
                className="img-fluid bear-image"
                style={{ 
                  height: '605px',
                  width: '605px',
                  objectFit: 'contain'
                }}
              />
            </div>

            {/* Message and Button */}
            <div className="col-12 col-lg-6 col-md-6 col-sm-12">
              <img
                src={badgeImage}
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
                {title} <br />{' '}
                <span style={{ color: subtitleColor }}>{subtitle}</span>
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
                onClick={() => (window.location.href = redirectUrl)}
              >
                {buttonText}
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
            marginTop: "75px",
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

// Example usage components for different quizzes:

// For "ITS AND IT'S" quiz
const ResultpageIts = () => {
  return (
    <ResultPageIts 
      title="YOU HAVE SUCCESSFULLY COMPLETED"
      subtitle="ITS AND IT'S"
      subtitleColor="#42B7DE"
      redirectUrl="/dash"
      buttonText="FINISH"
    />
  );
};

// For "MATH BASICS" quiz
const ResultpageMath = () => {
  return (
    <ResultPageIts 
      title="CONGRATULATIONS! YOU COMPLETED"
      subtitle="MATH BASICS"
      subtitleColor="#FF6B6B"
      redirectUrl="/dashboard"
      buttonText="CONTINUE"
    />
  );
};

// For "SCIENCE QUIZ" 
const ResultpageScience = () => {
  return (
    <ResultPageIts 
      title="WELL DONE! YOU FINISHED"
      subtitle="SCIENCE QUIZ"
      subtitleColor="#4ECDC4"
      redirectUrl="/home"
      buttonText="NEXT LEVEL"
    />
  );
};

// Export the main component and examples
export default ResultPageIts;
export { ResultpageIts, ResultpageMath, ResultpageScience };