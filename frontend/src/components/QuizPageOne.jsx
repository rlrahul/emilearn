import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import ScoreBoard from './common/ScoreBoard';

const QuizPageOne = () => {

  const correctAnswers = ["pencil", "teacher", "zoo", "school", "leaf"];
  const allOptions = [
    ["pencil", "teacher", "speak"],
    ["blue", "zoo", "silly", "quickly"],
    ["school", "leaf", "enormous"],
  ];

  const correctCount = 0;
  const wrongCount = 0;
  const selected = {};
  const showConfetti = false;
  const gameCompleted = false;

  return (
    <div
      style={{
        backgroundColor: "white",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Comic Neue', sans-serif",
        overflowX: "hidden",
        width: "100vw"
      }}
    >
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');

          .image-row {
            position: absolute;
            top: 520px;
            left: 100px;
            display: flex;
            justify-content: flex-start;
            width: calc(100% + 40px);
            margin-left: 100px;
          }

          .underscore-img {
            width: 230px;
            height: 370px;
            position: absolute;
            top: 0;
            margin-top: 85px;
            z-index: 2;
            padding-top: 35px;
          }

          .bear-img {
            width: 490px;
            height: 475px;
            left:20px;
            position: absolute;
            margin-top:25px;
            z-index: 3;
            padding-top: 10px;
          }

          .quiz-task {
            margin-left: 10px;
            margin-right: 10px;
            margin-top: 55px;
            text-align:left;
            font-size: 48px;
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
            box-sizing: border-box;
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
            padding:10px;
          }

          .word-options {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 40px;
            font-weight: bolder;
            font-family: 'Comic Neue', sans-serif;
          }

          .word-row {
            display: flex;
            gap: 110px;
            flex-wrap: wrap;
            justify-content: center;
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
            transition: background-color 0.3s ease, color 0.3s ease;
            padding: 5px 10px;
          }

          .word-button.correct {
            color: green;
            border-color: #4caf50;
          }

          .word-button.wrong {
            color: red;
            border-color:rgba(240, 44, 14, 0.85);
          }

          @media screen and (max-width: 1600px) {
            .quiz-task {
              font-size: clamp(24px, 4vw, 48px) !important;
              margin-top: clamp(20px, 5vh, 55px) !important;
            }
            .word-box {
              width: clamp(300px, 60vw, 800px) !important;
              max-width: 100% !important;
              margin-left: 5% !important;
              margin-right: auto !important;
            }
            .word-options {
              gap: clamp(10px, 3vh, 40px) !important;
            }
            .word-row {
              gap: clamp(20px, 5vw, 110px) !important;
            }
            .word-button, .word-button.correct, .word-button.wrong {
              font-size: clamp(20px, 2.5vw, 40px) !important;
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
            .word-box {
              width: 95%;
              margin-left: 2.5%;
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
            <div className="col-lg-4 col-md-4 col-sm-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>

            <div className="col-lg-8 col-md-8 col-sm-6">
              <div className="quiz-task">
                <p style={{ marginBottom: '20px', marginTop: '10%' }}>
                  <span className="circle-highlight">Click</span> the <strong>nouns</strong> below
                </p>

                <div className="word-box">
                  <div className="word-options">
                    {allOptions.map((row, rowIndex) => (
                      <div className="word-row" key={rowIndex}>
                        {row.map((word) => (
                          <button
                            key={word}
                            className={`word-button ${selected[word] || ""}`}
                            disabled={true}
                          >
                            {word}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="d-flex justify-content-end align-items-center gap-4 mt-5">
                  <button
                    className="btn btn-outline-danger"
                    style={{
                      fontFamily: "'Sen', sans-serif",
                      fontWeight: 800,
                      color: 'black',
                      borderRadius: '6px',
                      fontSize: '15px',
                      padding: '14.1px 25px',
                      cursor: 'not-allowed'
                    }}
                    disabled={true}
                  >
                    TRY AGAIN
                  </button>
                  <button
                    className="btn"
                    style={{
                      fontFamily: "'Sen', sans-serif",
                      fontWeight: 800,
                      color: 'white',
                      borderRadius: '6px',
                      backgroundColor: '#4DB9DE',
                      fontSize: '15px',
                      padding: '16px 25px',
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

        <footer style={{ width: '100%', position: 'relative', marginTop: '8%', marginBottom: 0, zIndex: 5 }}>
          <img
            src="/footer.png"
            alt="Footer"
            className="img-fluid"
            style={{ objectFit: 'cover', display: 'block', marginBottom: 0 }}
          />
        </footer>
      </main>
    </div>
  );
};

export default QuizPageOne;