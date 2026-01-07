import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import ScoreBoard from './common/ScoreBoard';
import CameraWidget from './common/CameraWidget';

const QuizTwoUpdated = () => {
  // --- Static Content (First Question) ---
  const currentQuestionIndex = 0;
  const questions = [
    {
      id: 'a',
      sentence: ["Sit", "down", "on", "your", "chair."],
      unclickable: ["on", "your",],
      correctAnswers: ["Sit"],
    }
  ];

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
        @import url('https://fonts://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');
        @media screen and (min-width: 1920px) {
          .tree-img {
            width: 10vw;
            height: auto;
            margin-left: 5vw;
          }
        }

        .image-row {
          position: relative;
          top: 16vh;
          left: -35vh;
          display: flex;
          justify-content: flex-start;
          width: calc(100% + 40px);
          margin-left: -20px;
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
          margin-left: 10px;
          padding-top:15px;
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

        .quiz-task {
          margin-left: 10px;
          margin-right: 0;
          margin-top: 55px;
          text-align: left;
          font-size: 56px;
          font-family: 'Comic Neue', sans-serif;
          padding: 0 40px;
          box-sizing: border-box;
          
        }

        .quiz-task strong {
          font-weight: bold;
        }

        .hint{
          margin-left: 1px;
          margin-right: 0;
          margin-top: 0%;
          text-align: right;
          max-width:725px;
          font-size: 25px;
          font-weight: 600;
          font-family: 'Comic Neue', sans-serif;
          padding: 0 40px;
        }

        .user-name {
          font-size: 1.1rem; 
          font-weight: 900; 
          color: #2d3748;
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

        .selectable-word {
          cursor: pointer;
          padding: 0.3rem 0.5rem;
          border-radius: 5px;
          transition: color 0.3s;
          color: black;
        }

        .selectable-word.selected {
          color: grey;
          font-weight: bold;
        }

        .selectable-word.correct {
          color: #28a745; /* solid green */
          font-weight: bold;
        }

        .selectable-word.incorrect {
          color: #e53935; /* solid red */
          font-weight: bold;
        }

        .rahultry{
          width:100%;
          padding:0px;
          margin-top:-30px;
        }
           @media screen and (min-width: 1920px) {
            .quiz-task {
              font-size: 55px;
              max-width: 1200px;
            }
          }

          /* Camera Widget Styles - NEW */
          .camera-widget {
            position: absolute;
            top: 260px;
            left: 120px;
            z-index: 100;
            width: 296px;
            height: 182px;
          }

          .camera-frame {
            width: 100%;
            height: 100%;
            border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
            position: relative;
          }

          .camera-video {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .camera-placeholder {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #2a2a2a;
            color: #fff;
          }

          .camera-icon {
            font-size: 40px;
          }

          .camera-controls {
            position: absolute;
            bottom: 8px;
            right: 89px;
            display: flex;
            gap: 6px;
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

          .camera-control-btn:hover {
            background-color: rgba(255, 255, 255, 1);
            transform: scale(1.1);
          }

          /* --- RESPONSIVE OVERRIDES (Style of noun4.jsx) --- */
          /* Applied to all resolutions < 1500px (Non-Desktop) */
          @media screen and (max-width: 1500px) {
             .container-fluid {
                height: auto !important;
                min-height: 100vh;
                overflow-y: auto;
             }
             .row {
               display: flex;
               flex-direction: column; 
               width: 100%;
               margin: 0;
             }
             .col-lg-1, .col-lg-2:last-child, .col-lg-2[class*="d-none"] {
                display: none !important;
             }
             .col-lg-2, .col-md-2, .col-sm-4, .col-xs-4,
             .col-lg-8, .col-md-8, .col-sm-6, .col-xs-6,
             .col-lg-12 {
                width: 100% !important;
                max-width: 100% !important;
                flex: none;
                padding: 0;
                margin: 0 !important;
             }
             
             .image-row {
                position: relative;
                width: 100%;
                height: 280px; 
                margin: 0 auto;
                top: 0;
                left: 40px;
                display: flex;
                justify-content: center;
                align-items: center;
                transform: none !important; 
             }
             .bear-img {
                position: relative;
                width: 270px;
                height: 250px;
                top: 0;
                left: 0;
                margin: 0;
             }
             .underscore-img {
                position: absolute;
                width: 130px;
                height: 200px;
                top: 40px;
                left: 50%;
                transform: translateX(-120%);
                margin: 0;
             }
             .quiz-task {
                margin-top: 20px;
                margin-left: 0;
                padding: 0 20px;
                text-align: center;
                font-size: 24px;
             }
             .quiz-task p {
                text-align: center !important;
                font-size: 24px !important;
             }
             .hint {
                text-align: center;
                margin-left: 0;
             }
             .position-absolute[style*="marginTop: '16%'"] {
                display: none;
             }
             
             .quiz-footer {
                height: 120px !important;
                margin-top: 5% !important;
             }

             /* Button Resizing for Laptop/Tablet */
             .btn {
                font-size: 16px !important;
                padding: 10px 15px !important;
             }
             .btn-success {
                font-size: 20px !important; /* Check Answer slightly larger */
             }
          }
          
          /* Mobile Tweaks (< 576px) */
          @media screen and (max-width: 576px) {
             .image-row {
                height: 220px;
                top: 60px; /* Matching noun4 */
             }
             .bear-img {
                width: 200px;
                height: 185px;
                margin-top: 10px;
             }
             .underscore-img {
                width: 100px;
                height: 150px;
             }
             .quiz-task {
                margin-top: 80px;
             }
             
             .quiz-footer {
                height: 80px !important;
                margin-top: 10% !important;
             }

             /* Button Resizing for Mobile */
             .btn {
                font-size: 14px !important;
                padding: 8px 12px !important;
                margin-top: 10px !important; /* Adjust check answer margin */
             }
             .btn-success {
                 font-size: 16px !important;
             }
          }
        `}
      </style>

      <main className="container-fluid bg-light py-3 min-vh-100 d-flex flex-column position-relative">
        <Header />

        {/* Camera and Banner */}
        <div className="position-relative w-100 mb-1" style={{ height: 'auto', }}>
          <img
            src="/commandspro/ACTIVITY 1.svg"
            alt="Header Background"
            className="img-fluid w-100"
            style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
          />
          <CameraWidget />
          <ScoreBoard correctCount={0} wrongCount={0} />
        </div>

        <div className="container">
          <div className="row">
            {/* Left Side - Image Row */}
            <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
            <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/nouns/commands_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear or Feedback GIF" className="bear-img" />
              </div>
            </div>

            {/* Right Side - Quiz Task */}
            <div className="col-lg-8 col-md-8 col-sm-7 col-xs-7">
              <div className="quiz-task">
                <p style={{ textAlign: 'left', fontSize: '35px' }}>
                  Read each sentence. Click on the <span style={{ fontWeight: 'bold' }}>bossy verb</span> — (the action word that tells someone what to do.)
                </p>

                {/* Quiz Sentence Display + Logic */}
                <div className="container mt-5">
                  <div className="card-body text-center">
                    <p style={{ marginTop: '10%', marginLeft: '6%', fontSize: '33px', fontWeight: 'bold' }}>
                      {questions[currentQuestionIndex].id}.{" "}
                      {questions[currentQuestionIndex].sentence.map((word, index) => {
                        const isUnclickable = questions[currentQuestionIndex].unclickable?.includes(word);
                        return (
                          <span
                            key={index}
                            className={`mx-2 selectable-word ${isUnclickable ? '' : ''}`}
                            style={{ cursor: isUnclickable ? 'default' : 'pointer' }}
                          >
                            {word}
                          </span>
                        );
                      })}
                    </p>

                    <button
                      className="btn btn-success mt-4"
                      style={{ fontSize: '23px', padding: '10px 10px', opacity: 0.5, cursor: 'not-allowed' }}
                      disabled
                    >
                      Check Answer
                    </button>
                  </div>
                </div>

                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <div className="word-box-wrapper">
                    <div className="d-flex justify-content-end align-items-center gap-4 mt-5 button-wrapper">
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
                          opacity: 0.5,
                          cursor: 'not-allowed'
                        }}
                        disabled
                      >
                        TRY AGAIN
                      </button>
                      <button
                        className="btn"
                        style={{
                          fontFamily: "'Sen', sans-serif",
                          fontWeight: 800,
                          color: 'white',
                          backgroundColor: '#4DB9DE',
                          fontSize: '15px',
                          padding: '16px 25px',
                          borderRadius: '6px',
                          transition: 'background-color 0.3s ease',
                          opacity: 0.5,
                          cursor: 'not-allowed'
                        }}
                        disabled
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
          bottom: 0,
          left: 0,
          marginTop: '10%',
          padding: 0,
          lineHeight: 0,
          zIndex: 5,
          height: '180px',
          overflow: 'hidden'
        }}>
          <img
            src="/footer.png"
            alt="Footer"
            className="img-fluid"
            style={{
              height: '100%',
              width: '100%',
              objectFit: 'cover',
              margin: 0,
              padding: 10,
              display: 'block'
            }}
          />
        </footer>
      </main>
    </div >
  );
};
export default QuizTwoUpdated;