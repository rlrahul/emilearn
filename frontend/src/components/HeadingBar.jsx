// components/HeadingBar.js
import React from 'react';

const HeadingBar = ({ currentQuestion, totalQuestions, title = "Leo the Brave Lion" }) => {
    return (
        <div className="position-relative" style={{ height: '80px' }}>
            {/* Background Image */}
            <img
                src="/Frame_2.png"
                alt="Quiz Header"
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{ objectFit: 'cover', zIndex: 1 }}
            />

            {/* Overlay Content */}
            <div
                className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-between px-3 px-md-4"
                style={{ zIndex: 2 }}
            >
                {/* Left side - Quiz title */}
                <div className="text-white px-5">
                    <div
                        className="text-dark fw-bold"
                        style={{
                            fontSize: '1rem',
                            textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                        }}
                    >
                        {title}
                    </div>
                </div>

                {/* Right side - Question indicator */}
                <div
                    className="bg-white text-dark px-3 px-2 md-4  py-2 md-3 rounded fw-bold text-center shadow"
                    style={{
                        fontSize: '1rem',
                        minWidth: '140px',
                    }}
                >
                    QUESTION {currentQuestion}/{totalQuestions}
                </div>
            </div>
        </div>
    );
};

export default HeadingBar;
