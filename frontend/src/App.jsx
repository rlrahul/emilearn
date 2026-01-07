import {React, useState} from 'react'
import './fonts.css'
import {Routes,Route} from 'react-router-dom'
// REMOVE THIS LINE: import { ElevenLabsConversationProvider } from '@elevenlabs/react'
import Login from './components/Login'
import Sidebar from './components/Sidebar'
import Home from './components/Home'
import Register from './components/Register'
import Logout from './components/Logout';
import MainDash from './components/main_dash'
import Nouns from './components/Nouns'
import NounsPageOne from './components/NounsPageOne.jsx'
import QuizOneIntro from './components/QuizOneIntro'
import QuizPageOne from './components/QuizPageOne'
import QuizThreeIntro from './components/QuizTreeIntro'
import QuizTwoUpdated from './components/QuizTwoUpdated'
import Noun4 from './components/noun4'
import NounsNPTL7 from './components/NounsNPTL7.jsx'
import NounsL8 from './components/NounsL8.jsx'
import NounL9 from './components/NounL9.jsx'
import ResultPageNouns from './components/ResultPageNouns'
import Commandsone from './components/Commandsone'
import CommandPageTwo from "./components/commandpagetwo.jsx";
import Commandsthree from './components/Commandsthree'
import Commandsfour from './components/Commandsfour'
import ResultPageCommands from './components/ResultPageCommands.jsx'
import Welcome from './components/Welcome'
import WarmUpSession from './components/WarmUpSession.jsx'
import InteractiveVideoQuiz from './components/InteractiveVideoQuiz.jsx'
import PlenarySession from './components/PlenarySession.jsx'
import WarmUpSessionCommands from './components/WarmUpSessionCommands.jsx'
import QuizoneYearone from './components/QuizoneYearone.jsx'
import QuiztwoYearone from './components/QuiztwoYearone.jsx'
import QuizthreeYearone from './components/QuizthreeYearone.jsx'
import CommandPagefour from './components/CommandPagefour.jsx'
import CommandPagethree from './components/CommandPagethree.jsx'
import WarmUpYearone from './components/WarmUpYearone.jsx'
import InteractiveQuizYearone from './components/InteractiveQuizYearone.jsx'
import CommandsPlenarySession from './components/CommandsPlenarySession.jsx'
import VideoQuiz from './components/VideoQuiz.jsx'
import VoiceAgentUI from './components/VoiceAgentUI.jsx'
import WarmupCommand from './components/WarmupCommand.jsx'
import IntroSequence from './components/IntroSequence';



function App() {
  return (
    // REMOVE THE PROVIDER WRAPPER
    <Routes>
      <Route path="/" element={<Login/>}/>
      <Route path="/Home" element={<Home/>}/>
      <Route path='/register' element={<Register/>}/> 
      <Route path='/sidebar' element={<Sidebar/>}/>    
      <Route path="/logout" element={<Logout />} />
      <Route path="/dash" element={<MainDash />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path='/nouns' element={<Nouns/>}/>
      <Route path="/NounsPageOne" element={<NounsPageOne/>}/>
      <Route path="/quizoneintro" element={<QuizOneIntro/>} />
      <Route path='/quizone' element={<QuizPageOne/>}/>
      <Route path="/quiztwointro" element={<QuizThreeIntro/>}/>
      <Route path="/nounstwo" element={<QuizTwoUpdated/>}/>

      <Route path="/nounsthree" element={<Noun4/>} />
    
      <Route path='/NounsNPTL7'element={<NounsNPTL7/>} />
      <Route path="/nounsl8" element={<NounsL8 />} />
      <Route path="/NounL9" element={<NounL9/>}/>
      <Route path='/resultNouns' element={<ResultPageNouns/>}/>
      <Route path='/interactivevideoquiz' element={<InteractiveVideoQuiz/>}/>

      <Route path="/commandsone" element={<Commandsone />} />
      <Route path="/commandpagetwo" element={<CommandPageTwo />} />
      <Route path="/commandsthree" element={<Commandsthree />} />
      <Route path="/commandsfour" element={<Commandsfour />} />
      <Route path="/resultpagecommands" element={<ResultPageCommands/>}/>
      <Route path='/warmup' element={<WarmUpSession />} />
      <Route path="/plenarysession" element={<PlenarySession />} />
      <Route path="/warmupcommands" element={<WarmUpSessionCommands />} />
      <Route path="/QuizoneYearone" element={<QuizoneYearone />} />
      <Route path="/QuiztwoYearone" element={<QuiztwoYearone />} />
      <Route path="/QuizthreeYearone" element={<QuizthreeYearone />} />
      <Route path="/CommandPagefour" element={<CommandPagefour />} />
      <Route path="/CommandPagethree" element={<CommandPagethree />} />
      <Route path="/WarmUpYearone" element={<WarmUpYearone />} />
      <Route path="/InteractiveQuizYearone" element={<InteractiveQuizYearone />} />
      <Route path="/CommandsPlenarySession" element={<CommandsPlenarySession />} />
      <Route path='/VideoQuiz' element={<VideoQuiz />} />
      <Route path='/VoiceAgentUI' element={<VoiceAgentUI />} />
      <Route path='/WarmupCommandvideo' element={<WarmupCommand />} />
      <Route path='/intro' element={<IntroSequence />} />
    </Routes>
  )
}

export default App