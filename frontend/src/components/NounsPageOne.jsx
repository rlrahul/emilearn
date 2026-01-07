import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import ScoreBoard from './common/ScoreBoard';
import 'bootstrap/dist/css/bootstrap.min.css';

const NounsPageOne = () => {
    // --- Refs for fluid scaling (Layout Logic Only) ---
    const imageRowRef = useRef(null);
    const bearImgRef = useRef(null);

    // --- Static Content ---
    const images = [
        { id: 'img3', emoji: '/nouns/bus.png', name: 'Bus' },
        { id: 'img1', emoji: '/nouns/apple.png', name: 'Apple' },
        { id: 'img5', emoji: '/nouns/playground.png', name: 'Playground' },
        { id: 'img2', emoji: '/nouns/bag.png', name: 'Bag' },
        { id: 'img4', emoji: '/nouns/dog.png', name: 'Dog' },
    ];

    const words = [
        { id: 'img1', word: 'apple' },
        { id: 'img2', word: 'bag' },
        { id: 'img3', word: 'bus' },
        { id: 'img4', word: 'dog' },
        { id: 'img5', word: 'playground' },
    ];

    // --- Scaling Logic (Preserved for UI Responsiveness) ---
    useEffect(() => {
        const handleResize = () => {
            if (!imageRowRef.current) return;
            const width = window.innerWidth;

            // Apply scaling to prevent overlap on screens > 576px
            if (width > 576) {
                const colFraction = 0.35;
                const targetColumnWidth = Math.min(width * colFraction, 560);
                const contentWidth = 560;
                const contentHeight = 500;
                const scale = Math.min(1, targetColumnWidth / contentWidth);

                imageRowRef.current.style.transform = `scale(${scale})`;
                imageRowRef.current.style.transformOrigin = 'top left';
                imageRowRef.current.style.width = `${contentWidth * scale}px`;
                imageRowRef.current.style.height = `${contentHeight * scale}px`;
            } else {
                imageRowRef.current.style.transform = '';
                imageRowRef.current.style.width = '';
                imageRowRef.current.style.height = '';
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div style={{
            backgroundColor: "white", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'Comic Neue', sans-serif", overflowX: "hidden", width: "100%"
        }}>
            <style>
                {`
                @import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
                
                /* --- Responsive Image Row (Matches QuizOne) --- */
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
                    left: 6%;
                }

                .bear-img {
                    width: 490px;
                    height: auto;
                    left: 41px;
                    position: absolute;
                    margin-top: 25px;
                    z-index: 3;
                    padding-top: 10px;
                    object-fit: contain;
                }

                /* --- Quiz Task & Word Box --- */
                .quiz-task {
                    text-align: left;
                    max-width: 100%;
                    font-size: clamp(24px, 3.5vw, 48px);
                    font-family: 'Comic Neue', sans-serif;
                    padding: 0 0px;
                    box-sizing: border-box;
                    margin-left: -7%;
                }

                .word-box-wrapper {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                .word-box {
                    width: 800px;
                    margin-top: 20px;
                    margin-right: 130px;
                    background-color: transparent;
                    padding: 10px;
                    box-sizing: border-box;
                }

                /* --- Matching Container Gap Responsiveness --- */
                .matching-container {
                     min-height: 500px; 
                     width: 90%; 
                     gap: 380px;
                     display: flex;
                     justify-content: space-between;
                     align-items: flex-start;
                     padding: 0 1.5rem;
                     margin-left: 5%;
                }

                @media (min-width: 1400px) { .word-box { width: 900px; } .matching-container { gap: 380px; } }
                @media (max-width: 1399px) and (min-width: 1200px) { .word-box { width: 700px; } .matching-container { gap: 200px; } }
                @media (max-width: 1199px) and (min-width: 992px) { .word-box { width: 600px; } .matching-container { gap: 30%; } }
                @media (max-width: 991px) and (min-width: 768px) { .word-box { width: 100%; } .matching-container { gap: 50%; } }
                @media (max-width: 767px) { .word-box { width: 100%; } .matching-container { gap: 20px; padding: 0; } }

                .word-button { 
                    border-radius: 12px; border: 2px solid rgb(192, 202, 209); background-color: white; 
                    cursor: pointer; font-size: 30px; font-weight: 900; font-family: 'Comic Neue', sans-serif;
                    padding: 6px 8px; transition: all 0.15s ease;
                    width: 100%;
                }
                .word-button:disabled { cursor: not-allowed; opacity: 0.7; }

                /* --- Fluid Buttons --- */
                .fluid-btn {
                    font-size: clamp(14px, 1.5vw, 18px) !important;
                    padding: clamp(10px, 1.5vw, 16px) clamp(16px, 2vw, 25px) !important;
                }

                /* --- Camera Widget --- */
                .camera-widget-container {
                    position: absolute;
                    top: 150%;
                    left: 10%;
                    z-index: 100;
                    width: clamp(120px, 15vw, 180px);
                    margin-top: -10px;
                    aspect-ratio: 4/3;
                    height: auto;
                }
                .camera-frame {
                    width: 150%; height: 120%;
                    border-radius: 15px;
                    box-shadow: 0 6px 20px rgba(0,0,0,0.3);
                    position: relative;
                    background: #f7f1f1ff;
                    overflow: hidden;
                }
                .camera-controls {
                    position: absolute; bottom: 5px; right: 85px; z-index: 102;
                }
                .camera-control-btn {
                     width: 24px; height: 24px; border-radius: 50%; border: none; background: white;
                     display: flex; align-items: center; justify-content: center; cursor: pointer;
                }

                /* --- Tablet & Responsive Overrides (Matching Reference) --- */
                @media screen and (max-width: 1200px) {
                    .quiz-task {
                        margin-left: 0;
                        font-size: clamp(20px, 4vw, 36px);
                        text-align: left;
                        padding-left: 15px; 
                        padding-right: 20px;
                    }
                    .col-lg-4 { width: 35% !important; max-width: 35%; }
                    .col-lg-8 { width: 65% !important; max-width: 65%; }

                    .image-row {
                        position: relative; top: 20vh; left: -2vw;
                        width: 560px; height: 500px; display: block; 
                        margin-left: -9vh; transform-origin: top left;
                    }
                    .underscore-img { width: 230px; height: 370px; top: 0; margin-top: 85px; left: 150px; }
                    .bear-img { width: 490px; height: 475px; left: 165px; top: 0; margin-top: 25px; }
                }

                /* --- Stacked Layout (Max Width 1000px) - Matching CommandPagethree Reference --- */
                @media screen and (max-width: 1000px) {
                    .col-lg-4, .col-lg-8, .col-md-4, .col-md-8, .col-sm-4, .col-sm-8 { width: 100% !important; max-width: 100%; }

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
                        transform: scale(0.8) !important;
                        display: block;
                    }

                    /* Align Images inside Image Row */
                    .underscore-img {
                        margin-top: 75px !important;
                        width: 180px !important;
                        height: 290px !important; 
                        left: 175px !important;
                        margin-left: 0 !important;
                        padding-top: 35px !important;
                    }
                    .bear-img {
                        margin-top: 20px !important;
                        width: 400px !important;
                        height: 380px !important;
                        left: 150px !important;
                        margin-left: 10% !important;
                    }

                    /* Full Width Centered Quiz Task */
                    .quiz-task {
                        margin-top: 20px !important;
                        margin-left: 0 !important; 
                        width: 100% !important;
                        text-align: center !important;
                        padding: 0 15px !important;
                    }
                    .quiz-task p { width: 100% !important; text-align: center !important; }
                    .matching-container { flex-direction: row; gap: 20px; justify-content: center; }
                    .word-box { width: 100%; margin-right: 0; }

                    /* Center Camera Widget */
                    .camera-widget-container {
                        left: 25% !important;
                        transform: translateX(-50%) !important;
                        top:200px !important;
                    }
                }

                /* LAPTOP FIX */
                @media screen and (min-width: 1201px) and (max-width: 1500px) {
                    .col-lg-4 { width: 35% !important; max-width: 35% !important; flex: 0 0 35% !important; }
                    .col-lg-8 { width: 65% !important; max-width: 65% !important; flex: 0 0 65% !important; }
                    .image-row { margin-left: 0 !important; margin-right: 0 !important; left: 0 !important; top: 15vh !important; }
                    .quiz-task { text-align: left !important; margin-left: 0 !important; }
                }

                /* Extra-large screens - increase bear and underscore sizes */
                @media screen and (min-width: 1500px) {
                    .bear-img { width: 560px; height: 505px; left: 25%; }
                    .underscore-img { width: 220px; height: auto; left: 25%; top:5%;}
                }
                `}
            </style>

            {/* Header Component - Always Visible */}
            <Header />

            <div className="position-relative w-100 mb-1" style={{ height: 'auto' }}>
                <img src="/7.svg" alt="Header Background" className="img-fluid w-100" style={{ objectFit: "cover", padding: "0px", height: 'auto', width: '100%' }} />

                {/* Camera Widget (Static UI) */}
                <div className="camera-widget-container">
                    <div className="camera-frame">
                        <div style={{ color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>📹</div>
                        <div className="camera-controls">
                            <button className="camera-control-btn">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" /></svg>
                            </button>
                        </div>
                    </div>
                </div>

                <ScoreBoard correctCount={0} wrongCount={0} />
            </div>

            <main className="container-fluid bg-white py-4 min-vh-100 d-flex flex-column">
                <div className="container">
                    <div className="row">
                        {/* Bear Column (Uses ref for scaling) */}
                        <div className="col-lg-4 col-md-4 col-sm-4 d-flex align-items-start justify-content-center">
                            <div className="image-row text-center" ref={imageRowRef}>
                                <img src="/_.png" alt="Underscore" className="underscore-img" />
                                <img ref={bearImgRef} src="/bear.png" alt="Bear" className="bear-img" />
                            </div>
                        </div>

                        {/* Task Column */}
                        <div className="col-lg-8 col-md-8 col-sm-8">
                            <div className="quiz-task">
                                <p style={{ fontSize: 'clamp(24px, 4vw, 38px)', width: '85%', fontWeight: 'bold', marginBottom: '20px' }}>
                                    Match the words with the correct pictures.
                                </p>

                                <div className="word-box-wrapper">
                                    <div className="word-box">
                                        {/* Matching Container */}
                                        <div className="matching-container position-relative">

                                            {/* Images Column */}
                                            <div className="d-flex flex-column justify-content-center gap-4 mt-3" style={{ flex: '0 0 auto', width: 'auto' }}>
                                                {images.map((img) => (
                                                    <div key={img.id}>
                                                        <button
                                                            className="word-button"
                                                            style={{
                                                                boxShadow: '0 3px 10px rgba(0,0,0,0.07)',
                                                                border: '2px solid #e9ecef',
                                                                padding: '6px'
                                                            }}
                                                        >
                                                            <img src={img.emoji} alt={img.name} style={{ width: 'clamp(36px, 6vw, 60px)', height: 'clamp(36px, 6vw, 60px)', objectFit: 'contain', display: 'block', pointerEvents: 'none' }} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Words Column */}
                                            <div className="d-flex flex-column mt-3" style={{ flex: 1, gap: '28px', alignItems: 'flex-end' }}>
                                                {words.map((item) => (
                                                    <div key={item.id} style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                                                        <button
                                                            className="word-button"
                                                            style={{
                                                                fontSize: 'clamp(14px, 2vw, 20px)', minHeight: 'clamp(48px, 8vw, 80px)',
                                                                boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                                                                color: '#2c3e50',
                                                                border: '2px solid #e9ecef',
                                                                padding: '12px',
                                                                maxWidth: '220px'
                                                            }}
                                                        >
                                                            <span className="text-start" style={{ fontSize: '28px' }}>{item.word}</span>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="d-flex justify-content-center gap-4 button-wrapper" style={{ marginRight: '20%' }}>
                                        <button
                                            className="btn btn-outline-danger fluid-btn"
                                            style={{
                                                fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', borderRadius: '6px',
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            TRY AGAIN
                                        </button>
                                        <button
                                            className="btn fluid-btn"
                                            style={{
                                                fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', borderRadius: '6px',
                                                backgroundColor: '#0AAAE1'
                                            }}
                                        >
                                            NEXT QUESTION
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <footer className="quiz-footer" style={{ width: '100%', position: 'relative', marginTop: '8%', marginBottom: 0, zIndex: 5 }}>
                    <img src="/footer.png" alt="Footer" className="img-fluid" style={{ objectFit: 'cover', display: 'block', marginBottom: 0 }} />
                </footer>
            </main>
        </div>
    );
};

export default NounsPageOne;