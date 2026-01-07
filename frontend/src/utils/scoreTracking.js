// src/utils/scoreTracking.js

/**
 * Utility functions to track scores across activity pages
 */

/**
 * Initialize scores at the start of an activity
 */
export const initializeScores = () => {
    localStorage.setItem('activityCorrectCount', '0');
    localStorage.setItem('activityWrongCount', '0');
    console.log('📊 Scores initialized');
  };
  
  /**
   * Get current scores from localStorage
   */
  export const getCurrentScores = () => {
    const correct = parseInt(localStorage.getItem('activityCorrectCount') || '0');
    const wrong = parseInt(localStorage.getItem('activityWrongCount') || '0');
    return { correct, wrong };
  };
  
  /**
   * Update scores after each page
   * @param {number} correctToAdd - Number of correct answers to add
   * @param {number} wrongToAdd - Number of wrong answers to add
   */
  export const updateScores = (correctToAdd, wrongToAdd) => {
    const current = getCurrentScores();
    const newCorrect = current.correct + correctToAdd;
    const newWrong = current.wrong + wrongToAdd;
    
    localStorage.setItem('activityCorrectCount', newCorrect.toString());
    localStorage.setItem('activityWrongCount', newWrong.toString());
    
    console.log('📊 Scores updated:', {
      added: { correct: correctToAdd, wrong: wrongToAdd },
      total: { correct: newCorrect, wrong: newWrong }
    });
    
    return { correct: newCorrect, wrong: newWrong };
  };
  
  /**
   * Finalize scores for email (called before completing session)
   */
  export const finalizeScores = () => {
    const scores = getCurrentScores();
    
    // Save to the keys that ResultPage expects
    localStorage.setItem('finalCorrectCount', scores.correct.toString());
    localStorage.setItem('finalWrongCount', scores.wrong.toString());
    
    console.log('✅ Final scores saved:', scores);
    return scores;
  };
  
  /**
   * Clear all score tracking data
   */
  export const clearScores = () => {
    localStorage.removeItem('activityCorrectCount');
    localStorage.removeItem('activityWrongCount');
    localStorage.removeItem('finalCorrectCount');
    localStorage.removeItem('finalWrongCount');
    console.log('🗑️ Scores cleared');
  };