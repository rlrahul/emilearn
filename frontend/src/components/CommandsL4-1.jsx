import React from 'react';
import Header from './Header.jsx';

const CommandsL4_1 = () => {
    // Static data for display purposes
    const currentScenario = {
        title: "How to make a sandwich",
        icon: "🥪"
    };

    // Static state simulation
    const currentCommandIndex = 0;
    const score = { correct: 0, incorrect: 0 };

    return (
        <div>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap');
                
                .command-input-editable {
                    width: calc(100% - 30px);
                    border: 2px solid #ccc;
                    border-radius: 8px;
                    font-size: 18px;
                    font-weight: bold;
                    font-family: 'Comic Neue', sans-serif;
                    padding: 12px 15px 12px 45px;
                    background: white;
                    outline: none;
                    transition: border-color 0.3s;
                    min-height: 40px;
                    overflow: hidden;
                    white-space: nowrap;
                }
                
                .command-input-editable:focus {
                    border-color: #007AFF;
                }

                .command-input-editable[data-placeholder]:empty::before {
                    content: attr(data-placeholder);
                    color: #999;
                    font-style: italic;
                }

                .command-input-error {
                    border-color: #dc3545;
                }
                
                .command-input-error:focus {
                    border-color: #dc3545;
                }

                .command-input-valid {
                    border-color: #28a745;
                }

                .command-input-valid:focus {
                    border-color: #28a745;
                }

                .command-number {
                    display: flex;  
                    position: absolute;
                    left: 15px;
                    top: 50%;
                    transform: translateY(-50%);
                    font-weight: bold;
                    font-size: 18px;
                    color: #666;
                    align-items: center;
                    z-index: 2;
                }

                .input-container {
                    position: relative;
                    display: flex;
                    align-items: center;
                    margin-bottom: 15px;
                    min-height: 60px; /* Ensure consistent height */
                    width: 100%;
                }
                
                .tick-button {
                    width: 40px;
                    height: 40px;
                    border: 2px solid #28a745;
                    border-radius: 50%;
                    background: white;
                    color: #28a745;
                    font-size: 18px;
                    font-weight: bold;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                    flex-shrink: 0;
                }

                .tick-button:hover {
                    background: #28a745;
                    color: white;
                }

                .tick-button.checking {
                    border-color: #ffc107;
                    color: #ffc107;
                    animation: spin 1s linear infinite;
                }

                .tick-button.valid {
                    background: #28a745;
                    color: white;
                    border-color: #28a745;
                }

                .tick-button.invalid {
                    background: #dc3545;
                    color: white;
                    border-color: #dc3545;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                .nav-button {
                    background-color: #1a5f2aff;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    padding: 12px 24px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                    font-family: 'Comic Neue', sans-serif;
                    margin: 10px 5px;
                    transition: background-color 0.3s ease;
                }

                .nav-button.previous {
                    background-color: #6c757d;
                }
                
                .nav-button:hover {
                    background-color: #348a46ff;
                }

                .nav-button.previous:hover {
                    background-color: #545b62;
                }
                
                .nav-button:disabled {
                    background-color: #4c8859ff;
                    cursor: not-allowed;
                    opacity: 0.6;
                }

                .check-answer-button {
                    background-color: #dc3545;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    padding: 15px 30px;
                    font-size: 18px;
                    font-weight: bold;
                    cursor: pointer;
                    font-family: 'Comic Neue', sans-serif;
                    margin: 20px 5px;
                    transition: background-color 0.3s ease;
                }

                .check-answer-button:hover {
                    background-color: #c82333;
                }

                .check-answer-button:disabled {
                    background-color: #6c757d;
                    cursor: not-allowed;
                }

                .feedback-area {
                    min-height: 40px; /* Reserve space for feedback */
                    margin-top: 15px;
                    text-align: center;
                }
                
                .word-box {
                    width: 850px;
                    margin-top: 20px;
                    margin-right: 0;
                    margin-left: 100px;
                    font-weight: bolder;
                    padding: 10px;
                }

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
                    position: absolute;
                    top: 0;
                    bottom: 10;
                    margin-top: 85px;
                    z-index: 2;
                    padding-top: 35px;
                }
                
                .bear-img {
                    width: 490px;
                    left: 30px;
                    position: absolute;
                    margin-top: 25px;
                    z-index: 3;
                    padding-top: 10px;
                }

                .quiz-task {
                    margin-left: 10px;
                    margin-right: 0;
                    margin-top: 55px;
                    text-align: left;
                    font-size: 48px;
                    font-family: 'Comic Neue', sans-serif;
                    padding: 0 40px;
                    box-sizing: border-box;
                }
                
                .instructions-box {
                    padding: 20px;
                    margin-bottom: 25px;
                }
                
                .instructions-list {
                    margin: 15px 0;
                    padding-left: 20px;
                }
                
                .instructions-list li {
                    margin: 8px 0;
                }
                
                .example-box {
                    padding: 15px;
                    margin-top: 15px;
                    color: #493fd4ff;
                }
                
                .scenario-header {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 20px;
                    font-size: 28px;
                    font-weight: bold;
                    color: #0c0c0cff;
                }
                
                .scenario-icon {
                    font-size: 36px;
                }
                
                .command-errors {
                    color: #dc3545;
                    font-size: 14px;
                    margin-top: 5px;
                    margin-left: 45px;
                }
                
                .word-box-wrapper {
                    margin-left: 30px;
                }

                .progress-indicator {
                    padding: 15px;
                    margin-bottom: 20px;
                    text-align: center;
                }

                .progress-steps {
                    display: flex;
                    justify-content: center;
                    gap: 15px;
                    margin-top: 10px;
                }

                .progress-step {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 16px;
                    transition: all 0.3s;
                    cursor: pointer;
                    border: 2px solid transparent;
                }

                .all-commands-view {
                    background-color: #f8f9fa;
                    padding: 20px;
                    border-radius: 8px;
                    margin-bottom: 20px;
                    border: 2px solid #dee2e6;
                }

                .command-display {
                    margin: 10px 0;
                    padding: 10px;
                    background-color: white;
                    border-radius: 4px;
                    border-left: 4px solid #007AFF;
                    font-size: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .command-text {
                    flex-grow: 1;
                    margin-right: 10px;
                }

                .validation-status {
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    font-weight: bold;
                }

                .validation-status.valid {
                    background-color: #28a745;
                    color: white;
                }

                .validation-status.invalid {
                    background-color: #dc3545;
                    color: white;
                }

                .validation-status.unchecked {
                    background-color: #e9ecef;
                    color: #6c757d;
                }
            `}</style>

            <main className="container-fluid bg-light py-2 min-vh-100 d-flex flex-column position-relative">

                {/* Scoreboard */}
                <div
                    className="position-absolute"
                    style={{ marginTop: '16%', right: '1%', zIndex: 1000 }}
                >
                    <div className="card shadow border-0" style={{ minWidth: '140px', borderRadius: '1rem', opacity: 0.97, background: 'linear-gradient(90deg,rgba(190, 225, 241, 0.14) 70%,rgba(190, 225, 241, 0.58)' }}>
                        <div className="card-body py-2 px-3 d-flex flex-column align-items-center justify-content-center">
                            <div className="d-flex flex-row gap-3 align-items-center">
                                <div className="text-center">
                                    <span className="badge text-success mb-1" style={{ fontSize: '1.2rem' }}>Correct</span>
                                    <div className="fw-bold text-black" style={{ fontSize: '1.6rem' }}>{score.correct}</div>
                                </div>
                                <div className="text-center">
                                    <span className="badge text-danger mb-1" style={{ fontSize: '1.2rem' }}>Wrong</span>
                                    <div className="fw-bold text-black" style={{ fontSize: '1.6rem' }}>{score.incorrect}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <Header />

                <div className="position-relative w-100 mb-3">
                    <img src="/Frame.jpg" alt="Header Background"
                        className="img-fluid w-100"
                        style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
                    />
                </div>

                <div className="container">
                    <div className="row">
                        {/* Bear image section */}
                        <div className="col-lg-1 col-md-1 col-sm-1 col-xs-11"></div>
                        <div className="col-lg-2 col-md-2 col-sm-4 col-xs-4 d-flex align-items-start justify-content-center mb-4">
                            <div className="image-row text-center">
                                <img src="/adjctleveltwo/_.png" alt="Underscore" className="underscore-img" />
                                <img src="/bear.png" alt="Bear" className="bear-img" />
                            </div>
                        </div>

                        {/* Main content */}
                        <div className="col-lg-7 col-md-7 col-sm-7 col-xs-7">
                            <div className="quiz-task">
                                <p className="instruction-text" style={{
                                    fontSize: '35px',
                                    fontWeight: 'bold',
                                    width: '800px',
                                    marginLeft: '10px',
                                }}>
                                    <span className='highlight fw-bold'>Commands – Writing Multi-Step Instructions</span>
                                </p>

                                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                                    <div className="word-box-wrapper">
                                        <div className="word-box">
                                            {/* Instructions */}
                                            <div className="instructions-box">
                                                <p style={{ margin: 0, fontSize: '26px' }}>
                                                    Write a set of instructions using <strong>command sentences</strong>.
                                                </p>
                                                <p style={{ margin: '10px 0 0 0', fontSize: '26px' }}>Each sentence should:</p>
                                                <ul className="instructions-list" style={{ fontSize: '20px' }}>
                                                    <li>Start with a <strong>bossy verb</strong> (e.g., Turn, Put, Get, Wash)</li>
                                                    <li>Use a <strong>capital letter</strong> at the beginning</li>
                                                    <li>End with a <strong>full stop</strong> or <strong>exclamation mark</strong></li>
                                                    <li>Be in the <strong>right order</strong></li>
                                                    <li>Use proper <strong>capitalization</strong> for names, places, and titles</li>
                                                </ul>
                                            </div>

                                            {/* Current Scenario */}
                                            <div className="scenario-header">
                                                <span className="scenario-icon">{currentScenario.icon}</span>
                                                <span>{currentScenario.title}</span>
                                            </div>

                                            {/* Progress Indicator */}
                                            <div className="progress-indicator">
                                                <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px' }}>
                                                    Step {currentCommandIndex + 1} of 5
                                                </div>
                                                <div className="progress-steps">
                                                    {[0, 1, 2, 3, 4].map((step) => (
                                                        <div
                                                            key={step}
                                                            className="progress-step"
                                                            style={{
                                                                backgroundColor: step === currentCommandIndex ? '#007AFF' : '#e9ecef',
                                                                color: step === currentCommandIndex ? 'white' : '#6c757d'
                                                            }}
                                                        >
                                                            {step + 1}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Current Command Input Field */}
                                            <div className="input-container">
                                                <span className="command-number" style={{
                                                    fontSize: '24px',
                                                    fontWeight: 'bold',
                                                    color: '#666',
                                                    minWidth: '30px',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {currentCommandIndex + 1}.
                                                </span>

                                                <div style={{ position: 'relative', width: 'calc(100% - 60px)' }}>
                                                    <div
                                                        className="command-input-editable"
                                                        style={{
                                                            minHeight: '40px',
                                                            padding: '12px 15px 12px 45px',
                                                            border: '2px solid #ccc',
                                                            borderRadius: '8px',
                                                            fontSize: '18px',
                                                            fontWeight: 'bold',
                                                            fontFamily: 'Comic Neue, sans-serif',
                                                            background: 'white',
                                                            outline: 'none',
                                                            marginRight: '10px',
                                                            overflow: 'hidden',
                                                            whiteSpace: 'nowrap',
                                                            direction: 'ltr',
                                                            textAlign: 'left'
                                                        }}
                                                        data-placeholder={`Write command ${currentCommandIndex + 1} here...`}
                                                    ></div>
                                                </div>

                                                <button
                                                    className="tick-button"
                                                    disabled={true}
                                                >
                                                    ✓
                                                </button>
                                            </div>

                                            {/* Feedback area */}
                                            <div className="feedback-area">
                                            </div>

                                            {/* Navigation buttons */}
                                            <div className="text-center mt-4">
                                                <button
                                                    className="nav-button previous"
                                                    disabled={true}
                                                >
                                                    ← Previous Step
                                                </button>

                                                <button
                                                    className="nav-button"
                                                    disabled={true}
                                                >
                                                    Next Step→
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer className="quiz-footer" style={{
                    width: 'auto',
                    marginTop: '100px',
                }}>
                    <img
                        src="/footer.png"
                        alt="Footer"
                        className="img-fluid"
                        style={{
                            height: '100%',
                            width: '100%',
                            objectFit: 'cover',
                            display: 'block'
                        }}
                    />
                </footer>
            </main>
        </div>
    );
};

export default CommandsL4_1;

