import React from "react";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const STATEMENTS_BG_IMG1 = '/activity_2/game_background2.mp4';

const QuizPageTwo = () => {
 
  const showIntro = false;
  const showIntroVideo = false;
  const showLevel2Button = false;
  const isDroppedOnSledge2 = false;
  const isDroppedOnSledge3 = false;
  const isBallDropped = false;
  const isCastleDropped = false;
  const isGirlDropped = false;
  const isPlaygroundDropped = false;
  const isFlowerDropped = false;
  const isBirdDropped = false;
  const isDoctorDropped = false;
  const isFarmerDropped = false;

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

          .sledge-label {
            margin-top: -32px;
            display: inline-block;
            background: linear-gradient(135deg, #9D242C, #9D242C);
            color: white;
            padding: 5px 30px;
            border-radius: 27px;
            font-size: 15px;
            font-weight: bold;
            font-family: 'Comic Neue', sans-serif;
            box-shadow: 0 6px 12px rgba(0,0,0,0.2);
            border: 3px solid #333;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-left:12px;
          }

          .top-45 {
            top: 10%;
          }
        `}
      </style>

      <main className="container-fluid p-0">
        <Header />

        <div className="col-lg-12 col-md-12 col-sm-6 col-xs-6 position-fixed top-0 start-0 w-100 h-100 overflow-hidden">
          <video
            src={STATEMENTS_BG_IMG1}
            className="w-100 h-100"
            style={{ objectFit: 'cover' }}
            autoPlay
            muted
            loop
            playsInline
          ></video>

          {showLevel2Button && (
            <button
              className="position-fixed top-45 start-50 translate-middle-x bg-warning text-dark py-3 px-4 fs-1 fw-bold border border-warning shadow"
              style={{ zIndex: 2, borderRadius: '10px', fontFamily: 'Comic Neue, sans-serif', cursor: 'not-allowed' }}
              disabled={true}
            >
              NEXT CHALLENGE
            </button>
          )}

          {/* First draggable item - table */}
          {!isDroppedOnSledge3 && (
            <div className="position-absolute top-45 start-50 translate-middle-x">
              <div style={{ position: 'relative', display: 'inline-block', cursor: 'not-allowed' }}>
                <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '48%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: '30px',
                  fontWeight: 'bold',
                  color: 'white',
                  textAlign: 'center',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
                }}>
                  table
                </div>
              </div>
            </div>
          )}

          <div className="position-absolute top-0 start-50 translate-middle-x" style={{ zIndex: 1, marginTop: '560px' }}>
            <div className="d-flex flex-column align-items-center">
              <div className="d-flex justify-content-center gap-3">
                {/* Sledge 1 - PERSON */}
                <div>
                  <div className="sledge-container">
                    <img src="/activity_2/sledge 1.png" alt="Sledge 1" style={{ width: '390px' }} />
                    <img src="/woodencrate.jpg" alt="teacher 1" style={{ marginLeft: '28%', marginTop: '-98%', width: '40%', height: '117px' }} />
                    <div style={{
                      position: 'absolute',
                      top: '24%',
                      left: '48%',
                      transform: 'translate(-50%, -50%)',
                      fontSize: '30px',
                      fontWeight: 'bold',
                      color: 'white',
                      textAlign: 'center',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                    }}>
                      teacher
                    </div>
                  </div>
                </div>

                {/* Sledge 2 - PLACE */}
                <div>
                  <div className="sledge-container">
                    <img src="/activity_2/sledge 2.png" alt="Sledge 2" style={{ width: '390px' }} />
                  </div>
                </div>

                {/* Sledge 3 - THING */}
                <div>
                  <div className="sledge-container">
                    <img src="/activity_2/sledge 3.png" alt="Sledge 3" style={{ width: '390px' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizPageTwo;