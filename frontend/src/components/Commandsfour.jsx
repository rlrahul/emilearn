import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import Header from './Header';
import CameraWidget from './common/CameraWidget';
import ScoreBoard from './common/ScoreBoard';

const Commandsfour = () => {
  // --- Static Content (Example Mode for Initial Display) ---
  // Using the "Show Example" state visually, but statically.
  // Or should I show the first question? 
  // The previous pages showed the first question. Let's show the first question state as if the example has passed.
  // Actually, let's stick to the initial visual state which is usually the Example in this file.
  // However, for consistency with other pages which show "Question 1", I might show the first question.
  // But wait, the file defaults `showExample` to true. So the initial render IS the example.
  // Let's render the Example state as the static UI.

  const showExample = true;
  const exampleAnswer = ''; // Initially empty in original code until timer.

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap" rel="stylesheet" />
      <style>{`
        * { font-family: 'Comic Neue', cursive; }
        .scoreboard-card { min-width: 140px; margin-top: 10px; border-radius: 1rem; opacity: 0.97; background: linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)); }
        
        /* Desktop Layout - Reverted Image Row */
        .image-row { position: relative; top: 26vh; left: -35vh; display: flex; justify-content: flex-start; width: calc(100% + 40px); margin-left: -20px; }
        .underscore-img { width: 230px; height: 371px; position: absolute; top: 0; margin-top: -6rem; z-index: 2; padding-top: 35px; }
        .bear-img { width: 490px; height: 475px; left:30px; position: absolute; margin-top:-10rem; z-index: 3; padding-top: 10px; }

        .camera-widget { position: absolute; top: 260px; left: 120px; z-index: 100; width: 296px; height: 182px; }
        .camera-frame { width: 100%; height: 100%; border-radius: 15px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3); position: relative; }
        .camera-video { width: 100%; height: 100%; object-fit: cover; }
        .camera-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background-color: #2a2a2a; color: #fff; }
        .camera-icon { font-size: 40px; }
        .camera-controls { position: absolute; bottom: 8px; right: 89px; display: flex; gap: 6px; }
        .camera-control-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background-color: rgba(255, 255, 255, 0.95); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        
        .content-editable-input { font-family: 'Comic Neue', sans-serif; font-size: 1.5rem; min-height: 58px; border: 1px solid #ced4da; border-radius: 0.375rem; padding: 0.75rem 0.75rem; background-color: white; outline: none; line-height: 1.5; overflow: auto; white-space: pre-wrap; word-break: break-word; width: 100%; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
        .content-editable-input:focus { border-color: #86b7fe; box-shadow: 0 0 0 0.25rem rgba(13,110,253,.25); }
        .content-editable-input[contentEditable="false"] { background-color: #e9ecef; cursor: not-allowed; }
        .content-editable-input.error { border-color: #dc3545; }

        /* Typography */
        .instruction-heading { font-size: clamp(24px, 2.5vw, 36px); color: black; text-align: center; margin-bottom: 20px; }
        .instruction-sub { font-size: clamp(18px, 2vw, 24px); color: #555; }
        
        /* Grid Adjustments */
        .question-img { max-height: 300px; width: auto; object-fit: contain; }

        @media (max-width: 1400px) {
            .camera-widget { width: 220px; height: 135px; top: 220px; left: 60px; }
        }
        
        .quiz-task { margin-left: 10px; margin-right: 0; margin-top: 55px; text-align: left; font-size: 56px; font-family: 'Comic Neue', sans-serif; padding: 0 40px; box-sizing: border-box; }

        /* --- RESPONSIVE OVERRIDES (LAPTOP & BELOW) --- */
        @media screen and (max-width: 1600px) {
          .instruction-heading {
             font-size: clamp(24px, 4vw, 48px) !important;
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

          .camera-widget { width: 220px; height: 135px; top: 220px; left: 60px; }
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
            margin: 0 auto 0px auto !important;
            top: 0 !important;
            left: auto !important;
            right: auto !important;
            transform: scale(0.7) !important;
            justify-content: center !important;
          }
          
          /* Align Images inside Image Row */
          .underscore-img {
            margin-top: 50px !important; /* Bring up from 50% */
            width: 180px !important;
            height: 290px !important;
            left: 40px !important; /* Adjust horizontal pos */
            margin-left: 0 !important;
            padding-top: 35px !important;
            position: absolute !important;
            transform: none !important;
          }
          .bear-img {
             margin-top: 20px !important;
             width: 400px !important;
             height: 380px !important; 
             left: 20px !important;
             margin-left: 0 !important;
             position: absolute !important;
             transform: none !important;
          }

          
          .instruction-heading { font-size: 20px !important; margin-top: 0px; }
          
          /* Adjust Grid - Bootstrap usually handles this but we ensure full width */
          .col-lg-8, .col-lg-3, .col-lg-1, .col-lg-2 {
             width: 100% !important;
             margin-left: 0 !important;
             padding: 0 15px !important;
          }
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header />

        <div className="w-100 position-relative">
          <img src="/commandspro/ACTIVITY 5.svg" alt="Header" className="img-fluid w-100" />
          <CameraWidget />
          <ScoreBoard correctCount={0} wrongCount={0} />
        </div>

        <div className="container py-5" style={{ flexGrow: 1 }}>
          <div className="row">
            <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
            <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
              <div className="image-row text-center">
                <img src="/__.png" alt="Underscore" className="underscore-img" />
                <img src='/bear.png' alt="Bear" className="bear-img" />
              </div>
            </div>
            <div className="col-lg-8 col-md-8 col-sm-12">
              <div className="quiz-task">
                <div className="text-center" style={{ marginBottom: '20px' }}>
                  <h5 className="instruction-heading">
                    Look at each picture. Write a command to match what is happening.
                    <br />
                    <span className="instruction-sub"><strong>Start with a capital letter and end with a full stop or exclamation mark.</strong></span>
                  </h5>
                </div>

                {/* Static Example Display */}
                <>
                  <div className="mb-4 text-center">
                    <img src="/exampleimage.jpeg" alt="Example" className="img-fluid" style={{ maxHeight: '250px' }} />
                  </div>
                  <div className="mb-3 text-center">
                    <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '20px' }}>
                      Example:
                      <span
                        style={{
                          display: 'inline-block',
                          minWidth: '200px',
                          borderBottom: '3px solid #333',
                          margin: '0 10px',
                          padding: '5px 10px',
                          color: 'transparent', // Hidden as in initial state of old logic
                          fontWeight: 'bold',
                          fontSize: '1.5rem'
                        }}
                      >
                        {'\u00A0'}
                      </span>
                    </p>
                  </div>
                </>

              </div>{/* End quiz-task */}
            </div>
          </div>
        </div>

        <footer className="quiz-footer" style={{ width: '100%', marginTop: 'auto', marginBottom: 0, padding: 0 }}>
          <img src="/footer.png" alt="Footer" className="img-fluid" style={{ height: '100%', width: '100%', objectFit: 'fit', margin: 0, padding: 0, display: 'block', }} />
        </footer>
      </div>
    </>
  );
};

export default Commandsfour;