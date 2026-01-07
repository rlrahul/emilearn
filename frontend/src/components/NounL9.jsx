import React from 'react';
import Header from './Header';

const words = [
  {
    text: "mountain explorer cave",
    nouns: ["mountain", "explorer", "cave"],
    example: "The explorer climbed the mountain and discovered a hidden cave."
  },
  {
    text: "invention scientist robot",
    nouns: ["invention", "scientist", "robot"],
    example: "The scientist built a robot that was his greatest invention."
  },
  {
    text: "library books table",
    nouns: ["library", "books", "table"],
    example: "She read three books while sitting at a quiet table in the library."
  },
  {
    text: "storm tree village",
    nouns: ["storm", "tree", "village"],
    example: "The storm knocked over a tree in the small village."
  },
];

const NounL9 = () => {
 
  const index = 0;
  const sentences = Array(words.length).fill("");
  const error = Array(words.length).fill('');
  const valid = Array(words.length).fill(false);
  const showExample = Array(words.length).fill(false);
  const totalCorrect = 0;
  const wrongAttempts = 0;

  return (
    <div>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
          @import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');
          
          .quiz-footer img {
            width: 100%;
            height: auto;
            display: block;
          }

          .quiz-content {
            flex: 1;
            position: relative;
            display: flex;
          }

          .image-row {
            position: relative;
            top: 17vh;
            left: -33vh;
            display: flex;
            justify-content: flex-start;
            width: calc(100% + 40px);
            margin-left: -20px;
          }

          .tree-img {
            width: 150px;
            height: 240px;
            position: absolute;
            margin-top: 195px;
            left: 0;
            z-index: 4;
            margin-left: 90px;
            padding-top: 40px;
            display: block;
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
            left:30px;
            position: absolute;
            margin-top:25px;
            z-index: 3;
            padding-top: 10px;
          }

          .quiz-task {
            margin-left: 10px;
            margin-right: 0;
            margin-top: 55px;
            text-align:left;
            font-size: 40px;
            font-family: 'Comic Neue', sans-serif;
            padding: 0 40px;
            box-sizing: border-box;
          }

          .quiz-task strong {
            font-weight: bold;
          }

          .word-box {
            width: 800px;
            margin-top: 20px;
            margin-right: 0;
            margin-left: 150px;
            font-weight: bolder;
            padding:10px;
          }

          .sentence-input {
            width: 100%;
            padding: 15px;
            font-size: 18px;
            font-family: 'Comic Neue', sans-serif;
            border: 3px solid rgb(192, 202, 209);
            border-radius: 20px;
            margin-bottom: 15px;
            background-color: white;
            font-weight: bold;
          }

          .sentence-input:focus {
            outline: none;
            border-color: #4caf50;
            box-shadow: 0 0 10px rgba(76, 175, 80, 0.3);
          }

          .sentence-input.error {
            border-color: rgba(240, 44, 14, 0.85);
            background-color: #fff0f0;
            box-shadow: 0 0 8px rgba(240, 44, 14, 0.3);
          }

          .sentence-input.valid {
            border-color: #4caf50;
            background-color: #f8fff8;
            box-shadow: 0 0 8px rgba(76, 175, 80, 0.3);
          }

          .sentence-input:disabled {
            background-color: #f5f5f5;
            cursor: not-allowed;
          }

          .words-pair {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 20px;
            margin: 30px 0;
            background-color: white;
            border-radius: 20px;
            border: 3px solid rgb(192, 202, 209);
            padding: 20px;
            box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
          }

          .word-item {
            font-size: 36px;
            font-weight: bold;
            font-family: 'Comic Neue', sans-serif;
            color: rgb(34, 123, 153);
          }

          .speak-button {
            background: linear-gradient(to right,rgb(37, 188, 202),rgb(135, 239, 241));
            color: white;
            border: none;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            cursor: pointer;
            font-size: 20px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: all 0.3s ease;
          }

          .speak-button:hover {
            background: linear-gradient(to right,rgb(46, 148, 167),rgb(114, 215, 224));
            transform: scale(1.05);
          }

          .check-button {
            background: linear-gradient(to right,rgb(37, 188, 202),rgb(135, 239, 241));
            color: #fff;
            padding: 12px 24px;
            font-weight: 600;
            border-radius: 12px;
            border: none;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: all 0.3s ease;
            font-family: 'Sen', sans-serif;
            font-size: 16px;
          }

          .check-button:hover {
            background: linear-gradient(to right,rgb(46, 148, 167),rgb(114, 215, 224));
          }

          .error-message {
            background-color: #ffe6e6;
            color: #d32f2f;
            padding: 10px 15px;
            border-radius: 10px;
            margin-top: 10px;
            font-size: 16px;
            font-weight: 600;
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
            .word-box {
              width: 100%;
              margin-left: 0;
              padding: 10px 20px;
            }
          }
        `}
      </style>

      <div style={{ backgroundColor: "white", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'Comic Neue', sans-serif" }}>
        <Header />

        <div style={{ position: 'relative', width: '100%', marginBottom: '20px', height: 'auto' }}>
          <img src="/commandspro/ACTIVITY 2.svg" alt="Header Background" style={{ width: '100%', objectFit: 'cover', padding: '0px', height: '100%' }} />
        </div>

        <div style={{ display: 'flex', flex: 1, position: 'relative' }}>
          <div style={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: '20px' }}>
            <div className="image-row text-center">
              <img src="/__.png" alt="Underscore" className="underscore-img" />
              <img src="/assests/bear.png" alt="Bear" className="bear-img" />
              <img src="/tree.png" alt="Tree" className="tree-img" />
            </div>
          </div>

          <div style={{ flex: '0 0 60%', display: 'flex', flexDirection: 'column', paddingRight: '40px' }}>
            <div className="quiz-task">
              <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
                Question {index + 1} of {words.length}
              </div>
              <p style={{ fontSize: '32px', marginBottom: '20px' }}>
                <strong>Use these words to create a sentence:</strong>
              </p>

              <div className="word-box">
                <div className="words-pair">
                  {words[index].nouns.map((noun, i) => (
                    <React.Fragment key={i}>
                      <span className="word-item">{noun}</span>
                      <button className="speak-button" disabled={true}>🔊</button>
                      {i < words[index].nouns.length - 1 && <span style={{ fontSize: '24px', color: '#999' }}>•</span>}
                    </React.Fragment>
                  ))}
                </div>

                <div
                  className={`sentence-input ${error[index] ? 'error' : valid[index] ? 'valid' : ''}`}
                  contentEditable={false}
                  suppressContentEditableWarning={true}
                  style={{ minHeight: '60px', cursor: 'not-allowed' }}
                >
                  {sentences[index]}
                </div>

                {error[index] && (
                  <div className="error-message">
                    {error[index]}
                  </div>
                )}

                {showExample[index] && (
                  <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '10px', border: '2px solid #2196f3' }}>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#1976d2', marginBottom: '10px' }}>Example sentence:</p>
                    <p style={{ fontSize: '18px', color: '#333' }}>{words[index].example}</p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' }}>
                  <button className="check-button" disabled={true}>
                    ✓ Check
                  </button>
                  <button className="check-button" disabled={true}>
                    ↻ Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="quiz-footer" style={{ marginTop: 'auto' }}>
          <img src="/footer.png" alt="Footer" />
        </footer>
      </div>
    </div>
  );
};

export default NounL9;