import React from 'react';

const ScoreBoard = ({ correctCount = 0, wrongCount = 0, style, className, top = '100%' }) => {
    const containerStyle = {
        top: top,
        right: '1%',
        zIndex: 1,
        position: 'absolute',
        ...style,
    };

    return (
        <div className={className || ''} style={containerStyle}>
            <div
                className="shadow border-0 d-flex flex-column align-items-center justify-content-start"
                style={{
                    minWidth: 'clamp(120px, 15vw, 180px)', // Fluid min-width
                    width: 'clamp(120px, 15vw, 180px)',    // Fluid width
                    background: '#BAEBFF',
                    borderRadius: '0 0 2.5rem 2.5rem',
                    opacity: 0.97,
                    padding: 'clamp(8px, 1.5vw, 14px) clamp(10px, 2vw, 18px)', // Fluid padding
                    minHeight: 'clamp(140px, 18vh, 180px)' // Fluid height
                }}
            >
                <div className="w-100 d-flex flex-column align-items-center" style={{ marginTop: '15%' }}>
                    <div
                        style={{
                            fontSize: 'clamp(0.75rem, 1vw, 0.95rem)', // Fluid text
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            color: '#1E3B4A',
                            fontWeight: 800
                        }}
                    >
                        CORRECT
                    </div>
                    <div
                        style={{
                            marginTop: 6,
                            fontSize: 'clamp(0.9rem, 1.2vw, 1.05rem)', // Fluid number size
                            fontWeight: 700,
                            color: '#00C853',
                            lineHeight: 1
                        }}
                    >
                        {correctCount}
                    </div>
                </div>

                <div
                    className="w-100"
                    style={{
                        height: 1,
                        background: '#A8D7E7',
                        opacity: 0.8,
                        margin: '12px 0'
                    }}
                />

                <div className="w-100 d-flex flex-column align-items-center">
                    <div
                        style={{
                            fontSize: 'clamp(0.75rem, 1vw, 0.95rem)', // Fluid text
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            color: '#1E3B4A',
                            fontWeight: 800
                        }}
                    >
                        WRONG
                    </div>
                    <div
                        style={{
                            marginTop: 6,
                            fontSize: 'clamp(0.9rem, 1.2vw, 1.05rem)', // Fluid number size
                            fontWeight: 700,
                            color: '#FF3B30',
                            lineHeight: 1
                        }}
                    >
                        {wrongCount}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScoreBoard;