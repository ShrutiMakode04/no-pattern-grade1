import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function FeedbackOverlay({ feedback }) {
  return (
    <AnimatePresence>
      {feedback && (
        <motion.div 
          initial={{ scale: 0, opacity: 0, x: '-50%', y: '-50%' }} 
          animate={{ scale: 1, opacity: 1, x: '-50%', y: '-50%' }} 
          exit={{ scale: 0, opacity: 0, x: '-50%', y: '-50%' }} 
          style={{ 
            position: 'absolute', top: '50%', left: '50%', 
            fontSize: '6rem', zIndex: 1000, pointerEvents: 'none',
            filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))'
          }}
        >
          {feedback === 'correct' ? '🎉' : '❌'}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function LilyPadBridge({ playFeedback }) {
  const [rule, setRule] = useState(5);
  const [pads, setPads] = useState([]);
  const [challengeMode, setChallengeMode] = useState(false);
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);

  const addPad = () => {
    if (pads.length >= 4) {
      setChallengeMode(true);
      return;
    }
    const nextNum = pads.length === 0 ? rule : pads[pads.length - 1] + rule;
    setPads([...pads, nextNum]);
  };

  const reset = () => { setPads([]); setChallengeMode(false); setAns(''); setFeedback(null); };

  const checkAns = () => {
    const nextNum = pads[pads.length - 1] + rule;
    if (parseInt(ans) === nextNum) {
      playFeedback('correct');
      setFeedback('correct');
      setPads([...pads, nextNum]);
      setTimeout(() => { setFeedback(null); setChallengeMode(false); }, 1500);
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Build a bridge of Lily Pads. Each pad grows by a pattern!</p>
      
      {!challengeMode && (
        <div style={{ marginBottom: 24 }}>
          <span style={{ marginRight: 16, color: 'var(--gold)', fontWeight: 'bold' }}>Count by:</span>
          {[2, 3, 5, 10].map(n => (
            <button key={n} className={`btn btn-sm ${rule === n ? 'btn-primary' : 'btn-outline'}`} style={{ margin: '0 4px', padding: '6px 12px', minWidth: 'auto' }} onClick={() => { setRule(n); reset(); }}>{n}</button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
        {!challengeMode && <button className="btn btn-green" onClick={addPad} disabled={pads.length >= 5}>🐸 Place Pad</button>}
        <button className="btn btn-outline" onClick={reset}>Clear</button>
      </div>

      {challengeMode && (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Challenge! What is the number on the next pad?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Check</button>
        </div>
      )}

      <div style={{ position: 'relative', height: 120, background: 'linear-gradient(to right, #0077be 0%, #00a4e4 100%)', borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 20px', overflowX: 'auto', gap: 16 }}>
        <AnimatePresence>
          {pads.map((num, i) => (
            <motion.div key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ minWidth: 70, height: 70, background: '#4caf50', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.5rem', fontWeight: 'bold', border: '4px solid #388e3c', boxShadow: '0 4px 8px rgba(0,0,0,0.3)' }}>{num}</motion.div>
          ))}
          {challengeMode && (
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ minWidth: 70, height: 70, background: 'rgba(76, 175, 80, 0.5)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '2rem', fontWeight: 'bold', border: '4px dashed #388e3c' }}>?</motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ShapePatterns({ playFeedback }) {
  const [layers, setLayers] = useState(1);
  const [challengeMode, setChallengeMode] = useState(false);
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);
  
  const getTotalBlocks = (l) => (l * (l + 1)) / 2;
  
  const addLayer = () => {
    if (layers >= 4) {
      setChallengeMode(true);
      return;
    }
    setLayers(l => l + 1);
  };

  const checkAns = () => {
    if (parseInt(ans) === getTotalBlocks(layers + 1)) {
      playFeedback('correct');
      setFeedback('correct');
      setLayers(l => l + 1);
      setTimeout(() => { setFeedback(null); setChallengeMode(false); }, 1500);
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Build a pyramid! Watch how the total number of blocks creates a pattern.</p>
      
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
        {!challengeMode && <button className="btn btn-primary" onClick={addLayer}>➕ Add Layer</button>}
        <button className="btn btn-outline" onClick={() => { setLayers(1); setChallengeMode(false); setAns(''); }}>Reset</button>
      </div>

      {challengeMode && (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Challenge! How many TOTAL blocks in a 5-layer pyramid?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Check</button>
        </div>
      )}

      <div style={{ fontSize: '1.2rem', marginBottom: 16, color: 'var(--gold)' }}>
        Total Blocks: <strong>{getTotalBlocks(layers)}</strong>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minHeight: 220 }}>
        {Array.from({ length: layers }).map((_, rowIndex) => (
          <motion.div key={rowIndex} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ display: 'flex', gap: 4 }}>
            {Array.from({ length: rowIndex + 1 }).map((_, blockIndex) => (
              <div key={blockIndex} style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #ff9800, #f57c00)', border: '2px solid #e65100', borderRadius: 4, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
            ))}
          </motion.div>
        ))}
      </div>
      
      <div style={{ marginTop: 24, fontSize: '1.1rem', background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', textAlign: 'left', display: 'inline-block' }}>
        <div style={{ color: 'var(--gold)', marginBottom: 12, fontWeight: 'bold', textAlign: 'center' }}>How the pattern grows:</div>
        {Array.from({ length: layers }).map((_, i) => (
          <div key={i} style={{ marginBottom: 6, fontSize: '0.95rem' }}>
            Row {i + 1} adds <strong>{i + 1}</strong> block{i > 0 ? 's' : ''} → Total is <strong style={{color: 'var(--gold)'}}>{getTotalBlocks(i + 1)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RocketLaunch({ playFeedback }) {
  const [num, setNum] = useState(20);
  const [rule, setRule] = useState(2);
  const [launched, setLaunched] = useState(false);
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);

  const countdown = () => {
    if (num - rule === 0) {
      setLaunched(true);
      playFeedback('correct');
      setNum(0);
    } else if (num - rule > 0 && num - rule <= 6) { // triggers challenge near the end
       // don't decrement yet, let them input
    } else {
      setNum(n => n - rule);
    }
  };

  const checkAns = () => {
    if (parseInt(ans) === num - rule) {
      playFeedback('correct');
      setFeedback('correct');
      setNum(n => n - rule);
      if (num - rule === 0) setLaunched(true);
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  const isChallenge = num - rule > 0 && num - rule <= 6 && !launched;

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Count backward to launch the rocket! 🚀</p>
      
      <div style={{ marginBottom: 24 }}>
        <span style={{ marginRight: 16, color: 'var(--gold)', fontWeight: 'bold' }}>Count back by:</span>
        {[2, 5].map(n => (
          <button key={n} className={`btn btn-sm ${rule === n ? 'btn-primary' : 'btn-outline'}`} style={{ margin: '0 4px', padding: '6px 12px', minWidth: 'auto' }} onClick={() => { setRule(n); setNum(20); setLaunched(false); }}>{n}</button>
        ))}
      </div>

      <div style={{ fontSize: '4rem', fontWeight: 'bold', color: launched ? '#4caf50' : '#fff', marginBottom: 24 }}>
        {launched ? 'BLAST OFF! 🚀' : num}
      </div>

      {isChallenge ? (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Challenge! What comes next?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Check</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          {!launched && <button className="btn btn-green" onClick={countdown}>Tick Down -{rule}</button>}
          <button className="btn btn-outline" onClick={() => { setNum(20); setLaunched(false); }}>Reset</button>
        </div>
      )}
    </div>
  );
}

export function KangarooHops({ playFeedback }) {
  const [hops, setHops] = useState([]);
  const rule = 3;
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);
  
  const addHop = () => {
    if (hops.length === 3) return; // trigger challenge
    const nextNum = hops.length === 0 ? rule : hops[hops.length - 1] + rule;
    setHops([...hops, nextNum]);
  };

  const checkAns = () => {
    const nextNum = hops[hops.length - 1] + rule;
    if (parseInt(ans) === nextNum) {
      playFeedback('correct');
      setFeedback('correct');
      setHops([...hops, nextNum]);
      setTimeout(() => setFeedback(null), 1500);
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  const isChallenge = hops.length === 3;

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>The kangaroo jumps +3 every time!</p>
      
      <div style={{ position: 'relative', height: 100, background: 'linear-gradient(to bottom, transparent 90%, #d2b48c 90%)', marginBottom: 24 }}>
        <AnimatePresence>
          {hops.map((h, i) => (
            <motion.div key={i} initial={{ x: (i-1)*60, y: 0 }} animate={{ x: i*60, y: [0, -50, 0] }} transition={{ duration: 0.5 }} style={{ position: 'absolute', bottom: 10, left: 40 + i*60, fontSize: '2rem' }}>
              🦘
              <div style={{ fontSize: '1rem', color: 'var(--gold)', fontWeight: 'bold' }}>{h}</div>
            </motion.div>
          ))}
          {hops.length === 0 && <div style={{ position: 'absolute', bottom: 10, left: 40, fontSize: '2rem' }}>🦘<div style={{ fontSize: '1rem', color: 'var(--gold)', fontWeight: 'bold' }}>0</div></div>}
        </AnimatePresence>
      </div>

      {isChallenge ? (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Challenge! Where will it land next?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Check</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          {hops.length < 4 && <button className="btn btn-green" onClick={addHop}>Jump +3</button>}
          <button className="btn btn-outline" onClick={() => { setHops([]); setAns(''); }}>Reset</button>
        </div>
      )}
    </div>
  );
}

export function FlowerGarden({ playFeedback }) {
  const [flowers, setFlowers] = useState([]);
  const rule = 2; // +2 petals
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);

  const plant = () => {
    if (flowers.length === 3) return;
    const petals = flowers.length === 0 ? 3 : flowers[flowers.length - 1] + rule;
    setFlowers([...flowers, petals]);
  };

  const checkAns = () => {
    const petals = flowers[flowers.length - 1] + rule;
    if (parseInt(ans) === petals) {
      playFeedback('correct');
      setFeedback('correct');
      setFlowers([...flowers, petals]);
      setTimeout(() => setFeedback(null), 1500);
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Plant seeds! Each new flower has +2 petals.</p>
      
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32, minHeight: 100 }}>
        <AnimatePresence>
          {flowers.map((f, i) => (
            <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ background: 'rgba(255,255,255,0.1)', padding: 16, borderRadius: '50%', border: '2px solid #e91e63' }}>
              <div style={{ fontSize: '2.5rem' }}>🌸</div>
              <div style={{ fontWeight: 'bold', color: 'var(--gold)' }}>{f} petals</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {flowers.length === 3 ? (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Challenge! How many petals on the next flower?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Check</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          {flowers.length < 4 && <button className="btn btn-green" onClick={plant}>Plant Seed</button>}
          <button className="btn btn-outline" onClick={() => { setFlowers([]); setAns(''); }}>Reset</button>
        </div>
      )}
    </div>
  );
}

export function TrainBuilder({ playFeedback }) {
  const [cars, setCars] = useState([10]);
  const rule = 10;
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);

  const checkAns = () => {
    const nextNum = cars[cars.length - 1] + rule;
    if (parseInt(ans) === nextNum) {
      playFeedback('correct');
      setFeedback('correct');
      setCars([...cars, nextNum]);
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Build the train by adding cars +10 at a time!</p>
      
      <div style={{ display: 'flex', gap: 4, justifyContent: 'center', marginBottom: 32, overflowX: 'auto', padding: 16 }}>
        <div style={{ fontSize: '3rem' }}>🚂</div>
        <AnimatePresence>
          {cars.map((c, i) => (
            <motion.div key={i} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} style={{ background: '#f44336', color: 'white', padding: '12px 20px', borderRadius: 8, fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
              {c}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {cars.length < 5 ? (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>What number goes on the next car?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Add Car</button>
        </div>
      ) : (
        <div style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '1.5rem' }}>Choo Choo! Train is full!</div>
      )}
      <button className="btn btn-outline mt-4" onClick={() => { setCars([10]); setAns(''); }}>Reset</button>
    </div>
  );
}

export function StarConstellations({ playFeedback }) {
  const [stars, setStars] = useState([2]);
  const rule = 2;
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);

  const checkAns = () => {
    const nextNum = stars[stars.length - 1] + rule;
    if (parseInt(ans) === nextNum) {
      playFeedback('correct');
      setFeedback('correct');
      setStars([...stars, nextNum]);
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Connect the stars counting by +2!</p>
      
      <div style={{ position: 'relative', height: 150, background: '#000', borderRadius: 12, marginBottom: 24, overflow: 'hidden' }}>
        <AnimatePresence>
          {stars.map((s, i) => (
            <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ position: 'absolute', top: 50 + (i%2===0?-20:20), left: 50 + i*70, color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '1.5rem', color: '#ffeb3b', textShadow: '0 0 10px #ffeb3b' }}>⭐</span>
              <span style={{ fontWeight: 'bold' }}>{s}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {/* Draw lines */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {stars.map((s, i) => i > 0 && (
            <line key={i} x1={50 + (i-1)*70 + 15} y1={50 + ((i-1)%2===0?-20:20) + 15} x2={50 + i*70 + 15} y2={50 + (i%2===0?-20:20) + 15} stroke="#ffeb3b" strokeWidth="2" opacity="0.5" />
          ))}
        </svg>
      </div>

      {stars.length < 5 ? (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Which star connects next?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Connect</button>
        </div>
      ) : (
        <div style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '1.5rem' }}>Constellation Complete!</div>
      )}
      <button className="btn btn-outline mt-4" onClick={() => { setStars([2]); setAns(''); }}>Reset</button>
    </div>
  );
}

export function GumballMachine({ playFeedback }) {
  const [balls, setBalls] = useState([]);
  const pattern = [1, 2, 3]; // 1=red, 2=blue, 3=green
  const colors = {1: '#f44336', 2: '#2196f3', 3: '#4caf50'};
  const [ans, setAns] = useState('');
  const [feedback, setFeedback] = useState(null);

  const turnCrank = () => {
    if (balls.length >= 3) return;
    const nextVal = pattern[balls.length];
    setBalls([...balls, nextVal]);
  };

  const checkAns = () => {
    const nextVal = pattern[balls.length % pattern.length];
    if (parseInt(ans) === nextVal) {
      playFeedback('correct');
      setFeedback('correct');
      setBalls([...balls, nextVal]);
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    } else {
      playFeedback('wrong');
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1500);
      setAns('');
    }
  };

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      <FeedbackOverlay feedback={feedback} />
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>The gumballs follow a repeating pattern 1, 2, 3!</p>
      
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 32, minHeight: 60, padding: 16, background: 'rgba(255,255,255,0.1)', borderRadius: 40, width: 'fit-content', margin: '0 auto 32px' }}>
        <AnimatePresence>
          {balls.map((b, i) => (
            <motion.div key={i} initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ width: 50, height: 50, borderRadius: '50%', background: colors[b], display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.5rem', boxShadow: 'inset -5px -5px 10px rgba(0,0,0,0.3)' }}>
              {b}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {balls.length >= 3 && balls.length < 6 ? (
        <div style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12 }}>
          <p style={{ color: 'var(--gold)', fontWeight: 'bold', marginBottom: 8 }}>Challenge! What number is the next gumball?</p>
          <input type="text" inputMode="numeric" value={ans} onChange={e => setAns(e.target.value)} style={{ padding: '8px 16px', fontSize: '1.2rem', width: 100, borderRadius: 8, border: 'none', marginRight: 8, color: 'black' }} />
          <button className="btn btn-primary btn-sm" onClick={checkAns} disabled={!!feedback}>Check</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          {balls.length < 6 && <button className="btn btn-green" onClick={turnCrank}>Turn Crank</button>}
          <button className="btn btn-outline" onClick={() => { setBalls([]); setAns(''); }}>Reset</button>
        </div>
      )}
    </div>
  );
}
