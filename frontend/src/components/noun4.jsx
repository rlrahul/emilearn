import React from 'react';
import Header from './Header';
import CameraWidget from './common/CameraWidget';
import ScoreBoard from './common/ScoreBoard';

const sentences = [
  { id: 'a', pre: 'The', post: 'gave us homework to complete.', type: 'person', correctAnswer: 'teacher' },
  { id: 'b', pre: 'I saw a swan swimming in the', post: '.', type: 'place', correctAnswer: 'lake' },
  { id: 'c', pre: 'My favourite', post: 'is chocolate cake.', type: 'thing', correctAnswer: 'dessert' },
  { id: 'd', pre: 'We visited the', post: 'to see animals.', type: 'place', correctAnswer: 'zoo' },
  { id: 'e', pre: 'The', post: 'ran the fastest in the race.', type: 'person', correctAnswer: 'runner' },
  { id: 'f', pre: 'I packed my', post: 'in my school bag.', type: 'thing', correctAnswer: 'books' },
];

const Noun4 = () => {
 
  const currentQuestion = 0;
  const userAnswers = Array(sentences.length).fill('');
  const feedbacks = Array(sentences.length).fill('');
  const showExample = false;
  const exampleAnswer = '';
  const highlightPerson = false;
  const correctCount = 0;
  const wrongCount = 0;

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
          @media screen and (min-width: 1920px) {
            .tree-img {
              width: 10vw;
              height: auto;
              margin-left: 5vw;
            }
          }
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
            margin-left: 25%;
            margin-top: 3%;
            text-align: right;
            max-width: 5000px;
            font-size: 48px;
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
          .quiz-input {
            border: none;
            border-bottom: 3px solid #FFD166;
            border-radius: 0;
            padding: 4px 8px;
            font-size: 32px;
            font-weight: bold;
            font-family: 'Comic Neue', sans-serif;
            background: transparent;
            width: 200px;
            outline: none;
            margin: 0 8px;
          }
          .quiz-input:focus {
            border-bottom-color: #1ec6f7;
          }
          .quiz-input:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }
          .type-indicator {
            background-color: #e3f2fd;
            color: #1976d2;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 18px;
            font-weight: 600;
            margin-top: 19px;
            margin-left: 10px;
          }
          .feedback-message {
            font-size: 24px;
            font-weight: bold;
            margin-top:20px;
            margin-left:26px;
            text-align: center;
          }
          .feedback-message.success {
            color: #4caf50;
          }
          .feedback-message.error {
            color: #f44336;
          }
          .feedback-message.reveal {
            color: #ff9800;
          }
          .quiz-button.check {
            background-color: #4caf50;
            color: white;
            padding: 8px 16px;
            font-size: 14px;
            margin-left: 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
          }
          .quiz-button.check:disabled {
            background-color: #cccccc;
            cursor: not-allowed;
          }
          .question-number {
            font-size: 36px;
            font-weight: bold;
            color: #333;
            margin-bottom: 20px;
          }
          
          /* Responsive styles */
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
              margin-left: 0;
              margin-top: 20px;
              text-align: center;
              font-size: 28px;
              padding: 0 20px;
            }
            .hint {
              margin-left: 0;
              text-align: center;
              max-width: 100%;
              font-size: 18px;
              padding: 0 20px;
            }
            .quiz-input {
              font-size: 24px;
              width: 150px;
            }
          }
        `}
      </style>

      <Header />

      <div style={{ position: 'relative', width: '100%', marginBottom: '20px', height: 'auto' }}>
        <img src="/commandspro/ACTIVITY 2.svg" alt="Header Background" style={{ width: '100%', objectFit: 'cover', padding: '0px', height: '100%' }} />
        <CameraWidget />
        <ScoreBoard correctCount={correctCount} wrongCount={wrongCount} />
      </div>

      <div className="image-row text-center">
        <img src="/__.png" alt="Underscore" className="underscore-img" />
        <img src="/bear.png" alt="Bear" className="bear-img" />
      </div>

      {showExample ? (
        <div className="quiz-task">
          <div className="question-number">Example</div>
          <p>
            The <input
              type="text"
              className="quiz-input"
              value={exampleAnswer}
              disabled={true}
              placeholder="?"
            /> is crying.
          </p>
          <div className="hint">
            <span style={{
              backgroundColor: highlightPerson ? '#FFD166' : 'transparent',
              padding: '2px 8px',
              borderRadius: '4px',
              transition: 'background-color 0.3s'
            }}>
              (person)
            </span>
          </div>
        </div>
      ) : (
        <div className="quiz-task">
          <div className="question-number">Question {currentQuestion + 1} of {sentences.length}</div>
          <p>
            {sentences[currentQuestion].pre}{' '}
            <input
              type="text"
              className="quiz-input"
              value={userAnswers[currentQuestion]}
              disabled={true}
              placeholder="?"
            />
            {sentences[currentQuestion].post}
            <button className="quiz-button check" disabled={true}>
              ✓
            </button>
          </p>
          <div className="hint">
            ({sentences[currentQuestion].type})
          </div>
          {feedbacks[currentQuestion] && (
            <div className={`feedback-message ${feedbacks[currentQuestion].startsWith('✅') ? 'success' :
                feedbacks[currentQuestion].includes('The answer is:') ? 'reveal' : 'error'
              }`}>
              {feedbacks[currentQuestion]}
            </div>
          )}
        </div>
      )}

      <footer style={{ width: '100%', position: 'relative', bottom: 0, left: 0, marginTop: '75px', zIndex: 5, height: '180px', overflow: 'hidden' }}>
        <img src="/footer.png" alt="Footer" style={{ height: '140%', width: '100%', objectFit: 'fit' }} />
      </footer>
    </div>
  );
};

export default Noun4;