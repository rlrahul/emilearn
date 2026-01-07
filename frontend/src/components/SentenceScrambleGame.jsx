import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const SENTENCES = [
  ["I", "am", "cold", "."],
  ["He", "is", "sleeping", "."],
  ["The", "sun", "is", "shining", "."],
  ["Sam", "has", "a", "red", "ball", "."],
  ["They", "are", "eating", "lunch", "."]
];

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const SentenceScrambleGame = () => {
  const [level, setLevel] = useState(0);
  const [original, setOriginal] = useState(SENTENCES[0]);
  const [scrambledWords, setScrambledWords] = useState(shuffle(SENTENCES[0]));
  const [dropZoneWords, setDropZoneWords] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const bootstrapCSS = document.createElement('link');
    bootstrapCSS.rel = 'stylesheet';
    bootstrapCSS.href = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
    bootstrapCSS.integrity = 'sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH';
    bootstrapCSS.crossOrigin = 'anonymous';
    document.head.appendChild(bootstrapCSS);

    const bootstrapJS = document.createElement('script');
    bootstrapJS.src = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js';
    bootstrapJS.integrity = 'sha384-w76A2z02tPqdjfu2O2F3cHu91W+Xp+5x1L1YFBs2rjZV0h+XjCk5x0f5rJGpXh0E';
    bootstrapJS.crossOrigin = 'anonymous';
    document.body.appendChild(bootstrapJS);

    return () => {
      document.head.removeChild(bootstrapCSS);
      document.body.removeChild(bootstrapJS);
    };
  }, []);

  useEffect(() => {
    if (level < SENTENCES.length) {
      const current = SENTENCES[level];
      setOriginal(current);
      setScrambledWords(shuffle(current));
      setDropZoneWords([]);
      setMessage("");
    }
  }, [level]);

  const handleDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    const srcId = source.droppableId;
    const destId = destination.droppableId;

    const getNewState = () => {
      if (srcId === "scrambled" && destId === "dropzone") {
        const item = scrambledWords[source.index];
        if (item === original[destination.index]) {
          const newScrambled = [...scrambledWords];
          newScrambled.splice(source.index, 1);
          const newDropZone = [...dropZoneWords];
          newDropZone.splice(destination.index, 0, item);
          return { newScrambled, newDropZone };
        } else {
          return null; // wrong drop
        }
      }

      if (srcId === "dropzone" && destId === "scrambled") {
        const item = dropZoneWords[source.index];
        const newDropZone = [...dropZoneWords];
        newDropZone.splice(source.index, 1);
        const newScrambled = [...scrambledWords];
        newScrambled.splice(destination.index, 0, item);
        return { newScrambled, newDropZone };
      }

      if (srcId === destId && srcId === "dropzone") {
        const newDropZone = [...dropZoneWords];
        const [moved] = newDropZone.splice(source.index, 1);
        newDropZone.splice(destination.index, 0, moved);
        return { newScrambled: scrambledWords, newDropZone };
      }

      return null;
    };

    const newState = getNewState();
    if (newState) {
      setScrambledWords(newState.newScrambled);
      setDropZoneWords(newState.newDropZone);
    }

    setTimeout(() => {
      const currentAnswer = newState?.newDropZone || dropZoneWords;
      if (
        currentAnswer.length === original.length &&
        JSON.stringify(currentAnswer) === JSON.stringify(original)
      ) {
        const audio = new Audio("/correct.mp3");
        audio.play();
        setMessage("✅ Ice melted! Well done!");
        setTimeout(() => {
          setMessage("");
          setLevel((prev) => (prev + 1 < SENTENCES.length ? prev + 1 : prev));
        }, 2000);
      }
    }, 100);
  };

  const IceCubeStyle = {
    padding: "40px 56px",
    backgroundImage: "url('/activity_2/ice cube 3.png')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    border: "2px solid #4ac",
    borderRadius: "10px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
    fontSize: "30px",
    textAlign: "center",
    color: "#000",
    minWidth: "80px",
    minHeight: "80px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    userSelect: "none"
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
      <video autoPlay loop muted playsInline style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', zIndex: -1 }}>
        <source src="/mybackground.mp4" type="video/mp4" />
      </video>

      <div className="container py-5">
        <h2 className="text-white">🧊 Sentence Scramble Game</h2>
        <p className="text-light">Drag the ice cubes to form a correct sentence:</p>

        <DragDropContext onDragEnd={handleDragEnd}>
          <h5 className="text-white">Ice Cubes:</h5>
          <Droppable droppableId="scrambled" direction="horizontal" isDropDisabled={false}>
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="d-flex flex-wrap gap-2 bg-light p-3 rounded mb-4"
              >
                {scrambledWords.map((word, index) => (
                  <Draggable key={word + index} draggableId={word + index} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.dragHandleProps}
                        {...provided.draggableProps}
                        style={{ ...IceCubeStyle, ...provided.draggableProps.style }}
                      >
                        {word}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <h5 className="text-white">Arrange Here:</h5>
          <Droppable droppableId="dropzone" direction="horizontal" isDropDisabled={false}>
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="d-flex flex-wrap gap-2 bg-warning-subtle p-3 rounded"
              >
                {dropZoneWords.map((word, index) => (
                  <Draggable key={"drop-" + word + index} draggableId={"drop-" + word + index} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.dragHandleProps}
                        {...provided.draggableProps}
                        style={{ ...IceCubeStyle, ...provided.draggableProps.style }}
                      >
                        {word}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {message && <div className="alert alert-success mt-4">{message}</div>}
      </div>
    </div>
  );
};

export default SentenceScrambleGame;
