import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const NounsL8 = () => {

  const currentQuestionIndex = 0;
  const selectedWords = [];
  const feedbackMessage = '';
  const feedback = {};
  const correctCount = 0;
  const wrongCount = 0;
  const showVerbRed = false;

  const questions = [
    {
      id: 'a',
      sentence: ["Olivia", "carried", "a", "basket", "of", "apples", "through", "the", "quiet", "village."],
      unclickable: ["a", "of", "through", "the"],
      correctAnswers: ["Olivia", "basket", "apples", "village."],
      verbs: ["carried"]
    },
    {
      id: 'b',
      sentence: ["The", "curious", "fox", "and", "the", "hedgehog", "hid", "under", "the", "old", "shed."],
      unclickable: ["the", "The", "and", "under"],
      correctAnswers: ["fox", "hedgehog", "shed."],
      verbs: ["hid"]
    },
    {
      id: 'c',
      sentence: ["My", "brother's", "friend", "found", "a", "treasure", "map", "inside", "the", "dusty", "book."],
      unclickable: ["my", "a", "in", "the"],
      correctAnswers: ["brother's", "friend", "treasure", "map", "book."],
      verbs: ["found"]
    },
    {
      id: 'd',
      sentence: ["During", "the", "storm,", "the", "windows", "rattled", "and", "the", "trees", "bent", "in", "the", "wind."],
      unclickable: ["during", "the", "and", "in", "the"],
      correctAnswers: ["storm,", "windows", "trees", "wind."],
      verbs: ["rattled", "bent"]
    },
    {
      id: 'e',
      sentence: ["The", "dolphins", "and", "seals", "performed", "tricks", "for", "the", "audience", "at", "the", "aquarium."],
      unclickable: ["the", "and", "for", "the", "at", "the"],
      correctAnswers: ["dolphins", "seals", "tricks", "audience", "aquarium."],
      verbs: ["performed"]
    }
  ];

  const currentQuestion = questions[currentQuestionIndex];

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
            width: 240px;
            height: 390px;
            position: absolute;
            top: 0;
            margin-top: 65px;
            z-index: 2;
            padding-top: 35px;
          }

          .bear-img {
            width: 490px;
            height: 495px;
            left:70px;
            position: absolute;
            margin-top:10px;
            z-index: 3;
            padding-top: 10px;
          }

          .quiz-task {
            margin-left: 25%;
            margin-top: 3%;
            text-align: right;
            max-width: 1200px;
            font-size: 48px;
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
            box-sizing: border-box;
          }

          .quiz-task strong {
            font-weight: bold;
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
            color: green;
            font-weight: bold;
          }

          .selectable-word.incorrect {
            color: rgba(255, 0, 0, 0.5);
            font-weight: bold;
          }

          .selectable-word.unclickable {
            cursor: default;
            color: black;
          }

          @media screen and (max-width: 1000px) {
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
              margin-left: 0;
              margin-top: 20px;
              text-align: center;
              font-size: 28px;
              padding: 0 20px;
            }
          }
        `}
      </style>

      <Header />

      <div style={{ position: 'relative', width: '100%', marginBottom: '20px', height: 'auto' }}>
        <img src="/commandspro/ACTIVITY 2.svg" alt="Header Background" style={{ width: '100%', objectFit: 'cover', padding: '0px', height: '100%' }} />

        <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'linear-gradient(90deg, rgba(190, 225, 241, 0.14) 70%, rgba(190, 225, 241, 0.58))', borderRadius: '1rem', padding: '10px 20px', minWidth: '140px', textAlign: 'center' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>
            <span style={{ color: '#4caf50' }}>{correctCount} Correct</span> / <span style={{ color: '#f44336' }}>{wrongCount} Wrong</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, position: 'relative' }}>
        <div style={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: '20px' }}>
          <div className="image-row text-center">
            <img src="/__.png" alt="Underscore" className="underscore-img" />
            <img src="/bear.png" alt="Bear" className="bear-img" />
          </div>
        </div>

        <div style={{ flex: '0 0 60%', display: 'flex', flexDirection: 'column', paddingRight: '40px' }}>
          <div className="quiz-task">
            <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
            <p style={{ fontSize: '40px', marginBottom: '20px' }}>
              <strong>Click on all the nouns in this sentence:</strong>
            </p>

            <div style={{ fontSize: '36px', lineHeight: '1.8', marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '15px', border: '3px solid #dee2e6' }}>
              {currentQuestion.sentence.map((word, idx) => {
                const isUnclickable = currentQuestion.unclickable.includes(word);
                const isSelected = selectedWords.includes(word);
                const isVerb = showVerbRed && currentQuestion.verbs.includes(word);
                const feedbackClass = feedback[word];

                return (
                  <span
                    key={idx}
                    className={`selectable-word ${isUnclickable ? 'unclickable' : ''} ${isSelected ? 'selected' : ''} ${feedbackClass || ''} ${isVerb ? 'incorrect' : ''}`}
                    style={{ cursor: isUnclickable ? 'default' : 'not-allowed' }}
                  >
                    {word}{' '}
                  </span>
                );
              })}
            </div>

            {feedbackMessage && (
              <div style={{ marginTop: '20px', padding: '15px', backgroundColor: feedbackMessage.startsWith('✅') ? '#d4edda' : '#f8d7da', borderRadius: '10px', fontSize: '20px', fontWeight: 'bold', color: feedbackMessage.startsWith('✅') ? '#155724' : '#721c24' }}>
                {feedbackMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '30px', justifyContent: 'flex-end' }}>
              <button style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', fontSize: '15px', padding: '16px 25px', borderRadius: '6px', backgroundColor: '#0AAAE1', border: 'none', cursor: 'not-allowed' }} disabled={true}>
                CHECK
              </button>
              <button style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', fontSize: '15px', padding: '14.1px 25px', borderRadius: '6px', border: '2px solid #333', background: 'white', cursor: 'not-allowed' }} disabled={true}>
                NEXT
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ width: '100%', position: 'relative', bottom: 0, left: 0, marginTop: 'auto', zIndex: 5, height: '180px', overflow: 'hidden' }}>
        <img src="/footer.png" alt="Footer" style={{ height: '140%', width: '100%', objectFit: 'fit' }} />
      </footer>
    </div>
  );
};

export default NounsL8;