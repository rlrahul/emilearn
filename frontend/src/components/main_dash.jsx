import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import "./DashboardPage.css";

const BANNER_BG_IMG = "/Frame (2).png";
const WELCOME_BEAR_IMG = '/beargif.gif';        
const CONGRATS_BADGE_IMG = '/congrats.png';

const styles = {
  animatedCard: {
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.3s ease-in-out',
    '&:hover': {
      transform: 'translateY(-5px)',
    }
  }
};

const MainDash = () => {
  const [username, setUsername] = useState("");

  useEffect(() => {
    // Inject Bootstrap CSS
    const bootstrapCSS = document.createElement('link');
    bootstrapCSS.rel = 'stylesheet';
    bootstrapCSS.href = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
    bootstrapCSS.integrity = 'sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH';
    bootstrapCSS.crossOrigin = 'anonymous';
    document.head.appendChild(bootstrapCSS);

    // Inject Bootstrap JS (optional)
    const bootstrapJS = document.createElement('script');
    bootstrapJS.src = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js';
    bootstrapJS.integrity = 'sha384-w76A2z02tPqdjfu2O2F3cHu91W+Xp+5x1L1YFBs2rjZV0h+XjCk5x0f5rJGpXh0E';
    bootstrapJS.crossOrigin = 'anonymous';
    document.body.appendChild(bootstrapJS);

    // Load username
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }

    // Cleanup on unmount
    return () => {
      document.head.removeChild(bootstrapCSS);
      document.body.removeChild(bootstrapJS);
    };
  }, []);

  return (
    <div className="container-fluid p-0" style={{ paddingTop: '60px' }}>
      <Header />
      <div className="row g-0">
        <div className="col-lg-2 col-md-2 bg-light border-end">
          <Sidebar /> 
        </div>

        <div className="col-lg-10 col-md-10">
          <div className="p-4">
            <div className="row">
              <div className="col-lg-9 col-md-9 col-sm-9 col-xs-9" style={{ backgroundImage: `url(/Frame (2).png`, backgroundSize: `cover`, backgroundPosition: 'center', padding:'0rem',borderRadius:'20px'}}>
                
              <section className='welcome-banner'>
							<div className='banner-content-wrapper'>
								<img
									src={'/Frame_2.png'}
									alt=''
									className='banner-background-image'
								/>
								<div className='banner-text-content'>
									<h2 className='banner-title'>
										Welcome Back,{username.toUpperCase() || "Guest"}!
									</h2>
									<p className='banner-description'>
										Lorem ipsum dolor sit amet, consectetur adipiscing elit.
										Pellentesque quam felis, maximus a ornare in, pellentesque
										eget turpis.
									</p>
								</div>
								<div className='banner-bear-container'>
									<img
										src={WELCOME_BEAR_IMG}
										alt='Welcome Bear'
										className='banner-bear'
									/>
								</div>
							</div>
							
						</section>
              </div>
              <div className="col-lg-3 col-md-3 align-content-center">
                <div className="card text-center p-3" style={{width: '100%', height: '100%'}}>
                  <h4 style={{ fontFamily:'Poppins' }}>CONGRATULATIONS</h4>
                  <img style={{ width:'50%', height:'50%', alignSelf:'center' }}
                    src={CONGRATS_BADGE_IMG}
                    alt='Congratulations Badge'
                  />
                  <p style={{ fontSize:'1.2rem' }}>LEVEL 1 - Super champ</p>
                </div>
              </div>
            </div>
          </div>

          <div className="container-fluid px-4">
            <div className="row g-4">
              <div className="col-md-3">
                <Link to="/nouns" className="class-card">
                  <img src="/cover/NOUNS.svg" alt="Nouns" className="class-card-bg" />
                  
                </Link>
              </div>
               
            
              <div className="col-md-3">
                <Link to="/CommonNounsLevel1_1" className="class-card">
                  <img src="/nouns/common nouns card.jpeg" alt="Statements" className="class-card-bg" />
                  
                </Link>
              </div>
              <div className="col-md-3">
                <div
  onClick={() => {
    sessionStorage.setItem('autoplayProperNoun', 'true');
    window.location.href = '/PN1L1';
  }}
  className="class-card"
  style={{ cursor: 'pointer' }}
>
  <img src="/cover/PROPERNOUNS.svg" alt="Proper Nouns" className="class-card-bg" />
</div>


              </div>
              <div className="col-md-3">
                <Link to="/pluralnounslevel1" className="class-card">
                  <img src="/PLURAL NOUNS.png" alt="plural nouns" className="class-card-bg" />
                  
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/Compoundsone" className="class-card">
                  <img src="/cover/compound_nouns.jpg" alt="Statements" className="class-card-bg" />
                  
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/ItsAnditsLevel1_1" className="class-card">
                  <img src="/public/ITS.jpg" alt="Its/It's" className="class-card-bg" />
              
                </Link>
              </div>
              
              <div className="col-md-3">
                <Link to="/Commandsone" className="class-card">
                  <img src="/cover/COMMANDS.svg" alt="Commands" className="class-card-bg" />
              
                </Link>
              </div>
              
               <div className="col-md-3">
                <Link to="/compintro" className="class-card">
                  <img src="/cover/COMPREHENSION.svg" alt="Comprehension" className="class-card-bg" />
                 
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/comma1" className="class-card">
                  <img src="/cover/commas.jpg" alt="Comprehension" className="class-card-bg" />
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/adjectivelevelone" className="class-card">
                  <img src="/cover/ADJECTIVES.svg" alt="Adjectives" className="class-card-bg" />
                 
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/gamethree" className="class-card">
                  <img src="/cover/CAPITALLETTERS.svg" alt="Capital Letters" className="class-card-bg" />
                  
                </Link>
              </div>
             
              <div className="col-md-3">
                <Link to="/adverbpage1" className="class-card">
                  <img src="/cover/Adverb.png" alt="Nouns Phrases" className="class-card-bg" />
                </Link>
              </div>
            </div>
 {/* <div className="col-md-3">
                <Link to="/verbsPProgressive1L1" className="class-card">
                  <img src="/cover/VERBS PRESENT PROGRESSIVE.jpg" alt="Nouns Phrases" className="class-card-bg" />
                </Link>
              </div>

            <div className="row g-4" style={{ marginTop:'1.5rem'}}>
              <div className="col-md-3">
                <Link to="/nounphrase" className="class-card">
                  <img src="/cover/NOUN PHRASES.png" alt="Nouns Phrases" className="class-card-bg" />
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/ExclamationL1Subskill1A" className="class-card">
                  <img src="/cover/exclamations.png" alt="Nouns Phrases" className="class-card-bg" />
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/SimPT1L1A" className="class-card">
                  <img src="/cover/VERBS PAST TENSE.png" alt="Nouns Phrases" className="class-card-bg" />
                </Link>
              </div>
              
              
              <div className="col-md-3">
                <div
  onClick={() => {
    sessionStorage.setItem('autoplayProperNoun', 'true');
    window.location.href = '/propernounsgame1';
  }}
  className="class-card"
  style={{ cursor: 'pointer' }}
>
  <img src="/cover/PROPERNOUNS.svg" alt="Proper Nouns" className="class-card-bg" />
</div>

              </div>
              
              <div className="col-md-3">
                <Link to="/gkone" className="class-card">
                  <img src="/cover/GENERALKNOWLEDGE.svg" alt="General Knowledge" className="class-card-bg" />
               
                </Link>
              </div>
               
              <div className="col-md-3">
                <Link to="/verbpresenttense" className="class-card">
                
                  <img src="/cover/Verbs Present.jpg" alt="Statements" className="class-card-bg" />
                  
                </Link>
              </div>
            </div>


            <div className="row g-4" style={{ marginTop:'1.5rem'}}>
              
                <div className="col-md-3">
                <Link to="/StatementOneIntro" className="class-card">
                  <img src="/cover/STATEMENTS.svg" alt="Statements" className="class-card-bg" />
                  
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/compoundpageone" className="class-card">
                  <img src="/cover/COMPOUNDWORDS.svg" alt="Compound Words" className="class-card-bg" />
                  
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/apostrophesone" className="class-card">
                  <img src="/cover/APOSTROPHE.svg" alt="Apostrophes" className="class-card-bg" />
                 
                </Link>
              </div>
            </div>


            <div className="row g-4" style={{ marginTop:'1.5rem'}}>
              <div className="col-md-3">
                <Link to="/spellingPageOne" className="class-card">
                  <img src="/cover/SPELLINGS.svg" alt="Spellings" className="class-card-bg" />
                  
                </Link>
              </div>
              
              <div className="col-md-3">
                <Link to="/Verbsfour" className="class-card">
                  <img src="/cover/VERBS.svg" alt="Verbs" className="class-card-bg" />
                 
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/gkone" className="class-card">
                  <img src="/cover/GENERALKNOWLEDGE.svg" alt="General Knowledge" className="class-card-bg" />
                 
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/homophonesOne" className="class-card">
                  <img src="/cover/HOMOPHONES.svg" alt="Verbs" className="class-card-bg" />
                 
                </Link>
              </div>
</div>
<div className="row g-4" style={{ marginTop:'1.5rem'}}>
              <div className="col-md-3">
                <Link to="/contractionone" className="class-card">
                  <img src="/cover/COMMANDS.svg" alt="Verbs" className="class-card-bg" />
                 
                </Link>
              </div>
              <div className="col-md-3">
                <Link to="/Compoundsone" className="class-card">
                  <img src="/cover/HOMOPHONES.svg" alt="Verbs" className="class-card-bg" />
                 
                </Link>
              </div>
            

            <div className="col-md-3">
                <Link to="/ArticlesLevel4_page1" className="class-card">
                  <img src="/cover/HOMOPHONES.svg" alt="Verbs" className="class-card-bg" />
                 
                </Link>
              </div>
            
            
              <div className="col-md-3">
                <Link to="/adverbpage1" className="class-card">
                  <img src="/cover/SPELLINGS.svg" alt="Adverbs" className="class-card-bg" />
                  
                </Link>
              </div> */}

{/* </div> */}
</div>
          
        </div>
      </div>
    </div>
  );
};

export default MainDash;
