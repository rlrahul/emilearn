import React from 'react';
// The 'Scoreboard' import is no longer needed

const BannerWithScoreboard = ({ totalCorrect, wrongAttempts, bannerImage }) => {
  return (
    <>
      {/* Banner Section */}
      <div className="w-100" style={{ height: 'auto', overflow: 'hidden' }}>
        <img
          src={bannerImage} 
          alt="Header Background"
          className="img-fluid w-100"
          style={{ objectFit: "cover", padding: "0px", height: '100%', width: '100%' }}
        />
      </div>
      
      {/* Scoreboard Section - Now built-in */}
      <div className="w-100 d-flex justify-content-end px-3 mb-2">
        {/* === Start of Merged Scoreboard Code === */}
        <div
          className="shadow border-0 d-flex flex-column align-items-center justify-content-start"
          style={{
            minWidth: 200,
            background: '#BAEBFF',
            borderRadius: '0 0 2.5rem 2.5rem', // sharp top corners, rounded bottom corners
            opacity: 0.97,
            padding: '14px 18px',
            minHeight: 200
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
              <div
                style={{
                  marginTop: 6,
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#00C853',
                  lineHeight: 1
                }}
              >
                {totalCorrect}
              </div>
            </div>

            {/* Divider */}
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
              <div
                style={{
                  marginTop: 6,
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#FF3B30',
                  lineHeight: 1
                }}
              >
                {wrongAttempts}
            </div>
          </div>
        </div>
        {/* === End of Merged Scoreboard Code === */}
      </div>
    </>
  );
};

export default BannerWithScoreboard;