import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LilyPadBridge, ShapePatterns, RocketLaunch, KangarooHops, FlowerGarden, TrainBuilder, StarConstellations, GumballMachine } from './Stations';

// Using simple emojis since lucide-react might not perfectly match the new CSS class styles.
// But we can still import them if we want. We'll use emojis to match the reference repo's vibe exactly.

const PHASES = ["welcome", "wonder", "story", "simulate", "practice", "reflect"];

export default function App() {
  const [phase, setPhase] = useState("welcome");
  const [practiceScore, setPracticeScore] = useState({ correct: 0, total: 10 });
  const [audioEnabled, setAudioEnabled] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    const imagesToPreload = ["/story_bg.png", "/story_slide2.png", "/story_slide3.png"];
    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
    });

    const audiosToPreload = ["welcome", "wonder", "story1", "story2", "story3", "story4", "station0", "station1", "station2", "station3", "station4", "station5", "station6", "station7", "feedback_correct", "feedback_wrong", "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10", "reflect"];
    audiosToPreload.forEach(key => {
      const a = new Audio(`/audio/${key}.mp3`);
      a.preload = "auto";
    });
  }, []);

  const playAudio = (fileKey) => {
    if (!audioEnabled) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    audioRef.current = new Audio(`/audio/${fileKey}.mp3`);
    if (fileKey.includes("story")) {
      audioRef.current.playbackRate = 0.85; // Removed Wonder from slow down
    }
    audioRef.current.play().catch(e => console.log('Audio play blocked:', e));
  };

  const playFeedback = (type) => {
    if (!audioEnabled) return;
    stopAudio();
    audioRef.current = new Audio(`/audio/feedback_${type}.mp3`);
    audioRef.current.play().catch(e => console.log('Audio play blocked:', e));
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const toggleAudio = () => {
    const newAudioState = !audioEnabled;
    setAudioEnabled(newAudioState);
    if (!newAudioState) {
      stopAudio();
      window.speechSynthesis.cancel();
    }
  };

  const handleNext = () => {
    stopAudio();
    const phaseIndex = PHASES.indexOf(phase);
    if (phaseIndex < PHASES.length - 1) {
      setPhase(PHASES[phaseIndex + 1]);
    }
  };

  return (
    <div className="app-container">
      {/* Home Button */}
      <button className="home-btn" onClick={() => { stopAudio(); setPhase("welcome"); }}>
        🏠 Home
      </button>

      {/* Audio Toggle Button */}
      <button className="audio-toggle-btn" onClick={toggleAudio}>
        {audioEnabled ? '🔊' : '🔇'}
      </button>

      {/* Floating Numbers Background */}
      <div className="floating-numbers">
        {[2, 4, 6, 8, 10, 12, 5, 10, 15, 20].map((num, i) => (
          <span 
            key={i} 
            className="floating-number"
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${20 + Math.random() * 10}s`
            }}
          >
            {num}
          </span>
        ))}
      </div>

      {/* Journey Bar */}
      {phase !== "welcome" && (
        <div className="journey-bar">
          {[
            { id: "wonder", icon: "🔍", label: "Wonder" },
            { id: "story", icon: "📖", label: "Story" },
            { id: "simulate", icon: "🧪", label: "Simulate" },
            { id: "practice", icon: "🎯", label: "Practice" },
            { id: "reflect", icon: "📓", label: "Reflect" }
          ].map((step, idx) => {
            const isActive = phase === step.id;
            const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
            return (
              <React.Fragment key={step.id}>
                <div className={`journey-step ${isActive ? 'active' : ''} ${isPast ? 'completed' : ''}`}>
                  <div className="journey-step-dot">{isActive ? step.icon : isPast ? '✓' : step.icon}</div>
                  <span className="journey-step-label" style={{marginLeft: 6}}>{step.label}</span>
                </div>
                {idx < 4 && <div className={`journey-connector ${isPast ? 'filled' : ''}`} />}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Phase Content */}
      <AnimatePresence mode="wait">
        {phase === "welcome" && <WelcomeScreen key="welcome" onStart={handleNext} playAudio={playAudio} audioEnabled={audioEnabled} />}
        {phase === "wonder" && <WonderPhase key="wonder" onNext={handleNext} playAudio={playAudio} stopAudio={stopAudio} audioEnabled={audioEnabled} />}
        {phase === "story" && <StoryPhase key="story" onNext={handleNext} playAudio={playAudio} stopAudio={stopAudio} audioEnabled={audioEnabled} />}
        {phase === "simulate" && <SimulatePhase key="simulate" onNext={handleNext} audioEnabled={audioEnabled} playFeedback={playFeedback} playAudio={playAudio} />}
        {phase === "practice" && <PracticePhase key="practice" onNext={handleNext} onComplete={setPracticeScore} playAudio={playAudio} playFeedback={playFeedback} audioEnabled={audioEnabled} />}
        {phase === "reflect" && <ReflectPhase key="reflect" score={practiceScore} onRestart={() => setPhase("welcome")} playAudio={playAudio} stopAudio={stopAudio} audioEnabled={audioEnabled} />}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               WELCOME SCREEN                               */
/* -------------------------------------------------------------------------- */
function WelcomeScreen({ onStart, playAudio, audioEnabled }) {
  const [introPlayed, setIntroPlayed] = useState(false);

  useEffect(() => {
    if (audioEnabled && introPlayed) {
      playAudio("welcome");
    }
  }, [audioEnabled]);

  const handleStartLearning = () => {
    if (audioEnabled) playAudio("welcome");
    setIntroPlayed(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -20 }}
      className="intro-screen"
    >
      <div className="intro-badge">🔍 Welcome to Patterns</div>
      <h1 className="intro-title">Number Patterns: <br/><span style={{color: 'var(--gold)'}}>Crack the Code</span></h1>
      
      <div className="mascot-container">
        <div className="mascot happy">🕵️</div>
        <div className="speech-bubble">Ready to find the secret rule?</div>
      </div>

      <p className="intro-desc">
        Join Detective Leo on a journey to discover the hidden rules behind sequences of numbers and predict what comes next!
      </p>

      {!introPlayed ? (
        <button className="btn btn-primary intro-start-btn" onClick={handleStartLearning}>
          📖 Start Learning
        </button>
      ) : (
        <button className="btn btn-green intro-start-btn" onClick={onStart}>
          ✨ Begin Your Journey!
        </button>
      )}

      <div className="intro-journey-map">
        <div className="intro-journey-title">Your Learning Journey</div>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "Spot the clue" },
            { icon: "📖", label: "Story", desc: "Hear the tale" },
            { icon: "🧪", label: "Simulate", desc: "Build patterns" },
            { icon: "🎯", label: "Practice", desc: "Test your skills" },
            { icon: "📓", label: "Reflect", desc: "What did you learn?" }
          ].map((step, i) => (
            <React.Fragment key={i}>
              <div className="intro-journey-step">
                <div className="intro-journey-icon">{step.icon}</div>
                <div className="intro-journey-info">
                  <div className="intro-journey-label">{step.label}</div>
                  <div className="intro-journey-desc">{step.desc}</div>
                </div>
              </div>
              {i < 4 && <div className="intro-journey-arrow">→</div>}
            </React.Fragment>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                1. WONDER                                   */
/* -------------------------------------------------------------------------- */
function WonderPhase({ onNext, playAudio, stopAudio, audioEnabled }) {
  const [revealed, setRevealed] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (audioEnabled) {
      playAudio(revealed ? "wonder_revealed" : "wonder");
    }
  }, [audioEnabled, revealed]);

  useEffect(() => {
    const p = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      emoji: ["🔢", "✨", "🔍", "❓"][i % 4],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.5 + Math.random() * 1.5,
    }));
    setParticles(p);
  }, []);

  const handleReveal = () => {
    if (!revealed) {
      setRevealed(true);
      playAudio("wonder_revealed");
    }
  };

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {particles.map(p => (
          <span key={p.id} className="wonder-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            fontSize: `${p.size}rem`,
          }}>{p.emoji}</span>
        ))}
      </div>
      
      <div className="wonder-content">
        <div className={`wonder-qmark revealed`} onClick={handleReveal} style={{cursor: 'pointer'}}>
          <span className="wonder-qmark-icon">{revealed ? '10' : '?'}</span>
          <div className="wonder-qmark-glow" />
        </div>
        
        <div className={`wonder-mascot visible`}>
          <div className="mascot thinking">🕵️</div>
          <div className="speech-bubble wonder-bubble">
            {revealed ? "It's 10! The secret rule is to add 2 every time!" : "Have you ever wondered how numbers can form magical sequences? What number is hidden under the question mark?"}
          </div>
        </div>

        <div className={`wonder-question-card visible`}>
          <div className="wonder-emoji">🔍</div>
          <h2 className="wonder-question-text">The Missing Number Mystery</h2>
          <p className="wonder-subtext">Look at these numbered stepping stones: 2, 4, 6, 8... ❓</p>
        </div>

        <motion.button 
          initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}
          className="btn btn-wonder visible" 
          onClick={() => { stopAudio(); onNext(); }}
          style={{ marginTop: 24 }}
        >
          <span className="wonder-btn-sparkle">✨</span>
          Let's hear a story
          <span className="wonder-btn-sparkle">✨</span>
        </motion.button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                2. STORY                                    */
/* -------------------------------------------------------------------------- */
function StoryPhase({ onNext, playAudio, stopAudio, audioEnabled }) {
  const [step, setStep] = useState(0);

  const storyParts = [
    { 
      text: "Detective Leo needed to cross the Magic River, but the bridge was broken! He had to use the floating lily pads.", 
      audio: "story1",
      image: "/story_bg.png"
    },
    { 
      text: "The first lily pad had a '5' painted on it. The next one had a '10'.", 
      audio: "story2",
      image: "/story_slide2.png"
    },
    { 
      text: "I see a pattern! said Leo. The numbers are growing by 5 every time. The rule is +5!", 
      audio: "story3",
      image: "/story_slide3.png"
    },
    { 
      text: "Following the +5 rule, he safely hopped to 15, then 20, and reached the other side. Patterns help us predict what comes next!", 
      audio: "story4",
      image: "/story_slide3.png"
    }
  ];

  useEffect(() => {
    if (audioEnabled) {
      playAudio(storyParts[step].audio);
    }
  }, [step, audioEnabled]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar">
          <div className="story-progress-fill" style={{ width: `${((step + 1) / storyParts.length) * 100}%` }} />
        </div>
        <span className="story-progress-label">{step + 1} / {storyParts.length}</span>
      </div>

      <div className="story-card">
        <div className="story-image-section">
          <img src={storyParts[step].image} alt={`Story part ${step + 1}`} className="story-image" />
          <div className="story-image-overlay" />
        </div>
        
        <div className="story-text-section">
          <h2 className="story-title">The Magic River</h2>
          <div className="story-text revealed">
            {storyParts[step].text}
          </div>
          
          <div className="story-mascot">
            <div className="mascot" style={{width: 50, height: 50, fontSize: '1.5rem'}}>🕵️</div>
            <span style={{fontSize: '0.9rem', color: 'var(--text-muted)'}}>Detective Leo</span>
          </div>
        </div>
      </div>

      <div className="story-nav">
        <button 
          className="btn btn-outline btn-sm" 
          onClick={() => { stopAudio(); setStep(s => s - 1); }} 
          style={{ visibility: step > 0 ? 'visible' : 'hidden' }}
        >
          ← Back
        </button>
        
        <div className="story-dots">
          {storyParts.map((_, i) => (
            <div key={i} className={`story-dot ${i === step ? 'active' : i < step ? 'completed' : ''}`} />
          ))}
        </div>

        {step < storyParts.length - 1 ? (
          <button className="btn btn-primary btn-sm" onClick={() => { stopAudio(); setStep(s => s + 1); }}>
            Next →
          </button>
        ) : (
          <button className="btn btn-green btn-sm" onClick={() => { stopAudio(); onNext(); }}>
            Start Building!
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                3. SIMULATE                                 */
/* -------------------------------------------------------------------------- */
const SIMULATION_STATIONS = [
  { id: 'bridge', title: 'Lily Pad Bridge', icon: '🐸' },
  { id: 'blocks', title: 'Shape Patterns', icon: '🧱' },
  { id: 'rocket', title: 'Rocket Launch', icon: '🚀' },
  { id: 'kangaroo', title: 'Kangaroo Hops', icon: '🦘' },
  { id: 'flower', title: 'Flower Garden', icon: '🌸' },
  { id: 'train', title: 'Train Builder', icon: '🚂' },
  { id: 'stars', title: 'Star Constellations', icon: '🌌' },
  { id: 'gumball', title: 'Gumball Machine', icon: '🍬' }
];

function SimulatePhase({ onNext, audioEnabled, playFeedback, playAudio }) {
  const [stationIdx, setStationIdx] = useState(0);
  const currentStation = SIMULATION_STATIONS[stationIdx];

  useEffect(() => {
    if (audioEnabled) {
      playAudio('station' + stationIdx);
    }
  }, [stationIdx, audioEnabled]);

  const stationStyles = [
    { background: 'linear-gradient(135deg, #00332c, #006655)', border: '2px solid #009980', boxShadow: '0 8px 32px rgba(0, 153, 128, 0.4)' },
    { background: 'linear-gradient(135deg, #4d1a00, #802b00)', border: '2px solid #cc4400', boxShadow: '0 8px 32px rgba(204, 68, 0, 0.4)' },
    { background: 'linear-gradient(135deg, #1a0033, #330066)', border: '2px solid #6600cc', boxShadow: '0 8px 32px rgba(102, 0, 204, 0.4)' },
    { background: 'linear-gradient(135deg, #4d3300, #805500)', border: '2px solid #cc8800', boxShadow: '0 8px 32px rgba(204, 136, 0, 0.4)' },
    { background: 'linear-gradient(135deg, #330033, #660066)', border: '2px solid #cc00cc', boxShadow: '0 8px 32px rgba(204, 0, 204, 0.4)' },
    { background: 'linear-gradient(135deg, #001a33, #003366)', border: '2px solid #0066cc', boxShadow: '0 8px 32px rgba(0, 102, 204, 0.4)' },
    { background: 'linear-gradient(135deg, #00001a, #000033)', border: '2px solid #000066', boxShadow: '0 8px 32px rgba(0, 0, 102, 0.4)' },
    { background: 'linear-gradient(135deg, #33001a, #660033)', border: '2px solid #cc0066', boxShadow: '0 8px 32px rgba(204, 0, 102, 0.4)' }
  ];

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <h3 className="simulate-label">🧪 Simulate</h3>
        <p className="simulate-sublabel">Experiment and build your own patterns!</p>
      </div>
      
      <div className="progress-dots" style={{flexWrap: 'wrap'}}>
        {SIMULATION_STATIONS.map((s, i) => (
          <div key={i} className="simulate-dot-wrapper">
            <div className={`progress-dot ${i === stationIdx ? 'active' : i < stationIdx ? 'completed' : ''}`} onClick={() => setStationIdx(i)} style={{cursor: 'pointer'}} />
            <span className="simulate-dot-label">{s.icon}</span>
          </div>
        ))}
      </div>

      <motion.div 
        key={stationIdx}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card" 
        style={{ 
          maxWidth: 1000, width: '100%', position: 'relative', 
          transition: 'all 0.5s ease',
          ...stationStyles[stationIdx]
        }}
      >
        <div className="station-header">
          <h2>{currentStation.icon} {currentStation.title}</h2>
        </div>

        {currentStation.id === 'bridge' && <LilyPadBridge playFeedback={playFeedback} />}
        {currentStation.id === 'blocks' && <ShapePatterns playFeedback={playFeedback} />}
        {currentStation.id === 'rocket' && <RocketLaunch playFeedback={playFeedback} />}
        {currentStation.id === 'kangaroo' && <KangarooHops playFeedback={playFeedback} />}
        {currentStation.id === 'flower' && <FlowerGarden playFeedback={playFeedback} />}
        {currentStation.id === 'train' && <TrainBuilder playFeedback={playFeedback} />}
        {currentStation.id === 'stars' && <StarConstellations playFeedback={playFeedback} />}
        {currentStation.id === 'gumball' && <GumballMachine playFeedback={playFeedback} />}

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
          {stationIdx < SIMULATION_STATIONS.length - 1 ? (
            <button className="btn btn-outline" onClick={() => setStationIdx(s => s + 1)}>
              Next Station →
            </button>
          ) : (
            <button className="btn btn-primary" onClick={onNext}>
              Ready to Practice!
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                4. PRACTICE (Formally PLAY)                 */
/* -------------------------------------------------------------------------- */
const STATIC_QUESTIONS = [
  { id: "q1", prompt: "Fill in the missing block in the pattern! 2, 4, blank, 8, 10.", mode: "missing", seq: [2, 4, "?", 8, 10], ans: "6", opts: ["6", "5", "10", "4"], lvlName: "Level 1: Novice" },
  { id: "q2", prompt: "Which block comes next in the sequence? 10, 20, 30, 40, blank.", mode: "next", seq: [10, 20, 30, 40], ans: "50", opts: ["50", "45", "60", "40"], lvlName: "Level 1: Novice" },
  { id: "q3", prompt: "Find the Intruder! Which block breaks the rule? 5, 10, 15, 21, 25.", mode: "oddOneOut", seq: [5, 10, 15, 21, 25], ans: "21", opts: ["5", "10", "15", "21", "25"], lvlName: "Level 1: Novice" },
  { id: "q4", prompt: "Fill in the missing block in the pattern! 3, 6, 9, blank, 15.", mode: "missing", seq: [3, 6, 9, "?", 15], ans: "12", opts: ["12", "11", "10", "13"], lvlName: "Level 1: Novice" },
  { id: "q5", prompt: "Which block comes next in the sequence? 50, 40, 30, 20, blank.", mode: "next", seq: [50, 40, 30, 20], ans: "10", opts: ["10", "15", "5", "0"], lvlName: "Level 2: Explorer" },
  { id: "q6", prompt: "Find the Intruder! Which block breaks the rule? 100, 90, 80, 75, 60.", mode: "oddOneOut", seq: [100, 90, 80, 75, 60], ans: "75", opts: ["100", "90", "80", "75", "60"], lvlName: "Level 2: Explorer" },
  { id: "q7", prompt: "Fill in the missing block in the pattern! 12, 14, blank, 18, 20.", mode: "missing", seq: [12, 14, "?", 18, 20], ans: "16", opts: ["16", "15", "17", "19"], lvlName: "Level 2: Explorer" },
  { id: "q8", prompt: "Which block comes next in the sequence? 11, 22, 33, 44, blank.", mode: "next", seq: [11, 22, 33, 44], ans: "55", opts: ["55", "50", "66", "45"], lvlName: "Level 2: Explorer" },
  { id: "q9", prompt: "Find the Intruder! Which block breaks the rule? 2, 4, 8, 10, 16.", mode: "oddOneOut", seq: [2, 4, 8, 10, 16], ans: "10", opts: ["2", "4", "8", "10", "16"], lvlName: "Level 3: Master" },
  { id: "q10", prompt: "Fill in the missing block in the pattern! 5, 8, 11, blank, 17.", mode: "missing", seq: [5, 8, 11, "?", 17], ans: "14", opts: ["14", "13", "15", "12"], lvlName: "Level 3: Master" },
];

function PracticePhase({ onNext, onComplete, playAudio, playFeedback, audioEnabled }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const currentQ = STATIC_QUESTIONS[currentIdx];

  useEffect(() => {
    if (audioEnabled) {
      playAudio(currentQ.id); // Plays q1, q2, etc.
    }
  }, [currentIdx, audioEnabled]);

  const handleAnswer = (ans) => {
    if (feedback) return;
    if (ans === currentQ.ans) {
      setFeedback("correct");
      playFeedback("correct");
      setScore(s => s + 1);
    } else {
      setFeedback("wrong");
      playFeedback("wrong");
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentIdx < STATIC_QUESTIONS.length - 1) {
        setCurrentIdx(i => i + 1);
      } else {
        onComplete({ correct: score + (ans === currentQ.ans ? 1 : 0), total: STATIC_QUESTIONS.length });
        onNext();
      }
    }, 1500);
  };

  return (
    <div className="play-phase">
      <div className="play-header">
        <h2 className="play-title">Practice Area</h2>
        <p className="play-subtitle">Test your pattern skills!</p>
      </div>

      <div className="glass-card" style={{ maxWidth: 700, width: '100%', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, fontSize: '0.9rem', color: 'var(--gold)' }}>
          <span>Question {currentIdx + 1} of {STATIC_QUESTIONS.length}</span>
          <span style={{background: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: 20}}>{currentQ.lvlName}</span>
        </div>

        <h3 className="question-text">{currentQ.prompt.split('!')[0] + '!'}</h3>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '32px', flexWrap: 'wrap' }}>
          {currentQ.seq.map((num, idx) => (
            <div key={idx} style={{
              background: num === '?' ? 'rgba(255,193,7,0.1)' : 'rgba(255,255,255,0.1)',
              padding: '16px 24px',
              borderRadius: '12px',
              fontSize: '1.8rem',
              fontWeight: 'bold',
              border: num === '?' ? '2px dashed var(--gold)' : '2px solid rgba(255,255,255,0.2)',
              color: num === '?' ? 'var(--gold)' : 'white'
            }}>
              {num}
            </div>
          ))}
          {currentQ.mode === "next" && (
            <div style={{
              background: 'rgba(255,193,7,0.1)',
              padding: '16px 24px',
              borderRadius: '12px',
              fontSize: '1.8rem',
              fontWeight: 'bold',
              border: '2px dashed var(--gold)',
              color: 'var(--gold)'
            }}>?</div>
          )}
        </div>

        <div className="options-grid">
          {currentQ.opts.map((opt, i) => {
            let className = "option-btn";
            if (feedback && opt === currentQ.ans) className += " correct";
            if (feedback === "wrong" && opt !== currentQ.ans) className += " wrong disabled";
            return (
              <button key={i} className={className} onClick={() => handleAnswer(opt)} disabled={!!feedback}>
                {opt}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback && (
            <div className="feedback-overlay" style={{position: 'absolute', borderRadius: 'var(--radius-lg)'}}>
              <div className={`feedback-content ${feedback}`}>
                <div className="feedback-emoji">{feedback === 'correct' ? '🎉' : '❌'}</div>
                <div className="feedback-message">{feedback === 'correct' ? 'Very good' : 'Not write'}</div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                5. REFLECT                                  */
/* -------------------------------------------------------------------------- */
function ReflectPhase({ score, onRestart, playAudio, stopAudio, audioEnabled }) {
  const [journal, setJournal] = useState("");

  useEffect(() => {
    if (audioEnabled) {
      playAudio("reflect");
    }
  }, [audioEnabled]);

  return (
    <div className="reflect-phase">
      <div className="reflect-header">
        <h3 className="reflect-label">📓 Reflect</h3>
        <p className="reflect-sublabel">Think about what you've learned.</p>
      </div>

      <div className="certificate-card" style={{ marginBottom: 24 }}>
        <div className="cert-badge">🏆</div>
        <div className="cert-title">Case Closed!</div>
        <div className="cert-subtitle">You earned {score.correct * 10} XP points.</div>
        
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '12px', marginBottom: '24px' }}>
          Score: {score.correct} / {score.total} Correct
        </div>
      </div>

      <div className="glass-card" style={{ maxWidth: 500, width: '100%', marginBottom: 24 }}>
        <h3 className="reflect-card-title">Detective Journal</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.95rem' }}>
          Detective Leo wants to know: Which puzzle was your favorite today and why?
        </p>
        <textarea
          value={journal} onChange={e => setJournal(e.target.value)}
          placeholder="I loved finding the missing stone because..."
          style={{
            width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px', padding: '16px', color: 'white', minHeight: '120px', resize: 'none',
            fontFamily: 'inherit'
          }}
        />
      </div>

      <button className="btn btn-green btn-lg" onClick={() => { stopAudio(); onRestart(); }}>
        Finish & Save
      </button>
    </div>
  );
}