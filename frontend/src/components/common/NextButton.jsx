import React from 'react';

const NextButton = ({ onClick, disabled, isLast = false }) => {
    return (
        <button
            className="btn"
            style={{
                fontFamily: "'Sen', sans-serif",
                fontWeight: 800,
                backgroundColor: disabled ? '#4DB9DE':'#0AAAE1',
                color: 'white',
                fontSize: '15px',
                padding: '16px 25px',
                borderRadius: '6px',
                border: 'none',
                transition: 'background-color 0.3s ease',
                minWidth: '180px',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.65 : 1,
                marginTop: '20px'
            }}
            onClick={onClick}
            disabled={disabled}
        >
            {isLast ? 'NEXT QUESTION' : 'NEXT QUESTION'}
        </button>
    );
};

export default NextButton;