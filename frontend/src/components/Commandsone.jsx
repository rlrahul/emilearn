import React from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import Header from './Header';

const Commandsone = () => {

   
    const commands = [
        { id: '1', text: "Brush your teeth.", audio: '/Brush1.mp3' },
        { id: '2', text: "Close the door.", audio: '/close1.mp3' },
        { id: '3', text: "Feed the dog.", audio: '/Feed1.mp3' },
        { id: '4', text: "Stop running!", audio: '/Stop1.mp3' },
        { id: '5', text: "Tie your shoes.", audio: '/Tie1.mp3' },
    ];

    const images = [
        { id: '3', label: "", src: "/feed.jpg" },
        { id: '2', label: "", src: "/close.jpg" },
        { id: '5', label: "", src: "/tie.jpg" },
        { id: '4', label: "", src: "/running.jpg" },
        { id: '1', label: "", src: "/brushing.jpg" }
    ];

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                background: 'rgb(255 255 255)',
                fontFamily: "'Comic Neue', sans-serif",
            }}
        >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');
                .image-row {
                  position: relative;
                  top: 5vh;
                  left: -20vh;
                  display: flex;
                  justify-content: flex-start;
                  width: calc(100% + 40px);
                  margin-left: -20px;
                }
                .underscore-img {
                  width: 230px;
                  height: 371px;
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
                  margin-top: 121px;
                  text-align:left;
                  font-size: 48px;
                  font-family: 'Comic Neue', sans-serif;
                  padding: 0 40px;
                  box-sizing: border-box;
                }
                .scoreboard-card {
                  min-width: 140px;
                  margin-top: 10px;
                  border-radius: 1rem;
                  opacity: 0.97;
                  background: linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58));
                }
                @media (max-width: 1200px) {
                  .quiz-task { font-size: 32px !important; margin-top: 40px !important; padding: 0 10px !important; }
                }
                @media (max-width: 768px) {
                  .bear-img, .underscore-img { display: none !important; }
                  .quiz-task { font-size: 22px !important; margin-top: 20px !important; }
                }
                @media (max-width: 576px) {
                  .scoreboard-card { min-width: 120px !important; }
                }
                @media (max-width: 480px) {
                  .scoreboard-card { min-width: 100px !important; }
                }
            `}</style>
            <Header />
            {/* Banner */}
            <div className="position-relative w-100 mb-1" style={{ height: 'auto', overflow: 'hidden' }}>
                <img
                    src="/nouns/commandsone.svg"
                    alt="Header Background"
                    className="img-fluid w-100"
                    style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
                />
            </div>

            {/* Heading and Scoreboard Row */}
            <div className="w-100 d-flex align-items-center justify-content-between px-3" style={{ marginTop: '0px', marginBottom: '10px' }}>
                {/* Heading on the left */}
                <div className="d-flex justify-content-center" style={{ flex: 1, marginLeft: '22%' }}>
                    <h3 className="fw-bold text-dark mb-0 text-center" style={{
                        fontSize: 'clamp(16px, 2.5vw, 28px)',
                        maxWidth: '600px',
                        lineHeight: '1.3'
                    }}>
                        Read the words and match them to the correct picture. Click the word, then click the picture.
                    </h3>
                </div>

                {/* Scoreboard on the right */}
                <div
                    className="shadow border-0 d-flex flex-column align-items-center justify-content-start"
                    style={{
                        minWidth: 180,
                        background: '#BAEBFF',
                        borderRadius: '0 0 2.5rem 2.5rem', // sharp top corners, rounded bottom corners
                        opacity: 0.97,
                        padding: '14px 18px',
                        minHeight: '180px',
                        marginRight: '1%',
                        flexShrink: 0
                    }}
                >
                    {/* CORRECT */}
                    <div className="w-100 d-flex flex-column align-items-center" style={{ marginTop: '15%' }}>
                        <div
                            style={{
                                fontSize: '0.95rem',
                                letterSpacing: '1px',
                                textTransform: 'uppercase',
                                color: '#1E3B4A',
                                fontWeight: 800
                            }}
                        >
                            CORRECT
                        </div>

                        {/* small green number, like in the mock */}
                        <div
                            style={{
                                marginTop: 6,
                                fontSize: '1.05rem',
                                fontWeight: 700,
                                color: '#00C853',
                                lineHeight: 1
                            }}
                        >
                            0
                        </div>
                    </div>

                    {/* thin divider */}
                    <div
                        className="w-100"
                        style={{
                            height: 1,
                            background: '#A8D7E7',
                            opacity: 0.8,
                            margin: '12px 0'
                        }}
                    />

                    {/* WRONG */}
                    <div className="w-100 d-flex flex-column align-items-center">
                        <div
                            style={{
                                fontSize: '0.95rem',
                                letterSpacing: '1px',
                                textTransform: 'uppercase',
                                color: '#1E3B4A',
                                fontWeight: 800
                            }}
                        >
                            WRONG
                        </div>

                        {/* small red number, like in the mock */}
                        <div
                            style={{
                                marginTop: 6,
                                fontSize: '1.05rem',
                                fontWeight: 700,
                                color: '#FF3B30',
                                lineHeight: 1
                            }}
                        >
                            0
                        </div>
                    </div>
                </div>
            </div>
            {/* Main Content */}
            <main className="flex-grow-1 bg-white">
                <div className="container-lg py-4">
                    <div className="text-center mb-5 px-3">
                    </div>
                    <div
                        className="position-relative d-flex justify-content-between align-items-start px-4"
                        style={{ minHeight: '500px' }}
                    >
                        {/* No SVG for static mode */}

                        {/* LEFT COLUMN */}
                        <div className="d-flex justify-content-center align-items-end" style={{ width: '260px', marginRight: '20px' }}>
                            <div className="position-relative" style={{ width: '260px', height: '300px' }}>
                                <img
                                    src="/__.png"
                                    alt="Question Mark"
                                    className="position-absolute underscore-img"
                                    style={{
                                        width: '230px',
                                        height: '371px',
                                        position: 'absolute',
                                        top: 0,
                                        marginTop: '85px',
                                        marginLeft: '-70px',
                                        zIndex: 2,
                                        paddingTop: '35px',
                                        left: undefined,
                                        transform: undefined
                                    }}
                                />
                                <img
                                    src={'/bear.png'}
                                    alt="Bear"
                                    className="position-absolute bear-img"
                                    style={{
                                        width: '490px',
                                        height: '475px',
                                        left: '30px',
                                        position: 'absolute',
                                        marginTop: '25px',
                                        zIndex: 3,
                                        paddingTop: '10px',
                                        top: undefined,
                                        marginLeft: '-69px',
                                        transform: undefined
                                    }}
                                />
                            </div>
                        </div>
                        {/* RIGHT COLUMN */}
                        <div className="d-flex flex-grow-1 justify-content-around" style={{ gap: '10px' }}>
                            <div className="pe-2" style={{ width: '350px' }}>
                                <div className="d-flex flex-column gap-5">
                                    {commands.map((item) => (
                                        <div
                                            key={item.id}
                                            className="d-flex align-items-center gap-2"
                                            style={{
                                                animation: 'none'
                                            }}
                                        >
                                            <span className="d-flex align-items-center justify-content-center fw-bold rounded-circle"
                                                style={{
                                                    background: 'rgba(99, 102, 241, 0.15)',
                                                    color: '#6366f1',
                                                    width: '36px',
                                                    height: '36px',
                                                    fontSize: '16px'
                                                }}>
                                                {item.id}
                                            </span>
                                            <button
                                                className={`d-flex align-items-center justify-content-between flex-grow-1 border-0 rounded-4 py-3 px-4 fw-bold bg-white`}
                                                style={{
                                                    fontSize: '22px',
                                                    height: '100px',
                                                    minHeight: '44px',
                                                    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                                                    color: '#2c3e50',
                                                    opacity: 1,
                                                    border: `2px solid #e9ecef`,
                                                    transition: 'all 0.3s ease'
                                                }}
                                                disabled={true}
                                            >
                                                <span className="text-start">{item.text}</span>
                                                <button
                                                    className="fs-5 ms-3 bg-transparent border-0"
                                                    disabled={true}
                                                    style={{ cursor: 'default' }}
                                                >
                                                    🔊
                                                </button>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="d-flex flex-column justify-content-center gap-3" style={{ width: '80px' }}>
                                {images.map((img) => (
                                    <div
                                        key={img.id}
                                        style={{
                                            animation: 'none'
                                        }}
                                    >
                                        <button
                                            className={`d-flex align-items-center justify-content-center border-0 rounded-4 bg-white`}
                                            style={{
                                                width: '119px',
                                                height: '120px',
                                                boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                                                border: `2px solid #e9ecef`,
                                                transition: 'all 0.3s ease',
                                                opacity: 1,
                                                padding: '4px'
                                            }}
                                            disabled={true}
                                        >
                                            <img
                                                src={img.src}
                                                alt={img.label}
                                                style={{
                                                    width: '150px',
                                                    height: '120px',
                                                    objectFit: 'contain',
                                                    display: 'block'
                                                }}
                                            />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <div className="d-flex justify-content-center align-items-center gap-4 mt-4 button-wrapper">
                <button
                    className="btn btn-outline-danger"
                    style={{
                        fontFamily: "'Sen', sans-serif",
                        fontWeight: 800,
                        color: 'black',
                        fontSize: '15px',
                        padding: '14.1px 25px',
                        borderRadius: '6px',
                        transition: 'background-color 0.3s ease',
                        marginTop: '23.1px'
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
                        marginTop: '20px',
                        transition: 'background-color 0.3s ease',
                        cursor: 'not-allowed',
                        backgroundColor: '#0AAAE1',
                    }}
                    disabled={true}
                >
                    NEXT QUESTION
                </button>
            </div>
            <footer className="quiz-footer" style={{
                width: '100%',
                position: 'relative',
                bottom: 0,
                left: 0,
                marginTop: '75px',
                padding: 0,
                lineHeight: 0,
                zIndex: 5,
                height: '180px',
                overflow: 'hidden'
            }}>
                <img
                    src="/footer.png"
                    alt="Footer"
                    className="img-fluid"
                    style={{
                        height: '100%',
                        width: '100%',
                        objectFit: 'cover',
                        margin: 0,
                        padding: 0,
                        display: 'block'
                    }}
                />
            </footer>
        </div>
    );
};

export default Commandsone;
