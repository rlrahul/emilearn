import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import CameraWidget from './common/CameraWidget';
import ScoreBoard from './common/ScoreBoard';

const QuizTwoUpdated = () => {
  // --- Static Content (First Question) ---
  const currentQuestionIndex = 0;
  const question = {
    id: 'a',
    topic: 'About Shoes',
    options: [
      { id: 'a1', text: 'do you have your shoes', type: 'question' },
      { id: 'a2', text: 'i am wearing my shoes', type: 'statement' },
      { id: 'a3', text: 'put on your shoes', type: 'command' }
    ]
  };

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'Comic Neue', sans-serif" }}>
      <style>{`
         @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
         @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
         @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
         .image-row { position: relative; top: 16vh; left: -35vh; display: flex; justify-content: flex-start; width: calc(100% + 40px); margin-left: -20px; }
         .underscore-img { width: 230px; height: 345px; position: absolute; top: 0; margin-left: 25%; margin-top: 50%; z-index: 2; padding-top: 35px; }
         .bear-img { width: 490px; height: 475px; left: 30px; margin-left: 25%; position: absolute; margin-top: 25px; z-index: 3; padding-top: 10px; }
         .quiz-task { margin-left: 10px; margin-right: 0; margin-top: 55px; text-align: left; font-size: 56px; font-family: 'Comic Neue', sans-serif; padding: 0 40px; box-sizing: border-box; }
         .option-card { cursor: pointer; padding: 1rem 1.5rem; border-radius: 12px; border: 3px solid #e0e0e0; background: #fff; transition: all 0.3s ease; margin-bottom: 12px; font-size: 24px; font-weight: 500; }
         .option-card:hover { border-color: #4DB9DE; background: #f8f9fa; }
         .option-card.selected { border-color: #4DB9DE; background: #e3f2fd; }
         .option-card.correct { border-color: #28a745; background: #d4edda; color: #155724; }
         .option-card.incorrect { border-color: #dc3545; background: #f8d7da; color: #721c24; }
         .topic-badge { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 20px; border-radius: 20px; font-size: 20px; font-weight: 600; display: inline-block; margin-bottom: 20px; }
         .camera-widget { position: absolute; top: 260px; left: 120px; z-index: 100; width: 296px; height: 182px; }
         .camera-frame { width: 100%; height: 100%; border-radius: 15px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3); position: relative; }
         .camera-video { width: 100%; height: 100%; object-fit: cover; }
         .camera-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background-color: #2a2a2a; color: #fff; }
         .camera-icon { font-size: 40px; }
         .camera-controls { position: absolute; bottom: 8px; right: 89px; display: flex; gap: 6px; }
         .camera-control-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background-color: rgba(255, 255, 255, 0.95); display: flex; align-items: center; justify-content: center; cursor: pointer; }
         .scoreboard-card { min-width: 140px; margin-top: 10px; border-radius: 1rem; opacity: 0.97; background: linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)); }
         
         /* Task Text Fluid Typography */
         .task-heading {
           font-size: clamp(20px, 2.5vw, 32px);
           text-align: left;
         }
         .task-instruction {
           font-size: clamp(16px, 2vw, 26px);
           margin-top: -10px;
           text-align: left;
         }

         /* --- RESPONSIVE OVERRIDES (LAPTOP & BELOW) --- */
         @media screen and (max-width: 1600px) {
           .quiz-task {
              font-size: clamp(24px, 4vw, 48px) !important;
              margin-top: clamp(20px, 5vh, 55px) !important;
           }
           .quiz-task p {
              font-size: clamp(20px, 3.5vw, 40px) !important;
           }
           
           .image-row {
             position: absolute !important;
             top: 350px !important;
             left: 80px !important;
             width: auto !important;
             justify-content: flex-start !important;
             height: auto !important; 
             transform: scale(1.30);
             transform-origin: top left;
           }
           
           .bear-img {
             width: 300px !important;
             height: 290px !important;
             left: 20px !important;
             margin-left: 0 !important;
             margin-top: 0 !important;
             top: 78px !important;
             position: absolute !important;
             padding-top: 0 !important;
           }
           
           .underscore-img {
             width: 150px !important;
             height: 240px !important;
             left: 0px !important;
             margin-left: 0 !important;
             margin-top: 0 !important;
             top: 100px !important;
             position: absolute !important;
             padding-top: 35px !important;
           }
           
           .quiz-footer {
             margin-top: auto !important;
           }
           
           main.container-fluid {
              min-height: 100vh !important;
           }
         }

         /* Intermediate Step to prevent overlap at low desktop widths */
         @media screen and (max-width: 1300px) {
           .image-row { 
             transform: scale(0.95) !important; 
             left: 80px !important;
             top: 320px !important;
           }
         }

         /* RESPONSIVE PORT */
         @media screen and (max-width: 1000px) {
           .image-row { transform: scale(0.8) !important; }
         }

         @media screen and (max-width: 768px) {
           /* Center Image Row Block */
           .image-row {
             position: relative !important;
             width: 350px !important;
             height: 350px !important;
             margin: 0 auto !important;
             top: 0 !important;
             left: 10% !important;
             left: auto !important;
             right: auto !important;
             right: auto !important;
             transform: scale(0.7) !important;
           }
           
           /* Align Images inside Image Row */
           .underscore-img {
             margin-top: 50px !important; /* Bring up from 50% */
             width: 180px !important;
             height: 290px !important;
             left: 40px !important; /* Adjust horizontal pos */
             margin-left: 0 !important;
             padding-top: 35px !important;
           }
           .bear-img {
              margin-top: 20px !important;
              width: 400px !important;
              height: 380px !important; 
              left: 20px !important;
              margin-left: 10% !important;
           }

           /* Full Width Centered Quiz Task */
           .quiz-task {
             margin-top: 20px !important;
             margin-left: 0 !important;
             margin-right: 0 !important;
             width: 100% !important;
             text-align: center !important;
             padding: 0 15px !important;
           }
           .quiz-task p { text-align: center !important; }
         }
        `}</style>

      <main className="container-fluid bg-light py-3 min-vh-100 d-flex flex-column position-relative">
        <Header />
        <div className="position-relative w-100 mb-1" style={{ height: 'auto', }}>
          <div className="camera-widget">
            <div className="camera-frame">
              <div className="camera-placeholder"><div className="camera-icon">📹</div></div>
              <div className="camera-controls">
                <button className="camera-control-btn video-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <img src="/commandspro/ACTIVITY 4.svg" alt="Header" className="img-fluid w-100" style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }} />
          <CameraWidget />
          <ScoreBoard correctCount={0} wrongCount={0} />
        </div>

        <div className="container">
          <div className="row">
            <div className="col-lg-1 col-md-1 d-none d-md-block"></div>
            <div className="col-lg-2 col-md-2 col-sm-12 col-12 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/nouns/commands_.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>
            <div className="col-lg-8 col-md-8 col-sm-12 col-12">
              <div className="quiz-task">
                <p style={{ textAlign: 'left', fontSize: '32px' }}><strong>Find the Command + Add Punctuation</strong></p>
                <p style={{ textAlign: 'left', fontSize: '26px', marginTop: '-10px' }}>
                  Each question has 3 sentences. One is a command, one is a statement, and one is a question.
                  <br />
                  <span style={{ color: '#4DB9DE', fontWeight: 'bold' }}>✅ Tap or choose the command</span>
                </p>
                <div className="container mt-4">
                  <div className="card-body">
                    <div className="text-center mb-3"><span className="topic-badge">🔹 {currentQuestionIndex + 1}. {question.topic}</span></div>
                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                      {question.options.map((option, index) => {
                        const labels = ['a', 'b', 'c'];
                        return (
                          <div key={option.id} className="option-card">
                            <span className="option-label">{labels[index]}) </span>{option.text}
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-center mt-4">
                      <button className="btn btn-success" style={{ fontSize: '23px', padding: '10px 30px', cursor: 'not-allowed', opacity: 0.7 }} disabled>Check Answer</button>
                    </div>
                  </div>
                </div>
                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <div className="word-box-wrapper">
                    <div className="d-flex justify-content-end align-items-center gap-4 mt-5 button-wrapper">
                      <button className="btn btn-outline-danger" style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', fontSize: '15px', padding: '16px 25px', borderRadius: '6px', opacity: 0.5, cursor: 'not-allowed' }} disabled>TRY AGAIN</button>
                      <button className="btn" style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', backgroundColor: '#4DB9DE', fontSize: '15px', padding: '16px 25px', borderRadius: '6px', opacity: 0.5, cursor: 'not-allowed' }} disabled>
                        NEXT QUESTION
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <footer className="quiz-footer" style={{ width: '100%', position: 'relative', bottom: 0, left: 0, marginTop: '10%', padding: 0, lineHeight: 0, zIndex: 5, height: '180px', overflow: 'hidden' }}>
          <img src="/footer.png" alt="Footer" className="img-fluid" style={{ height: '100%', width: '100%', objectFit: 'cover', margin: 0, padding: 10, display: 'block' }} />
        </footer>
      </main>
    </div>
  );
};

export default QuizTwoUpdated;