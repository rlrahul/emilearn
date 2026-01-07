import React from "react";
import Header from "./Header";
import '../fonts.css';

const QUIZ_HEADER_IMG_PATH = '/noun2_frame.svg';

const questions = [
  { key: "a", question: "The lion roared.", answer: "lion", nouns: ["lion"], nounsCount: 1 },
  { key: "b", question: "The baby is crying.", answer: "baby", nouns: ["baby"], nounsCount: 1 },
  { key: "c", question: "The castle is on a hill.", answer: "castle, hill.", nouns: ["castle", "hill."], nounsCount: 2 },
  { key: "d", question: "A butterfly landed on the flower.", answer: "butterfly, flower.", nouns: ["butterfly", "flower."], nounsCount: 2 },
  { key: "e", question: "The teacher sat on a bench.", answer: "teacher, bench.", nouns: ["teacher", "bench."], nounsCount: 2 },
  { key: "f", question: "My cat chased a mouse in the garden.", answer: "cat, mouse, garden.", nouns: ["cat", "mouse", "garden."], nounsCount: 3 },
  { key: "g", question: "Sarah and Tom read books in the library.", answer: "Sarah, Tom, books, library.", nouns: ["Sarah", "Tom", "books", "library."], nounsCount: 4 },
];

const QuizPageThree = () => {

  const currentQuestionIndex = 0;
  const selectedWords = {};
  const bearImage = "/bear.png";
  const disableQuestions = false;
  const completedQuestions = [];

  const fontSize = { header: "5rem", body: "2.5rem", questions: "2.5rem", footer: "4rem" };
  const padding = { header: "1rem", body: "5rem", footer: "4rem" };
  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", fontFamily: "'Comic Neue', cursive" }}>
      <Header />
      <img src={QUIZ_HEADER_IMG_PATH} alt="Quiz Header" className="quiz-header-image full-width" />
      <main style={{ flex: "1", backgroundColor: "#ffffff", overflow: "auto", fontSize: fontSize.body }}>
        <div style={{
          maxWidth: "3200px",
          margin: "0 auto",
          width: "100%",
          display: "flex",
          flexDirection: "row",
          height: "80vh"
        }}>
          <div style={{
            padding: "4rem", margin: "3rem 0", flex: "1",
            position: "relative", height: "80vh", minHeight: "600px"
          }}>
            <div style={{
              position: "absolute", top: "18%", left: "8%",
              width: "40%", height: "75%", backgroundImage: 'url("/_.png")',
              backgroundSize: "contain", backgroundRepeat: "no-repeat", zIndex: 1
            }}></div>
            <img src={bearImage} alt='animated' style={{
              position: "absolute", top: "2%", left: "13%",
              width: "85%", zIndex: 2
            }} />
          </div>
          <div style={{
            padding: "5rem", margin: "3rem 0", flex: "1.7", width: "66%",
            marginLeft: "-10%", zIndex: 3, position: "relative"
          }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%" }}>
              <h2 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
                Click on all the nouns in each sentence.
              </h2>
              <p style={{ fontStyle: "italic", fontSize: "1.5rem", marginBottom: "3rem" }}>
                (Hint: There may be more than one noun in a sentence!)
              </p>
              <SentenceSelector
                key={currentQuestion.key}
                id={currentQuestion.key}
                sentence={currentQuestion.question}
                correctAnswers={currentQuestion.nouns}
                selectedWords={selectedWords}
                nounsCount={currentQuestion.nounsCount}
                disableQuestions={disableQuestions}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "4rem" }}>
              <button
                style={{
                  fontSize: ".8rem", padding: "10px 30px", borderRadius: ".5rem",
                  border: "none", background: "linear-gradient(90deg, #00B2FF 0%)",
                  color: "white", fontWeight: "bold", cursor: "not-allowed"
                }}
                disabled={true}
              >
                NEXT ACTIVITY
              </button>
            </div>
          </div>
        </div>
      </main>
      <footer style={{
        backgroundImage: 'url("/footer.png")', backgroundSize: "cover",
        backgroundPosition: "center", padding: padding.footer, textAlign: "center", fontSize: fontSize.footer
      }}></footer>
    </div>
  );
};

const SentenceSelector = ({
  id,
  sentence,
  correctAnswers,
  selectedWords,
  nounsCount,
  disableQuestions
}) => {
  const words = sentence.replace(/[?!]/g, "").split(" ");
  const showFeedback = false;
  const feedbackMessage = "";
  const showAnswerFeedback = false;

  const getWordStyle = (word) => {
    const isSelected = selectedWords[id]?.includes(word);
    const isCorrect = correctAnswers.map(w => w.toLowerCase()).includes(word.toLowerCase());

    let style = {
      cursor: "not-allowed",
      fontSize: "2.5rem",
      fontWeight: 400,
      userSelect: "none",
      display: "inline-block",
      lineHeight: "4rem",
      margin: "0.8rem",
      padding: "0.6rem 1rem",
      fontFamily: "'Comic Neue', cursive",
      color: "#666666"
    };

    if (isSelected) {
      style.textDecoration = !showAnswerFeedback ? "underline" : "none";
      style.color = showAnswerFeedback ? (isCorrect ? "#22CB41" : "rgba(255, 0, 0, 0.4)") : "#666666";
      if (showAnswerFeedback && isCorrect) {
        style.borderBottom = "6px solid #22CB41";
      }
    }

    return style;
  };

  return (
    <div className="container">
      <div style={{ display: "flex", gap: ".3rem", flexWrap: "wrap", marginBottom: "3px", fontSize: "2.5rem" }}>
        {words.map((word, i) => (
          <span key={i + word} style={getWordStyle(word)}>
            {word}
          </span>
        ))}
      </div>

      <div style={{ marginTop: "0px", display: "flex", flexDirection: "column", gap: "2rem" }}>
        <div style={{ display: "flex", gap: ".3rem" }}>
          <button
            disabled={true}
            style={{ padding: "10px 20px", backgroundColor: "#00B2FF", color: "white", border: "none", borderRadius: "1.2rem", cursor: "not-allowed", fontWeight: "bold", fontFamily: "'Comic Neue', cursive", fontSize: "1rem" }}
          >
            Check Answer
          </button>
          <button
            disabled={true}
            style={{ padding: "10px 20px", backgroundColor: "#f0f0f0", color: "#333", border: "4px solid #ccc", borderRadius: "1.2rem", cursor: "not-allowed", fontFamily: "'Comic Neue', cursive", fontSize: "1rem" }}
          >
            Hint
          </button>
        </div>
        {showFeedback && (
          <div style={{ padding: "2rem 3.5rem", backgroundColor: "#f8f8f8", borderRadius: "1.2rem", borderLeft: "10px solid #00B2FF", fontFamily: "'Comic Neue', cursive", fontSize: "2.5rem" }}>
            {feedbackMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPageThree;
