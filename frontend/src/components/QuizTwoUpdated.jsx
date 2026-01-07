import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import ScoreBoard from './common/ScoreBoard';

const QuizTwoUpdated = () => {
 
  const questions = [
    {
      id: 'a',
      sentence: ["The", "lion", "roared."],
      unclickable: ["The"],
      correctAnswers: ["lion"],
    },
    {
      id: 'b',
      sentence: ["The", "castle", "is", "on", "a", "hill."],
      unclickable: ["The", "is", "on", "a", "."],
      correctAnswers: ["castle", "hill."],
    },
    {
      id: 'c',
      sentence: ["A", "butterfly", "landed", "on", "the", "flower."],
      unclickable: ["A", "on", "the", "."],
      correctAnswers: ["butterfly", "flower."],
    },
    {
      id: 'd',
      sentence: ["The", "teacher", "sat", "on", "a", "bench."],
      unclickable: ["The", "on", "a", "."],
      correctAnswers: ["teacher", "bench."],
    },
    {
      id: 'e',
      sentence: ["My", "cat", "chased", "a", "mouse", "in", "the", "garden."],
      unclickable: ["My", "a", "in", "the", "."],
      correctAnswers: ["cat", "mouse", "garden."],
    },
    {
      id: 'f',
      sentence: ["Sarah", "and", "Tom", "read", "books", "in", "the", "library."],
      unclickable: ["and", "in", "the", "."],
      correctAnswers: ["Sarah", "Tom", "books", "library."],
    }
  ];

  const currentQuestionIndex = 0;
  const selectedWords = [];
  const feedback = {};
  const feedbackMessage = '';
  const correctCount = 0;
  const wrongCount = 0;
  const resultShown = false;
  const attempts = 0;

  const currentQuestion = questions[currentQuestionIndex];

  const normalize = (w = '') => {
    return (w || '')
      .toString()
      .trim()
      .replace(/^[\s"'\(\)\[\]\{\}]+|[\s"'\.\,\!\?\:\;\)\]\}]+$/g, '')
      .toLowerCase();
  };

  const getWordClass = (word) => {
    const key = normalize(word);
    const isUnclickable = currentQuestion.unclickable.some(u => normalize(u) === key);

    if (isUnclickable) return 'unclickable-word';
    if (feedback[key] === 'correct') return 'correct-word';
    if (feedback[key] === 'incorrect') return 'incorrect-word';
    if (selectedWords.includes(key)) return 'selected-word';
    return 'clickable-word';
  };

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
          @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');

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

          .sentence-container {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin: 30px 0;
            font-size: clamp(24px, 3vw, 40px);
            font-family: 'Comic Neue', sans-serif;
          }

          .clickable-word {
            cursor: not-allowed;
            padding: 5px 10px;
            border-radius: 8px;
            transition: background-color 0.2s;
          }

          .unclickable-word {
            cursor: default;
            padding: 5px 10px;
            color: #666;
          }

          .selected-word {
            background-color: #e3f2fd;
            border: 2px solid #2196f3;
            padding: 5px 10px;
            border-radius: 8px;
          }

          .correct-word {
            background-color: #c8e6c9;
            border: 2px solid #4caf50;
            padding: 5px 10px;
            border-radius: 8px;
            color: #2e7d32;
          }

          .incorrect-word {
            background-color: #ffcdd2;
            border: 2px solid #f44336;
            padding: 5px 10px;
            border-radius: 8px;
            color: #c62828;
          }

          .feedback-box {
            min-height: 60px;
            margin: 20px 0;
            padding: 15px;
            background-color: #f5f5f5;
            border-radius: 10px;
            font-size: clamp(18px, 2.5vw, 24px);
            text-align: center;
          }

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
          }
        `}
      </style>

      <main className="container-fluid bg-white py-4 min-vh-100 d-flex flex-column">
        <Header />

        <div className="position-relative w-100 mb-1" style={{ height: 'auto' }}>
          <img
            src="/nounpro/ACTIVITY 3.svg"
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
                  Question {currentQuestionIndex + 1} of {questions.length}
                </p>
                <p style={{ fontSize: 'clamp(20px, 2.5vw, 28px)', marginBottom: '20px' }}>
                  Click on all the <strong>nouns</strong> in the sentence below:
                </p>

                <div className="sentence-container">
                  {currentQuestion.sentence.map((word, idx) => (
                    <span
                      key={idx}
                      className={getWordClass(word)}
                    >
                      {word}
                    </span>
                  ))}
                </div>

                <div className="feedback-box">
                  {feedbackMessage || '\u00A0'}
                </div>

                <div className="d-flex justify-content-end align-items-center gap-4 mt-4">
                  <button
                    className="btn btn-outline-primary"
                    style={{
                      fontFamily: "'Sen', sans-serif",
                      fontWeight: 800,
                      fontSize: '15px',
                      padding: '14.1px 25px',
                      borderRadius: '6px',
                      cursor: 'not-allowed'
                    }}
                    disabled={true}
                  >
                    CHECK ANSWER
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

export default QuizTwoUpdated;
