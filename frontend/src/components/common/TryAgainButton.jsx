import React from 'react';

const TryAgainButton = ({ onClick, disabled, style, className, title = 'TRY AGAIN' }) => {
    const baseStyle = {
        fontFamily: "'Sen', sans-serif",
        fontWeight: 800,
        color: 'black',
        fontSize: '15px',
        padding: '16px 25px',
        borderRadius: '6px',
        marginTop: '20px',
        
        transition: 'background-color 0.3s ease',
        ...style,
    };

    return (
        <button
            className={className || 'btn btn-outline-danger'}
            style={baseStyle}
            onClick={onClick}
            disabled={disabled}
        >
            {title}
        </button>
    );
};

export default TryAgainButton;


