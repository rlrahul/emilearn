import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './IntroSequence.css';

const IntroSequence = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);

  useEffect(() => {
    const yearGroup = localStorage.getItem('year_group');
    if (!yearGroup) {
      navigate('/login');
    }
  }, [navigate]);

  const handleVideoEnd = () => {
    console.log('✅ Video ended, navigating to warmup...');
    
    // Navigate based on year group
    const yearGroup = parseInt(localStorage.getItem('year_group'));
    
    setTimeout(() => {
      if (yearGroup === 1) {
        console.log('📍 Navigating to Year 1 warmup');
        navigate('/WarmUpYearone');
      } else if (yearGroup === 2) {
        console.log('📍 Navigating to Year 2 warmup');
        navigate('/warmup');
      } else if (yearGroup === 3) {
        console.log('📍 Navigating to Year 3 warmup (Commands)');
        navigate('/WarmUpSessionCommands');
      } else {
        console.log('📍 Navigating to default warmup');
        navigate('/warmup');
      }
    }, 500);
  };

  const handleSkip = () => {
    console.log('⏭️ Skip button clicked');
    
    // Stop video
    if (videoRef.current) {
      videoRef.current.pause();
    }
    
    // Navigate immediately
    const yearGroup = parseInt(localStorage.getItem('year_group'));
    if (yearGroup === 1) {
      navigate('/WarmUpYearone');
    } else if (yearGroup === 2) {
      navigate('/warmup');
    } else if (yearGroup === 3) {
      navigate('/WarmUpSessionCommands');
    } else {
      navigate('/warmup');
    }
  };

  return (
    <div className="intro-sequence-container">
      <div className="video-container">
        <video
          ref={videoRef}
          src="/clip1.mp4"
          autoPlay
          playsInline
          onEnded={handleVideoEnd}
          onError={(e) => console.error('❌ Video error:', e)}
          onPlay={() => console.log('🎬 Video started playing')}
          className="intro-video"
        />
      </div>

      {/* Skip Button */}
      <button className="skip-button" onClick={handleSkip}>
        Skip Intro →
      </button>
    </div>
  );
};

export default IntroSequence;