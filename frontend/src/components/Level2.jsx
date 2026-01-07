import React, { useState,useEffect,useRef } from "react";
import { FaSearch, FaRegBell } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import Header from "./Header";
import './DashboardPage.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { useDrag, useDrop, DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useNavigate } from 'react-router-dom';

const STATEMENTS_BG_IMG1 = '/activity_2/game_background2.mp4';
const SearchIcon = FaSearch;
const BellIcon = FaRegBell;
const ArrowDownIcon = IoIosArrowDown;
const OptionsIcon = () => <span>[...]</span>;

const INTRO_VIDEO = '/activity_2/LEVEL 2.mp4';

const DraggableItem = ({ setPosition, initialPosition, label, onSuccessfulDrop, allowedSledge }) => {
  const correctAudio = useRef(new Audio('/activity_2/CORRECT.mp3'));
  const wrongAudio = useRef(new Audio('/activity_2/wrong.mp3'));
  const [{ isDragging }, drag] = useDrag({
    type: 'ICE_CUBE',
    item: { type: 'ICE_CUBE' },
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult();
      if (!dropResult || dropResult.sledge !== allowedSledge) {
        setPosition(initialPosition);
         wrongAudio.current.currentTime = 0;
        wrongAudio.current.play();
      } else {
        onSuccessfulDrop();
        correctAudio.current.currentTime = 0;
        correctAudio.current.play();
      }
    },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      style={{
        position: 'absolute',
        top: initialPosition.top,
        left: initialPosition.left,
        zIndex: 3,
        opacity: isDragging ? 0.5 : 1,
        cursor: 'grab',
      }}
    >
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '48%',
          transform: 'translate(-50%, -50%)',
          fontSize: '30px',
          fontWeight: 'bold',
          color: 'white',
          textAlign: 'center',
          textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
        }}>
          {label}
        </div>
      </div>
    </div>
  );
};
const DroppableSledge = ({ sledgeNumber, onDrop, children }) => {
  const [, drop] = useDrop({
    accept: 'ICE_CUBE',
    drop: () => {
      onDrop(sledgeNumber); // Notify which sledge was dropped on
      return { success: true, sledge: sledgeNumber };
    },
  });

  return (
    <div ref={drop} style={{ position: 'relative' }}>
      {children}
    </div>
  );
};


