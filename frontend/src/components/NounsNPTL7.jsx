import React from 'react';
import Header from './Header';

const HighlightedTextarea = ({ value, placeholder, style, disabled }) => {
    return (
        <div style={{ position: 'relative', width: '100%' }}>
            <textarea
                value={value}
                placeholder={placeholder}
                style={{
                    ...style,
                    position: 'relative',
                    backgroundColor: 'white',
                    color: 'black',
                    zIndex: 2,
                }}
                disabled={disabled}
            />
        </div>
    );
};

export default function NounsNPTL7() {
    // Static data for UI display
    const sentence = "";
    const errors = [];
    const backendResult = null;
    const highlightedHtml = "";
    const correctCount = 0;
    const wrongCount = 0;
    const canGoNext = false;
    const sampleAnswer = "";
    const disableInput = false;
    const isChecking = false;

    const questions = [
        { src: "/salt_shaker.png", names: ["salt"], sample: "I can see the salt on the table.", example: "I added salt to the food." },
        { src: "/glove.png", names: ["glove"], sample: "He lost his glove in the snow.", example: "He put on his glove." },
        { src: "/clock.png", names: ["clock"], sample: "The clock ticks loudly.", example: "She checked the clock." },
        { src: "/key.png", names: ["key", "keys"], sample: "I found a key under the mat.", example: "She lost her key." },
        { src: "/torch.png", names: ["torch", "flashlight"], sample: "The torch helps me see in the dark.", example: "He turned on the torch." },
    ];

    const currentIndex = 0;
    const currentQuestion = questions[currentIndex];

    return (
        <div className='bg-white' style={{
            backgroundColor: "white",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            fontFamily: "'Comic Neue', sans-serif",
        }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
        
        .feedback-success {
          color: #28a745;
          padding: 12px;
          margin-top: 8px;
        }
        .feedback-error {
          color: #dc3545;
          padding: 12px;
          border-radius: 4px;
          margin-top: 8px;
        }
        .error-list {
          color: #dc3545;
          padding-left: 20px;
        }
        .button-wrapper {
          margin-top: 10px;
        }
        .quiz-footer {
          width: 100%;
          position: relative;
          bottom: 0;
          left: 0;
          margin-top: 75px;
          padding: 0;
          line-height: 0;
          z-index: 5;
          height: 180px;
          overflow: hidden;
        }
        .image-row {
          position: relative;
          top: 10vh;
          left: -35vh;
          display: flex;
          justify-content: flex-start;
          width: calc(100% + 40px);
          margin-left: -20px;
        }
        .underscore-img {
          width: 230px;
          position: absolute;
          top: 0;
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
        }
      `}</style>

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

                <div style={{ flex: '0 0 60%', display: 'flex', flexDirection: 'column', paddingRight: '40px', paddingTop: '40px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
                        Question {currentIndex + 1} of {questions.length}
                    </div>

                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <img src={currentQuestion.src} alt="Question" style={{ maxWidth: '300px', height: 'auto', borderRadius: '15px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }} />
                    </div>

                    <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '10px', border: '2px solid #2196f3' }}>
                        <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#1976d2', marginBottom: '10px' }}>Example:</p>
                        <p style={{ fontSize: '18px', color: '#333', margin: 0 }}>{currentQuestion.example}</p>
                    </div>

                    <HighlightedTextarea
                        value={sentence}
                        highlightedHtml={highlightedHtml}
                        placeholder="Type your sentence here..."
                        style={{
                            fontSize: 24,
                            minHeight: 120,
                            marginBottom: 12,
                            borderRadius: 8,
                            border: '2px solid #bcd',
                            padding: 12,
                            width: '100%',
                            fontFamily: "'Comic Neue', sans-serif"
                        }}
                        disabled={isChecking || disableInput}
                    />

                    {errors.length > 0 && (
                        <div className="feedback-error">
                            <ul className="error-list">
                                {errors.map((err, idx) => <li key={idx}>{err}</li>)}
                            </ul>
                        </div>
                    )}

                    {backendResult && (
                        <div className={backendResult.success ? 'feedback-success' : 'feedback-error'}>
                            <strong>{backendResult.message}</strong>
                        </div>
                    )}

                    {sampleAnswer && (
                        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff3cd', borderRadius: '10px', border: '2px solid #ffc107' }}>
                            <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#856404', marginBottom: '10px' }}>Sample Answer:</p>
                            <p style={{ fontSize: '18px', color: '#333', margin: 0 }}>{sampleAnswer}</p>
                        </div>
                    )}

                    <div className="button-wrapper" style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'white', fontSize: '15px', padding: '16px 25px', borderRadius: '6px', backgroundColor: '#0AAAE1', border: 'none', cursor: 'not-allowed' }} disabled={true}>
                            {isChecking ? 'CHECKING...' : 'CHECK'}
                        </button>
                        {canGoNext && (
                            <button style={{ fontFamily: "'Sen', sans-serif", fontWeight: 800, color: 'black', fontSize: '15px', padding: '14.1px 25px', borderRadius: '6px', border: '2px solid #333', background: 'white', cursor: 'not-allowed' }} disabled={true}>
                                NEXT
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <footer className="quiz-footer">
                <img src="/footer.png" alt="Footer" style={{ height: '140%', width: '100%', objectFit: 'fit' }} />
            </footer>
        </div>
    );
}