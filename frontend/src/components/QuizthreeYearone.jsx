import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import ScoreBoard from "./common/ScoreBoard";

const QuizthreeYearone = () => {
  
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

  const currentWordIndex = 0;
  const sortedWords = { Person: [], Place: [], Thing: [] };
  const showAnswer = false;
  const feedback = '';
  const correctCount = 0;
  const wrongCount = 0;
  const showConfetti = false;
  const showBlast = false;
  const isCameraOn = false;
  const highlightPerson = false;
  const highlightPlace = false;
  const highlightThing = false;
  const isAudioPlaying = false;
  const introAudioPlaying = false;

  const gameCompleted = currentWordIndex >= words.length;
  const currentWord = words[currentWordIndex];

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

          .image-row {
            position: relative;
            top: 17vh;
            left: -17vh;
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
            left: 10%;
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

          .current-word-display {
            background: linear-gradient(135deg,rgb(74, 78, 97) 0%,rgb(184, 38, 38) 100%);
            border-radius: 20px;
            padding: clamp(15px, 2vw, 30px) clamp(25px, 4vw, 50px);
            margin: 20px auto;
            text-align: center;
            box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
            max-width: 300px;
          }

          .current-word {
            font-size: clamp(28px, 4vw, 52px);
            font-weight: bold;
            color: white;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
            font-family: 'Comic Neue', sans-serif;
          }

          .category-buttons {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin: 30px 0;
            flex-wrap: wrap;
          }

          .category-btn {
            padding: clamp(10px, 1.5vw, 15px) clamp(20px, 3vw, 40px);
            font-size: clamp(18px, 2.5vw, 32px);
            font-weight: bold;
            border: 3px solid #333;
            border-radius: 15px;
            cursor: not-allowed;
            transition: all 0.3s ease;
            font-family: 'Comic Neue', sans-serif;
            min-width: 120px;
          }

          .category-btn.person { background-color: #FFE4B5; border-color: #FFA500; }
          .category-btn.place { background-color: #B5FFB5; border-color: #32CD32; }
          .category-btn.thing { background-color: #B5D4FF; border-color: #4169E1; }

          .sorting-table {
            width: 100%;
            max-width: 700px;
            margin: 20px auto;
            border-collapse: collapse;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            border-radius: 15px;
            overflow: hidden;
            table-layout: fixed;
          }

          .sorting-table th {
            padding: clamp(10px, 1.5vw, 15px);
            font-size: clamp(16px, 2vw, 22px);
            font-weight: bold;
            text-align: center;
            font-family: 'Comic Neue', sans-serif;
          }

          .sorting-table th.person-header { background-color: #FFE4B5; border-bottom: 3px solid #FFA500; }
          .sorting-table th.place-header { background-color: #B5FFB5; border-bottom: 3px solid #32CD32; }
          .sorting-table th.thing-header { background-color: #B5D4FF; border-bottom: 3px solid #4169E1; }

          .sorting-table td {
            padding: 15px;
            text-align: center;
            vertical-align: top;
            min-height: 100px;
            background-color: white;
            border: 1px solid #e0e0e0;
            word-wrap: break-word;
          }

          .sorted-word {
            display: inline-block;
            background-color: #f0f0f0;
            padding: 5px 12px;
            margin: 3px;
            border-radius: 10px;
            font-size: clamp(14px, 1.5vw, 18px);
            font-family: 'Comic Neue', sans-serif;
          }

          .progress-indicator {
            text-align: center;
            font-size: 18px;
            color: #666;
            margin-bottom: 10px;
            font-family: 'Comic Neue', sans-serif;
          }

          .feedback-message {
            text-align: center;
            font-size: 24px;
            font-weight: bold;
            margin: 15px 0;
            min-height: 35px;
          }
          .feedback-message.correct { color: #4CAF50; }
          .feedback-message.wrong { color: #f44336; }

          @media screen and (max-width: 1200px) {
            .quiz-task { margin-left: 0; font-size: clamp(20px, 4vw, 36px); }
            .image-row { position: relative; top: 20vh; left: -2vw; width: 560px; height: 500px; }
          }

          @media screen and (max-width: 576px) {
            .row { display: flex; flex-direction: column-reverse; }
            .quiz-task { text-align: left; font-size: 20px; padding: 0 10px; }
            .image-row { position: relative; top: 0; left: 0; width: 100%; height: 250px; }
            .underscore-img { width: 140px; }
            .bear-img { width: 220px; }
            .category-buttons { gap: 10px; }
            .category-btn { flex: 1; min-width: 80px; padding: 10px; }
          }
        `}
      </style>

      <main className="container-fluid bg-light py-4 min-vh-100 d-flex flex-column">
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
            src="/nounpro/ACTIVITY 4.svg"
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
                <p style={{ fontSize: 'clamp(22px, 3vw, 32px)', marginBottom: '10px' }}>
                  Let's sort some words!
                </p>
                <p style={{ fontSize: 'clamp(18px, 2.5vw, 24px)', marginBottom: '20px' }}>
                  <span>Tap</span> <strong>Person</strong>, <strong>Place</strong>, or <strong>Thing</strong> to show what kind of noun it is!
                </p>

                {!gameCompleted ? (
                  <>
                    <div className="progress-indicator">
                      Word {currentWordIndex + 1} of {words.length}
                    </div>

                    <div className="current-word-display">
                      <span className="current-word">{currentWord?.word}</span>
                    </div>

                    <div className="category-buttons">
                      <button
                        className={`category-btn person ${highlightPerson ? 'highlight' : ''}`}
                        disabled={true}
                      >
                        Person
                      </button>
                      <button
                        className={`category-btn place ${highlightPlace ? 'highlight' : ''}`}
                        disabled={true}
                      >
                        Place
                      </button>
                      <button
                        className={`category-btn thing ${highlightThing ? 'highlight' : ''}`}
                        disabled={true}
                      >
                        Thing
                      </button>
                    </div>

                    <div className={`feedback-message ${feedback.includes('Correct') ? 'correct' : 'wrong'}`}>
                      {feedback}
                    </div>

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
                  </>
                ) : (
                  <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <h2 style={{ color: '#4CAF50', fontSize: 'clamp(24px, 4vw, 48px)' }}>
                      Great job! You sorted all the words! 🎉
                    </h2>
                  </div>
                )}

                <div className="d-flex justify-content-end align-items-center gap-4 mt-5">
                  <button
                    className="btn btn-outline-danger"
                    style={{
                      fontFamily: "'Sen', sans-serif",
                      fontWeight: 800,
                      color: 'black',
                      fontSize: '15px',
                      padding: '14.1px 25px',
                      borderRadius: '6px',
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
                      fontSize: '15px',
                      padding: '16px 25px',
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

        <footer style={{ width: '100%', position: 'relative', marginTop: '8%', zIndex: 5 }}>
          <img
            src="/footer.png"
            alt="Footer"
            className="img-fluid"
            style={{ objectFit: 'cover', display: 'block' }}
          />
        </footer>
      </main>
    </div>
  );
};

export default QuizthreeYearone;