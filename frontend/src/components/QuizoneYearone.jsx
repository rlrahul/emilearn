import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import ScoreBoard from "./common/ScoreBoard";

const QuizoneYearone = () => {
  
  const correctAnswers = ["cat", "hat", "book", "bed", "school"];
  const allOptions = [
    ["cat", "hat", "book"],
    ["bed", "school", "run"],
    ["jump", "big", "fast"]
  ];

  const correctCount = 0;
  const wrongCount = 0;
  const selected = {};
  const isCameraOn = false;
  const showConfetti = false;
  const gameCompleted = false;
  const isAudioPlaying = false;
  const introAudioPlaying = false;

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
            left: 13%;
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
            text-align: left;
            max-width: 100%;
            font-size: clamp(24px, 3.5vw, 48px);
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
            box-sizing: border-box;
            margin-left: -7%;
          }

          .circle-highlight {
            border: 3px solid #FFBF00;
            border-radius: 40px;
            padding: 0px 10px;
            display: inline-block;
          }

          .word-box-wrapper {
            width: 100%;
            margin-top: 70px;
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          .word-box {
            width: 800px;
            margin-top: 20px;
            margin-right: 0;
            margin-left: 150px;
            background-color: white;
            border-radius: 30px;
            border: 2px solid grey;
            font-weight: bolder;
            box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
            padding: 20px;
            box-sizing: border-box;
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

          .word-row {
            display: flex;
            gap: 110px;
            flex-wrap: wrap;
            justify-content: center;
            width: 100%;
            align-items: center;
          }

          .word-button {
            border-radius: 20px;
            border: 3px solid #333;
            background-color: white;
            border-color: rgb(192, 202, 209);
            cursor: not-allowed;
            font-size: 40px;
            font-weight: bolder;
            font-family: 'Comic Neue', sans-serif;
            transition: background-color 0.3s ease, color 0.3s ease, transform 0.2s ease;
            padding: 10px 15px;
            white-space: nowrap;
            min-width: fit-content;
            position: relative;
          }

          .word-button.correct {
            color: green;
            border-color: #4caf50;
            background-color: white;
          }

          .word-button.wrong {
            color: red;
            border-color: rgba(240, 44, 14, 0.85);
            background-color: white;
          }

          .fluid-btn {
            font-size: clamp(14px, 1.5vw, 18px) !important;
            padding: clamp(10px, 1.5vw, 16px) clamp(16px, 2vw, 25px) !important;
          }

          @media screen and (max-width: 1200px) {
            .quiz-task {
              margin-left: 0;
              font-size: clamp(20px, 4vw, 36px);
              text-align: left;
              padding-left: 15px;
              padding-right: 180px;
            }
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
          }

          @media screen and (max-width: 576px) {
            .row {
              display: flex;
              flex-direction: column-reverse;
            }
            .quiz-task {
              text-align: left;
              font-size: 20px;
              padding: 0 10px;
              margin-top: 20px;
            }
            .image-row {
              position: relative;
              top: 0;
              left: 0;
              width: 100%;
              margin-left: 0;
              height: 250px;
            }
            .underscore-img {
              width: 140px;
              margin-top: 20px;
            }
            .bear-img {
              width: 220px;
              top: 10px;
            }
            .word-row {
              gap: 10px;
            }
          }
        `}
      </style>

      <main className="container-fluid bg-white py-4 min-vh-100 d-flex flex-column">
        {showConfetti && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2000 }}>
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  left: `${Math.random() * 100}%`,
                  backgroundColor: `hsl(${Math.random() * 360}, 100%, 50%)`
                }}
              />
            ))}
          </div>
        )}

        <Header />

        <div className="position-relative w-100 mb-1" style={{ height: 'auto' }}>
          <img
            src="/nounpro/ACTIVITY 2.svg"
            alt="Header Background"
            className="img-fluid w-100"
            style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
          />

          <ScoreBoard correctCount={correctCount} wrongCount={wrongCount} />
        </div>

        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>

            <div className="col-lg-8 col-md-8 col-sm-6 col-xs-6">
              <div className="quiz-task">
                <p style={{ marginBottom: '20px', marginTop: '10%' }}>
                  <span className="circle-highlight">Click</span> the <strong>nouns</strong> below
                </p>

                <div className="word-box-wrapper">
                  <div className="word-box">
                    <div className="word-options">
                      {allOptions.map((row, rowIndex) => (
                        <div className="word-row" key={rowIndex}>
                          {row.map((word) => (
                            <div key={word} style={{ position: 'relative' }}>
                              <button
                                className={`word-button ${selected[word] || ""}`}
                                disabled={true}
                              >
                                {word}
                              </button>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="d-flex justify-content-end align-items-center gap-4 mt-5 button-wrapper" style={{ width: '100%' }}>
                    <button
                      className="btn btn-outline-danger fluid-btn"
                      style={{
                        fontFamily: "'Sen', sans-serif",
                        fontWeight: 800,
                        color: 'black',
                        borderRadius: '6px',
                        cursor: 'not-allowed'
                      }}
                      disabled={true}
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
                        cursor: 'not-allowed'
                      }}
                      disabled={true}
                    >
                      NEXT QUESTION
                    </button>
                  </div>
                </div>
              </div>
            </div>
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

export default QuizoneYearone;