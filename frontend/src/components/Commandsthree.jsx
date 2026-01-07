import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import Header from "./Header";
import CameraWidget from './common/CameraWidget';
import ScoreBoard from './common/ScoreBoard';

const questions = [
  { id: 'c3_1', sentence: "Stand up.", type: "Command", audio: "/stand.mp3" },
  { id: 'c3_2', sentence: "The dog is barking.", type: "Statement", audio: "/dog.mp3" },
  { id: 'c3_3', sentence: "Pick up your bag.", type: "Command", audio: "/pick.mp3" },
  { id: 'c3_4', sentence: "She is reading a story.", type: "Statement", audio: "/she.mp3" },
  { id: 'c3_5', sentence: "Please pass me the pencil.", type: "Command", audio: "/pass.mp3" },
  { id: 'c3_6', sentence: "Tidy up your things before we leave.", type: "Command", audio: "/tidy.mp3" },
  { id: 'c3_7', sentence: "Remember to bring your homework tommorrow", type: "Command", audio: "/rem.mp3" },
  { id: 'c3_8', sentence: "He walks to school every morning.", type: "Statement", audio: "/he.mp3" },
];

const Commandsthree = () => {
 
  const current = 0;
  const feedbackStatus = "";
  const completed = false;
  const correctCount = 0;
  const wrongCount = 0;
  const introAudioPlaying = false;
  const isAudioPlaying = false;

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'Comic Neue', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
        .image-row { position: relative; top: 16vh; left: -35vh; display: flex; justify-content: flex-start; width: calc(100% + 40px); margin-left: -20px; }
        .underscore-img { width: 230px; height: 371px; position: absolute; top: 0; margin-top: 85px; z-index: 2; padding-top: 35px; }
        .bear-img { width: 490px; height: 475px; left:30px; position: absolute; margin-top:25px; z-index: 3; padding-top: 10px; }
        .camera-widget { position: absolute; top: 260px; left: 120px; z-index: 100; width: 296px; height: 182px; }
        .camera-frame { width: 100%; height: 100%; border-radius: 15px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3); position: relative; }
        .camera-video { width: 100%; height: 100%; object-fit: cover; }
        .camera-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background-color: #2a2a2a; color: #fff; }
        .camera-icon { font-size: 40px; }
        .camera-controls { position: absolute; bottom: 8px; right: 89px; display: flex; gap: 6px; }
        .camera-control-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background-color: rgba(255, 255, 255, 0.95); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .scoreboard-card { min-width: 140px; margin-top: 10px; border-radius: 1rem; opacity: 0.97; background: linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)); }
        
        /* Ensure quiz task and buttons are clickable (above images) */
        .quiz-task, .word-box {
          position: relative;
          z-index: 50 !important;
        }

        /* --- RESPONSIVE OVERRIDES (Mirrored from noun4/commandpagetwo) --- */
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
             .col-lg-1, .col-lg-2[class*="d-none"] {
                display: none !important;
             }
             .col-lg-2, .col-md-2, .col-sm-4, .col-xs-4,
             .col-lg-7, .col-md-7, .col-sm-7, .col-xs-7,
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
                margin-top: 20px !important; /* Override inline 123px */
                margin-left: 0 !important;
                padding: 0 10px; /* Reduced padding to maximize width */
                text-align: center !important;
                font-size: 24px !important;
                width: 100% !important;
             }
             .quiz-task p {
                text-align: center !important;
                font-size: 24px !important;
                width: 100% !important; /* Override 133% */
                display: block !important; /* Reset flex */
             }
             .quiz-task > div {
                width: 100% !important; /* Override 130% on wrapper div */
                display: block !important;
             }
             .word-box {
                margin-left: 0 !important;
                width: 100% !important;
                padding: 20px !important;
             }
             
             /* Center Align Buttons */
             .button-wrapper {
                justify-content: center !important;
                margin-right: 0 !important;
                width: 100% !important;
             }

             /* Answer Buttons Alignment */
             .answer-buttons-row {
                display: flex !important;
                flex-direction: row !important;
                justify-content: center !important;
                flex-wrap: wrap !important;
                width: 100% !important;
             }
             .answer-buttons-row .col-6 {
                width: auto !important;
                flex: 0 0 auto !important;
                margin: 0 5px !important;
             }
             .answer-buttons-row .btn {
                width: auto !important; /* Override w-75 to fit content spread */
                min-width: 140px; /* Ensure good click area */
             }
             
             .quiz-footer {
                height: 120px !important;
                margin-top: 5% !important;
             }

             /* Button Resizing */
             .btn {
                font-size: 16px !important;
                padding: 10px 15px !important;
             }
          }
          
          /* Mobile Tweaks (< 576px) */
          @media screen and (max-width: 576px) {
             .image-row {
                height: 220px;
                top: 60px;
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
                margin-top: 30px !important; /* Reduced from 80px */
             }
             
             .quiz-footer {
                height: 80px !important;
                margin-top: 10% !important;
             }

             .btn {
                font-size: 14px !important;
                padding: 8px 12px !important;
                margin-top: 10px !important; 
             }
          }
       `}</style>
      <main className="container-fluid bg-light py-2 min-vh-100 d-flex flex-column">
        <Header />
        <div className="position-relative w-100 mb-1" style={{ height: 'auto', }}>
          <img src="/commandspro/ACTIVITY 2.svg" alt="Header Background" className="img-fluid w-100" style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }} />
          <CameraWidget />
          <ScoreBoard correctCount={correctCount} wrongCount={wrongCount} />
        </div>

        <div className="container">
          <div className="row">
            <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
            <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/__.png" alt="Underscore" className="underscore-img" />
                <img src="/bear.png" alt="Bear" className="bear-img" />
              </div>
            </div>
            <div className="col-lg-7 col-md-7 col-sm-7 col-xs-7">
              <div className="quiz-task" style={{ marginLeft: '10px', marginTop: '123px', textAlign: 'left', fontSize: '48px', padding: '0 40px' }}>
                <p style={{ width: '133%', display: 'flex', justifyContent: 'center', gap: '14px' }}>
                  Is it a <span style={{ border: '3px solid #FFBF00', borderRadius: '40px', padding: '2px 6px', display: 'inline-block' }}><strong>command</strong></span> or a <span style={{ border: '3px solid #FFBF00', borderRadius: '40px', padding: '2px 6px', display: 'inline-block' }}><strong>statement</strong></span>?
                </p>
                <div style={{ width: '130%', display: 'flex', justifyContent: 'center' }}>
                  <div className="word-box-wrapper">
                    <div className="word-box" style={{ width: '800px', marginLeft: '150px', fontWeight: 'bolder', padding: '80px' }}>
                      <div className="d-flex align-items-center " style={{ justifyContent: 'center' }}>
                        <h4 className="fw-bold mb-0 me-2" style={{ fontSize: '2rem' }}>{questions[current].sentence}</h4>
                        <button className="btn btn-link p-0" disabled={true}><i className="bi bi-volume-up fs-2"></i></button>
                      </div>
                      {feedbackStatus && (<div className={`mb-3 feedback-message ${feedbackStatus.startsWith("✅") ? "success" : "error"}`} style={{ fontSize: '32px', fontWeight: 'bold', margin: '20px 0', textAlign: 'center', padding: '20px', borderRadius: '20px', color: feedbackStatus.startsWith("✅") ? '#4caf50' : '#f44336' }}>{feedbackStatus}</div>)}
                      <div className="row text-center answer-buttons-row" style={{ marginTop: '20px' }}>
                        <div className="col-6 mb-2">
                          <button className="btn w-75 py-2 fs-5 fw-bold" style={{ fontSize: '1.3rem', borderRadius: '12px', backgroundColor: 'blue', borderColor: '#4235EB', color: 'white' }} disabled={true}>Command</button>
                        </div>
                        <div className="col-6 mb-2">
                          <button className="btn w-75 py-2 fs-5 fw-bold" style={{ fontSize: '1.3rem', borderRadius: '12px', backgroundColor: 'green', borderColor: '#4235EB', color: 'white' }} disabled={true}>Statement</button>
                        </div>
                      </div>
                      <div className="d-flex justify-content-end align-items-center gap-4 mt-2 button-wrapper" style={{ marginRight: '22%', display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '20px' }}>
                        <button className="btn btn-outline-danger" style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', fontSize: '15px', padding: '14.1px 25px', borderRadius: '6px', marginTop: '23.1px' }} disabled={true}>TRY AGAIN</button>
                        <button className="btn" style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', fontSize: '15px', padding: '16px 25px', borderRadius: '6px', marginTop: '20px', backgroundColor: '#0AAAE1', cursor: 'not-allowed' }} disabled={true}>NEXT QUESTION</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <footer className="quiz-footer" style={{ width: '100%', position: 'relative', bottom: 0, left: 0, marginTop: '75px', zIndex: 5, height: '180px', overflow: 'hidden' }}>
          <img src="/footer.png" alt="Footer" className="img-fluid" style={{ height: '140%', width: '100%', objectFit: 'fit' }} />
        </footer>
      </main>
    </div>
  );
};

export default Commandsthree;