const Level2= () => {


const [username, setUsername] = useState("");

const [showIntroVideo, setShowIntroVideo] = useState(true);
const intro = useRef(null);
const introVideoRef = useRef(null);
const initialPosition = { top: '130px', left: '50%' };
const [position, setPosition] = useState(initialPosition);
const [isDroppedOnSledge2, setIsDroppedOnSledge2] = useState(false);

const [isDroppedOnSledge3, setIsDroppedOnSledge3] = useState(false);
const [isRiverActive, setIsRiverActive] = useState(false);
const [isBallActive, setIsBallActive] = useState(false);
const [isBallDropped, setIsBallDropped] = useState(false);

const [isCastleActive, setIsCastleActive] = useState(false);
const [isCastleDropped, setIsCastleDropped] = useState(false);
const [isGirlActive, setIsGirlActive] = useState(false);
const [isGirlDropped, setIsGirlDropped] = useState(false);

const [isPlaygroundActive, setIsPlaygroundActive] = useState(false);
const [isPlaygroundDropped, setIsPlaygroundDropped] = useState(false);
const [isFlowerActive, setIsFlowerActive] = useState(false);
const [isFlowerDropped, setIsFlowerDropped] = useState(false);

const [isDoctorActive, setIsDoctorActive] = useState(false);
const [isDoctorDropped, setIsDoctorDropped] = useState(false);
const [isFarmerActive, setIsFarmerActive] = useState(false);
const [isFarmerDropped, setIsFarmerDropped] = useState(false);

const finalAudio = useRef(new Audio('/activity_2/AFTER_2_LEVEL.mp3'));
 const navigate = useNavigate();
  const [showLevel2Button, setShowLevel2Button] = useState(false);

useEffect(() => {
const storedUsername = localStorage.getItem('username');
if (storedUsername) {
setUsername(storedUsername);
}
}, []);

 useEffect(() => {
   if (showIntroVideo) {
    const video = introVideoRef.current;
    if (video) {
      video.play(); 
      video.onended = () => {
        setShowIntroVideo(false);
      };
    }
   }
  }, [showIntroVideo]);
// Pre-create audio objects
useEffect(() => {
  const allDropped = [
    isDroppedOnSledge2,
    isDroppedOnSledge3,
    isBallDropped,
  
    isCastleDropped,
    isGirlDropped,

    isPlaygroundDropped,
    isFlowerDropped,
   
    isDoctorDropped,
    isFarmerDropped,
   
  ].every(Boolean);

  if (allDropped) {
    const audio = finalAudio.current;
    audio.currentTime = 0;
    audio.play();

    const handleAudioEnd = () => {
      setShowLevel2Button(true);
    };

    audio.addEventListener('ended', handleAudioEnd);

    // Cleanup
    return () => {
      audio.removeEventListener('ended', handleAudioEnd);
    };
  }
}, [
  isDroppedOnSledge2,
  isDroppedOnSledge3,
  isBallDropped,
 
  isCastleDropped,
  isGirlDropped,

  isPlaygroundDropped,
  isFlowerDropped,

  isDoctorDropped,
  isFarmerDropped,

]);

// Configuration for each audio-GIF pair with custom timings (in milliseconds)

const handleDrop = (sledgeNumber) => {
  if (sledgeNumber === 3 && !isDroppedOnSledge3) {
    setIsDroppedOnSledge3(true);
    setTimeout(() => setIsRiverActive(true), 300);
  } else if (sledgeNumber === 2 && isRiverActive && !isDroppedOnSledge2) {
    setIsDroppedOnSledge2(true);
    setTimeout(() => setIsBallActive(true), 300); // Activate Ball cube next
  } else if (sledgeNumber === 3 && isBallActive && !isBallDropped) {
    setIsBallDropped(true);
    setTimeout(() => setIsCastleActive(true), 300);
  }else if (sledgeNumber === 2 && isCastleActive && !isCastleDropped) {
    setIsCastleDropped(true);
    setTimeout(() => setIsGirlActive(true), 300);
  }else if (sledgeNumber === 1 && isGirlActive && !isGirlDropped) {
    setIsGirlDropped(true);
     setTimeout(() => setIsPlaygroundActive(true), 300);
  } else if (sledgeNumber === 2 && isPlaygroundActive && !isPlaygroundDropped) {
    setIsPlaygroundDropped(true);
     setTimeout(() => setIsFlowerActive(true), 300);
  }else if (sledgeNumber === 3 && isFlowerActive && !isFlowerDropped) {
    setIsFlowerDropped(true);
  
     setTimeout(() => setIsDoctorActive(true), 300);
  }else if (sledgeNumber === 1 && isDoctorActive && !isDoctorDropped) {
    setIsDoctorDropped(true);
     setTimeout(() => setIsFarmerActive(true), 300);
   } else if (sledgeNumber === 1 && isFarmerActive && !isFarmerDropped) {
    setIsFarmerDropped(true);
    
    
  }
};



return (
<DndProvider backend={HTML5Backend}>
<div
style={{
backgroundColor: "white",
minHeight: "100vh",
display: "flex",
flexDirection: "column",
fontFamily: "'Comic Neue', sans-serif"
}}
>
    
      
  {showIntroVideo && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0,
            width: '100%', height: '100%',
            backgroundColor: 'black',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <video
              ref={introVideoRef}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              src={INTRO_VIDEO}
              type="video/mp4"
              playsInline
            />
          </div>
        )}
      

<style>
{`
@import url('https://fonts.googleapis.com/css2?family=Bakbak+One&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Sen:wght@800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Comic+Neue&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');
@media screen and (min-width: 1920px) {
.quiz-task {
font-size: 36px;
max-width: 600px;
}


}


.quiz-content {
flex: 1;
position: relative;
display: flex;
}

.header-tex{
position: absolute;
top: 0px;
right: 20px;
align-items: center;
margin-top:5px;
margin-right:0px;
margin-left:0px;
color: rgb(34, 123, 153);


}



.sledge-label {
  
    display: inline-block;
    background: linear-gradient(135deg, #9D242C, #9D242C);
    color: white;
    padding: 5px 30px;
    border-radius: 27px;
    font-size: 15px;
    font-weight: bold;
    font-family: 'Comic Neue', sans-serif;
    box-shadow: 0 6px 12px rgba(0,0,0,0.2);
    border: 3px solid #333;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-left:12px;
}

.sledge-label.PERSON {
    background: linear-gradient(135deg, #9D242C, #9D242C);
}

.sledge-label.PLACE {
    background: linear-gradient(135deg, #9D242C, #9D242C);
    
}

.sledge-label.THING {
    background: linear-gradient(135deg, #9D242C, #9D242C);
}

.sledge-labels-container {
    margin-top: -12px;
    width: 100%;
    padding: 10%;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 20px;
    box-shadow: 0 8px 16px rgba(0,0,0,0.1);
}

.label-row {
    display: flex;
    justify-content: center;
    gap: 340px;
}
.top-45 {
  top: 10%;
}


.rahultry{width:100%;
padding:0px;
margin-top:-30px;
}
`}
</style>




<main className="container-fluid p-0">


<Header />

 <div className="col-lg-12 col-md-12 col-sm-6 col-xs-6 position-fixed top-0 start-0 w-100 h-100 overflow-hidden">
  <video 
    src={STATEMENTS_BG_IMG1}
      className="w-100 h-100"
      style={{ objectFit: 'cover' }}
      autoPlay
      muted
      loop
      playsInline
  ></video>
   {showLevel2Button && (
  <button
    onClick={() => navigate('/resultNouns')}
    className="position-fixed top-45 start-50 translate-middle-x  bg-warning text-dark py-3 px-4 fs-1 fw-bold border border-warning shadow"
    style={{ zIndex: 2, borderRadius: '10px', fontFamily: 'Comic Neue, sans-serif' }}
  >
    FINISH
  </button>
)}

           {/* First Cube - Table */}
{!isDroppedOnSledge3 && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
    <DraggableItem
      setPosition={setPosition}
      initialPosition={{ top: '70px', left: '33%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">telescope</span>} // ms-n5 is closest to margin-left: -30%
      onSuccessfulDrop={() => {
        setIsDroppedOnSledge3(true);
        setTimeout(() => setIsRiverActive(true), 300);
      }}
      allowedSledge={3}
    />
  </div>
)}


{/* Second Cube - River */}
{isRiverActive && !isDroppedOnSledge2 && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
  initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">aquarium</span>} 
    onSuccessfulDrop={() => {
      setIsDroppedOnSledge2(true);  // This will hide the draggable River
    }}
    allowedSledge={2}
  />
  </div>
)}

{/* Third Cube - Ball */}
{isBallActive && !isBallDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
    initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">instrument</span>} 
    onSuccessfulDrop={() => {
      setIsBallDropped(true); // Remove it once dropped
    }}
    allowedSledge={3}
  />
  </div>
)}

{/* Fourth Cube - Teacher */}

{isCastleActive && !isCastleDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
    initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">laboratory</span>} 
    onSuccessfulDrop={() => {
      setIsCastleDropped(true); // Remove it once dropped
    }}
    allowedSledge={2}
  />
  </div>
)}

{isGirlActive && !isGirlDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
    initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">scientist</span>} 
    onSuccessfulDrop={() => {
      setIsGirlDropped(true); // Remove it once dropped
    }}
    allowedSledge={1}
  />
  </div>
)}
{isPlaygroundActive && !isPlaygroundDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
     initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">museum</span>} 
    onSuccessfulDrop={() => {
      setIsPlaygroundDropped(true); // Remove it once dropped
    }}
    allowedSledge={2}
  />
  </div>
)}
{isFlowerActive && !isFlowerDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
     initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">artifact</span>} 
    onSuccessfulDrop={() => {
      setIsFlowerDropped(true); // Remove it once dropped
    }}
    allowedSledge={3}
  />
  </div>
)}

{isDoctorActive && !isDoctorDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
     initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">firefighter</span>} 
    onSuccessfulDrop={() => {
      setIsDoctorDropped(true); // Remove it once dropped
    }}
    allowedSledge={1}
  />
  </div>
)}
{isFarmerActive && !isFarmerDropped && (
  <div className="position-absolute top-45 start-50 translate-middle-x" >
  <DraggableItem
    setPosition={setPosition}
    initialPosition={{ top: '80px', left: '30%' }} // this still needs to be passed if your DraggableItem logic depends on it
      label={<span className="ms-n5">musician</span>} 
    onSuccessfulDrop={() => {
      setIsFarmerDropped(true); // Remove it once dropped
    }}
    allowedSledge={1}
  />
  </div>
)}


            <div className="position-absolute top-0 start-50 translate-middle-x" style={{ zIndex: 1, marginTop: '560px' }}>
              <div className="d-flex flex-column align-items-center">
                <div className="d-flex justify-content-center gap-3">
                 <DroppableSledge sledgeNumber={1} onDrop={handleDrop}>
  <div className="sledge-container">
    <img src="/activity_2/sledge 1.png" alt="Sledge 1" style={{ width: '390px' }} />
    
  {isGirlDropped && (
  <div style={{ position: 'absolute', top: '32%', left: '43%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '153px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '55%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        scientist
      </div>
    </div>
  </div>
)}
 {isDoctorDropped && (
  <div style={{ position: 'absolute', top: '-5%', left: '43%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '60%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        firefighter
      </div>
    </div>
  </div>
)}
   {isFarmerDropped && (
  <div style={{ position: 'absolute', top: '-40%', left: '43%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '60%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        musician
      </div>
    </div>
  </div>
)}
  </div>
</DroppableSledge>

<DroppableSledge sledgeNumber={2} onDrop={handleDrop}>
  <div className="sledge-container">
    <img src="/activity_2/sledge 2.png" alt="Sledge 2" style={{ width: '390px' }} />
    {isDroppedOnSledge2 && (
      <div style={{
        position: 'absolute',
        top: '32%',
        left: '45%',
        transform: 'translate(-50%, -50%)',
        width: '150px',
        height: 'auto',
        zIndex: 5,
      }}>
        <div style={{ position: 'relative', width: '100%' }}>
          <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '51%',
            transform: 'translate(-50%, -50%)',
            fontSize: '30px',
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
          }}>
            aquarium
          </div>
        </div>
      </div>
    )}
    {isCastleDropped && (
  <div style={{ position: 'absolute', top: '-5%', left: '43%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '60%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        laboratory
      </div>
    </div>
  </div>
)}
{isPlaygroundDropped && (
  <div style={{ position: 'absolute', top: '-39%', left: '43%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '59%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        museum
      </div>
    </div>
  </div>
)}

  </div>
</DroppableSledge>

<DroppableSledge sledgeNumber={3} onDrop={handleDrop}>
  <div className="sledge-container">
    <img src="/activity_2/sledge 3.png" alt="Sledge 3" style={{ width: '390px' }} />
   {isDroppedOnSledge3 && (
  <div style={{ position: 'absolute', top: '31%', left: '45%', transform: 'translate(-50%, -50%)' }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '177%', height: '117px' }} />
     <div style={{
        position: 'absolute',
        top: '53%',
        left: '85%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>telescope</div>
    </div>
  </div>
)}


{isBallDropped && (
  <div style={{ position: 'absolute', top: '-6%', left: '50%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '147px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '52%',
        left: '55%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        instrument
      </div>
    </div>
  </div>
)}

{isFlowerDropped && (
  <div style={{ position: 'absolute', top: '-41%', left: '50%', transform: 'translate(-50%, -50%)', width: '130px', height: 'auto', zIndex: 5 }}>
    <div style={{ position: 'relative', width: '100%' }}>
      <img src="/woodencrate.jpg" alt="Ice Cube" style={{ width: '150px', height: '115px' }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '58%',
        transform: 'translate(-50%, -50%)',
        fontSize: '30px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      }}>
        artifact
      </div>
    </div>
  </div>
)}

  </div>
</DroppableSledge>

                </div>

                {/* <div className="label-row mt-2">
                  <span className="sledge-label PERSON">PERSON</span>
                  <span className="sledge-label PLACE">PLACE</span>
                  <span className="sledge-label THING">THING</span>
                </div> */}
              </div>
            </div>
          </div>
        </main>
      </div>
    </DndProvider>
  );
};

export default Level2;