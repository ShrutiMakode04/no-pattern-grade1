import { useState, useEffect, useCallback, useRef } from "react";

// ── COLOURS ────────────────────────────────────────────────────────────────
const C = {
  purple:"#6C3CE1", purpleLight:"#EDE8FC", purpleDark:"#4B28B0",
  yellow:"#FFD600", yellowLight:"#FFF9CC",
  green:"#22C55E",  greenLight:"#DCFCE7",
  red:"#EF4444",    redLight:"#FEE2E2",
  blue:"#3B82F6",   blueLight:"#DBEAFE",
  bg:"#F8F6FF",     card:"#FFFFFF",
  text:"#1E1B4B",   sub:"#6B7280",
};

// ── QUESTION BANK (100 Qs) ─────────────────────────────────────────────────
function genSeq(start, step, len) {
  return Array.from({length:len},(_,i)=>start+step*i);
}
function makeBlank(seq, blankIdx) {
  return { seq: seq.map((n,i)=>blankIdx.includes(i)?null:n), ans: blankIdx.map(i=>seq[i]) };
}
function ruleLabel(step) {
  return step>0?`+${step}`:`${step}`;
}
function buildBank() {
  const qs = [];
  const rules = [1,2,3,4,5,10,-1,-2,-5,-10];

  // QT-A: fill blank (30)
  const fillConfigs = [
    [2,1,[2]],[4,2,[2]],[6,3,[2]],[0,5,[2]],[10,10,[2]],
    [3,1,[3]],[10,2,[3]],[6,3,[3]],[5,5,[3]],[20,10,[3]],
    [1,1,[1]],[8,2,[1]],[9,3,[1]],[10,5,[1]],[30,10,[1]],
    [5,1,[2,4]],[12,2,[2,4]],[3,3,[1,3]],[5,5,[1,3]],[0,10,[1,3]],
    [20,-1,[2]],[18,-2,[2]],[25,-5,[2]],[100,-10,[2]],[15,-3,[2]],
    [10,-1,[1,3]],[20,-2,[1,3]],[30,-5,[1,3]],[80,-10,[1,3]],[12,-4,[2]],
  ];
  fillConfigs.forEach(([start,step,blankIdx],i)=>{
    const seq=genSeq(start,step,6);
    if(seq.some(n=>n<0||n>100)) return;
    const {seq:displayed,ans}=makeBlank(seq,blankIdx);
    qs.push({id:`QA-${String(i+1).padStart(3,'0')}`,type:'fill',rule:ruleLabel(step),sequence:displayed,answer:ans,
      hint:`Count ${step>0?'on':'back'} by ${Math.abs(step)} each time`,
      explanation:`Rule: ${ruleLabel(step)} — ${seq.join(' → ')}`});
  });

  // QT-B: what is the rule (20)
  const ruleConfigs = [
    [1,1],[4,2],[3,3],[0,4],[0,5],[10,10],[20,-1],[20,-2],[25,-5],[100,-10],
    [2,1],[6,2],[9,3],[8,4],[15,5],[30,10],[9,-1],[16,-2],[30,-5],[90,-10],
  ];
  ruleConfigs.forEach(([start,step],i)=>{
    const seq=genSeq(start,step,5);
    if(seq.some(n=>n<0||n>100)) return;
    const correct=ruleLabel(step);
    const wrong=[...rules.filter(r=>r!==step)].sort(()=>Math.random()-0.5).slice(0,3).map(ruleLabel);
    const options=shuffle([correct,...wrong]);
    qs.push({id:`QB-${String(i+1).padStart(3,'0')}`,type:'rule',rule:correct,sequence:seq,answer:[correct],options,
      hint:`Look at how the numbers change each step`,
      explanation:`${seq[1]}-${seq[0]}=${seq[1]-seq[0]}, so rule is ${correct}`});
  });

  // QT-C: extend pattern (20)
  const extConfigs = [
    [1,1,2],[2,2,2],[3,3,2],[4,4,2],[0,5,2],[0,10,2],
    [10,-1,2],[20,-2,2],[30,-5,2],[50,-10,2],
    [5,1,1],[8,2,1],[6,3,1],[4,4,1],[5,5,1],[10,10,1],
    [15,-1,1],[14,-2,1],[20,-5,1],[40,-10,1],
  ];
  extConfigs.forEach(([start,step,ext],i)=>{
    const seq=genSeq(start,step,4+ext);
    if(seq.some(n=>n<0||n>100)) return;
    const show=seq.slice(0,4);
    const ans=seq.slice(4);
    qs.push({id:`QC-${String(i+1).padStart(3,'0')}`,type:'extend',rule:ruleLabel(step),sequence:show,answer:ans,
      hint:`Find the rule, then add ${ext} more number${ext>1?'s':''}`,
      explanation:`Rule ${ruleLabel(step)}: ${seq.join(', ')}`});
  });

  // QT-D: true/false (10)
  const tfConfigs = [
    [[5,10,15,20,25],"+5",true],[2,4,6,8,"+2",true],
    [[1,3,5,7,9],"+3",false],[[10,20,30,40],"+5",false],
    [[20,18,16,14],"-2",true],[[100,90,80,70],"-10",true],
    [[3,6,9,12],"+4",false],[[4,8,12,16],"+4",true],
    [[15,10,5],"-5",true],[[9,7,5,3],"-3",false],
  ];
  tfConfigs.forEach(([seqOrArr,rule,correct],i)=>{
    const seq=Array.isArray(seqOrArr)?seqOrArr:seqOrArr;
    const displaySeq=Array.isArray(seqOrArr)?seqOrArr:[seqOrArr,rule];
    const actualSeq=Array.isArray(seq)?seq:[];
    qs.push({id:`QD-${String(i+1).padStart(3,'0')}`,type:'truefalse',rule,
      sequence:actualSeq.length?actualSeq:[5,10,15,20,25],
      answer:[correct?'True':'False'],options:['True','False'],
      statement:`The rule for this sequence is ${rule}.`,
      hint:`Check: does each number change by ${rule}?`,
      explanation:`${correct?'Yes':'No'}, the rule is ${rule}`});
  });

  // QT-E: complete sequence (10)
  const complConfigs = [
    [1,1,[1,3,5]],[2,2,[1,3,5]],[0,3,[1,3,5]],[0,5,[1,3,5]],[0,10,[1,3,5]],
    [10,-1,[1,3,5]],[20,-2,[1,3,5]],[25,-5,[1,3,5]],[80,-10,[1,3,5]],[6,4,[1,3,5]],
  ];
  complConfigs.forEach(([start,step,blankIdx],i)=>{
    const seq=genSeq(start,step,6);
    if(seq.some(n=>n<0||n>100)) return;
    const {seq:displayed,ans}=makeBlank(seq,blankIdx);
    qs.push({id:`QE-${String(i+1).padStart(3,'0')}`,type:'complete',rule:ruleLabel(step),sequence:displayed,answer:ans,
      hint:`Rule is ${ruleLabel(step)}`,explanation:`Full sequence: ${seq.join(', ')}`});
  });

  // QT-F: word problems (10)
  const wpData = [
    {text:"Priya counts by 2s starting from 6. What are the next 3 numbers after 6?",ans:[8,10,12],rule:"+2"},
    {text:"Ali counts by 5s starting from 5. What are the next 3 numbers?",ans:[10,15,20],rule:"+5"},
    {text:"Siti counts by 10s starting from 10. What are the next 3 numbers?",ans:[20,30,40],rule:"+10"},
    {text:"Ben counts back by 2s from 20. What are the next 3 numbers after 20?",ans:[18,16,14],rule:"-2"},
    {text:"Mei counts by 3s starting from 3. What are the next 3 numbers?",ans:[6,9,12],rule:"+3"},
    {text:"Raj counts back by 5s from 25. What are the next 3 numbers?",ans:[20,15,10],rule:"-5"},
    {text:"The rule is +4. Starting from 4, what are the next 3 numbers?",ans:[8,12,16],rule:"+4"},
    {text:"Sam counts back by 10 from 100. What are the next 3 numbers?",ans:[90,80,70],rule:"-10"},
    {text:"Starting at 2, count on by 2s. What is the 5th number in the sequence?",ans:[10],rule:"+2"},
    {text:"Starting at 50, count back by 5s. What is the 4th number?",ans:[35],rule:"-5"},
  ];
  wpData.forEach((q,i)=>{
    qs.push({id:`QF-${String(i+1).padStart(3,'0')}`,type:'word',rule:q.rule,sequence:[],answer:q.ans,
      text:q.text,hint:`Rule is ${q.rule}`,explanation:`Answer: ${q.ans.join(', ')}`});
  });

  return qs;
}

function shuffle(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}

const ALL_QUESTIONS = buildBank();

// ── LESSON CARDS ───────────────────────────────────────────────────────────
const LESSONS = [
  {title:"What is a Number Pattern?",emoji:"🔢",
   body:"A number pattern is a sequence of numbers that follows a rule! Look at: 2, 4, 6, 8 — each number goes UP by 2.",
   seq:[2,4,6,8,10],rule:"+2"},
  {title:"Counting On by 5s",emoji:"🖐️",
   body:"We can skip count by 5s! 5, 10, 15, 20, 25 — each number jumps up by 5. Try counting on your fingers!",
   seq:[5,10,15,20,25],rule:"+5"},
  {title:"Counting On by 10s",emoji:"🔟",
   body:"Counting by 10s is super fast! 10, 20, 30, 40, 50 — each number leaps up by 10!",
   seq:[10,20,30,40,50],rule:"+10"},
  {title:"Counting Back",emoji:"⬅️",
   body:"Patterns can go DOWN too! 20, 18, 16, 14, 12 — each number goes DOWN by 2. This is called counting back!",
   seq:[20,18,16,14,12],rule:"-2"},
  {title:"Finding the Missing Number",emoji:"❓",
   body:"Sometimes a number in the pattern is missing. Find the rule, then fill in the blank! Rule: +3 → 3, 6, ?, 12",
   seq:[3,6,null,12,15],rule:"+3"},
  {title:"Describing the Rule",emoji:"📝",
   body:"Always describe your pattern! Say: 'The rule is +5' or 'Count back by 10'. This helps you find any missing number!",
   seq:[50,45,40,35,30],rule:"-5"},
];

// ── GUIDED QUESTIONS ───────────────────────────────────────────────────────
const GUIDED = [
  {seq:[2,4,null,8,10],ans:[6],rule:"+2",hint:"Count on by 2"},
  {seq:[5,10,15,null,25],ans:[20],rule:"+5",hint:"Count on by 5"},
  {seq:[10,20,null,40,50],ans:[30],rule:"+10",hint:"Count on by 10"},
  {seq:[20,18,null,14,12],ans:[16],rule:"-2",hint:"Count back by 2"},
  {seq:[3,6,9,null,15],ans:[12],rule:"+3",hint:"Count on by 3"},
  {seq:[25,20,15,null,5],ans:[10],rule:"-5",hint:"Count back by 5"},
  {seq:[1,3,5,null,9],ans:[7],rule:"+2",hint:"Count on by 2 (odd numbers!)"},
  {seq:[100,90,80,null,60],ans:[70],rule:"-10",hint:"Count back by 10"},
  {seq:[4,8,null,16,20],ans:[12],rule:"+4",hint:"Count on by 4"},
  {seq:[15,12,9,null,3],ans:[6],rule:"-3",hint:"Count back by 3"},
];

// ── MASCOT ─────────────────────────────────────────────────────────────────
function Mascot({mood="happy",size=60}){
  const face = mood==="happy"?"😊":mood==="celebrate"?"🥳":mood==="think"?"🤔":"😮";
  return <div style={{fontSize:size,lineHeight:1,userSelect:"none"}}>{face}</div>;
}

// ── SEQUENCE ROW ────────────────────────────────────────────────────────────
function SeqRow({sequence,rule,highlight,inputVals,onInput,feedback}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",justifyContent:"center"}}>
      {sequence.map((n,i)=>{
        if(n===null){
          const idx = sequence.slice(0,i).filter(x=>x===null).length + (inputVals?0:0);
          const inputIdx = sequence.slice(0,i+1).filter(x=>x===null).length - 1;
          const val = inputVals?.[inputIdx]??"";
          const fb = feedback?.[inputIdx];
          return(
            <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
              <input
                type="number" min="0" max="100"
                value={val}
                onChange={e=>onInput&&onInput(inputIdx,e.target.value)}
                style={{width:56,height:56,borderRadius:12,border:`3px solid ${fb==="correct"?C.green:fb==="wrong"?C.red:C.yellow}`,
                  textAlign:"center",fontSize:22,fontWeight:700,color:C.text,
                  background:fb==="correct"?C.greenLight:fb==="wrong"?C.redLight:C.yellowLight,outline:"none"}}
              />
            </div>
          );
        }
        return(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
            {i>0&&rule&&<span style={{fontSize:13,fontWeight:700,color:C.purple,background:C.purpleLight,padding:"2px 6px",borderRadius:8}}>{rule}</span>}
            <div style={{width:56,height:56,borderRadius:12,background:highlight?C.purpleLight:C.purpleLight,
              border:`2.5px solid ${C.purple}`,display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:20,fontWeight:800,color:C.purpleDark}}>
              {n}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── STAR BURST ─────────────────────────────────────────────────────────────
function StarCount({count}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:4,background:C.yellowLight,border:`2px solid ${C.yellow}`,
      borderRadius:20,padding:"4px 12px",fontWeight:700,fontSize:16,color:"#92400E"}}>
      ⭐ {count}
    </div>
  );
}

// ── PHASE INDICATOR ─────────────────────────────────────────────────────────
function PhaseBar({current,unlocked}){
  const phases=[
    {n:1,icon:"🔭",label:"Explore"},
    {n:2,icon:"📖",label:"Learn"},
    {n:3,icon:"🎯",label:"Guided"},
    {n:4,icon:"🏋️",label:"Practice"},
    {n:5,icon:"🏆",label:"Celebrate"},
  ];
  return(
    <div style={{display:"flex",gap:0,justifyContent:"center",width:"100%"}}>
      {phases.map((p,i)=>{
        const active=p.n===current;
        const done=p.n<current;
        const locked=!unlocked.includes(p.n);
        return(
          <div key={p.n} style={{display:"flex",alignItems:"center"}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
              <div style={{width:42,height:42,borderRadius:"50%",background:active?C.purple:done?C.green:locked?"#E5E7EB":"#D8B4FE",
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,
                border:`3px solid ${active?C.purpleDark:done?C.green:locked?"#9CA3AF":C.purple}`,
                boxShadow:active?"0 0 0 4px rgba(108,60,225,0.2)":"none",transition:"all 0.3s"}}>
                {done?"✓":locked?"🔒":p.icon}
              </div>
              <span style={{fontSize:9,fontWeight:active?700:500,color:active?C.purple:done?C.green:C.sub}}>{p.label}</span>
            </div>
            {i<4&&<div style={{width:24,height:3,background:done?C.green:"#E5E7EB",marginBottom:14}}/>}
          </div>
        );
      })}
    </div>
  );
}

// ── PHASE 1: EXPLORE ───────────────────────────────────────────────────────
function Phase1({onComplete}){
  const [startN,setStartN]=useState(2);
  const [stepS,setStepS]=useState(2);
  const [seq,setSeq]=useState([2,4,6,8,null,null]);
  const [revealed,setRevealed]=useState([true,true,true,true,false,false]);
  const [explores,setExplores]=useState(0);
  const [done,setDone]=useState(false);

  function buildTrain(s,r){
    const full=Array.from({length:6},(_,i)=>s+r*i).filter(n=>n>=0&&n<=100);
    if(full.length<4){alert("Keep numbers between 0 and 100!");return;}
    const limited=full.slice(0,6);
    setSeq(limited.map((n,i)=>i<4?n:null));
    setRevealed(limited.map((_,i)=>i<4));
    const newExp=explores+1;
    setExplores(newExp);
    if(newExp>=3)setDone(true);
  }
  function reveal(i){
    if(revealed[i])return;
    setRevealed(r=>r.map((v,j)=>j===i?true:v));
  }

  const steps=[1,2,3,4,5,10,-1,-2,-5,-10];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
      <div style={{background:"linear-gradient(135deg,#6C3CE1,#9333EA)",borderRadius:20,padding:20,width:"100%",textAlign:"center",color:"white"}}>
        <div style={{fontSize:36}}>🚂</div>
        <h2 style={{margin:"8px 0 4px",fontSize:20,fontWeight:800}}>Number Pattern Train!</h2>
        <p style={{margin:0,fontSize:14,opacity:0.9}}>Build your train and discover the pattern rule!</p>
      </div>

      <div style={{background:C.card,borderRadius:16,padding:20,width:"100%",boxShadow:"0 2px 12px rgba(108,60,225,0.1)"}}>
        <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginBottom:16}}>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            <label style={{fontSize:12,fontWeight:700,color:C.sub}}>START NUMBER</label>
            <input type="number" min="0" max="90" value={startN}
              onChange={e=>setStartN(Number(e.target.value))}
              style={{width:80,height:40,borderRadius:10,border:`2px solid ${C.purple}`,textAlign:"center",fontSize:18,fontWeight:700,color:C.purple,outline:"none"}}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            <label style={{fontSize:12,fontWeight:700,color:C.sub}}>RULE</label>
            <select value={stepS} onChange={e=>setStepS(Number(e.target.value))}
              style={{height:40,borderRadius:10,border:`2px solid ${C.purple}`,padding:"0 8px",fontSize:16,fontWeight:700,color:C.purple,background:"white",outline:"none"}}>
              {steps.map(s=><option key={s} value={s}>{s>0?`+${s}`:s}</option>)}
            </select>
          </div>
          <button onClick={()=>buildTrain(startN,stepS)}
            style={{alignSelf:"flex-end",background:C.purple,color:"white",border:"none",borderRadius:12,padding:"10px 20px",
              fontSize:16,fontWeight:800,cursor:"pointer",height:40}}>
            GO! 🚀
          </button>
        </div>

        <div style={{background:C.bg,borderRadius:12,padding:16,display:"flex",gap:8,justifyContent:"center",alignItems:"center",flexWrap:"wrap",minHeight:80}}>
          {seq.map((n,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
              {i>0&&<span style={{fontSize:20}}>→</span>}
              <div onClick={()=>reveal(i)}
                style={{width:64,height:64,borderRadius:14,background:revealed[i]?C.purple:"#E5E7EB",
                  border:`3px solid ${revealed[i]?C.purpleDark:"#9CA3AF"}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  cursor:revealed[i]?"default":"pointer",
                  fontSize:revealed[i]?22:28,fontWeight:800,color:"white",
                  boxShadow:revealed[i]?"0 4px 12px rgba(108,60,225,0.3)":"none",
                  transition:"all 0.3s",transform:revealed[i]?"scale(1)":"scale(0.95)"}}>
                {revealed[i]?n:"?"}
              </div>
            </div>
          ))}
        </div>
        <p style={{textAlign:"center",fontSize:13,color:C.sub,margin:"8px 0 0"}}>Tap the 🔲 boxes to reveal the numbers!</p>
      </div>

      <div style={{background:C.yellowLight,border:`2px solid ${C.yellow}`,borderRadius:14,padding:12,width:"100%",textAlign:"center"}}>
        <p style={{margin:0,fontWeight:700,color:"#92400E",fontSize:14}}>
          {explores<3?`🔭 Explorations: ${explores}/3 — Try ${3-explores} more pattern${3-explores>1?"s":""}!`:"✅ You've explored 3 patterns! Great work!"}
        </p>
      </div>

      {done&&<button onClick={onComplete}
        style={{background:`linear-gradient(135deg,${C.green},#16A34A)`,color:"white",border:"none",borderRadius:14,
          padding:"14px 32px",fontSize:18,fontWeight:800,cursor:"pointer",boxShadow:"0 4px 16px rgba(34,197,94,0.4)"}}>
        Next: Learn the Rules! 📖 →
      </button>}
    </div>
  );
}

// ── PHASE 2: LEARN ─────────────────────────────────────────────────────────
function Phase2({onComplete}){
  const [idx,setIdx]=useState(0);
  const card=LESSONS[idx];
  const last=idx===LESSONS.length-1;

  return(
    <div style={{display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
      <div style={{background:"linear-gradient(135deg,#7C3AED,#A855F7)",borderRadius:20,padding:20,width:"100%",textAlign:"center",color:"white"}}>
        <div style={{fontSize:36}}>📖</div>
        <h2 style={{margin:"8px 0 4px",fontSize:20,fontWeight:800}}>Learn Number Patterns</h2>
        <p style={{margin:0,fontSize:13,opacity:0.85}}>Card {idx+1} of {LESSONS.length}</p>
        <div style={{display:"flex",gap:4,justifyContent:"center",marginTop:10}}>
          {LESSONS.map((_,i)=><div key={i} style={{width:i===idx?24:8,height:8,borderRadius:4,background:i<=idx?"white":"rgba(255,255,255,0.4)",transition:"all 0.3s"}}/>)}
        </div>
      </div>

      <div style={{background:C.card,borderRadius:20,padding:24,width:"100%",boxShadow:"0 4px 20px rgba(108,60,225,0.12)"}}>
        <div style={{textAlign:"center",fontSize:48,marginBottom:8}}>{card.emoji}</div>
        <h3 style={{textAlign:"center",color:C.purple,margin:"0 0 12px",fontSize:18,fontWeight:800}}>{card.title}</h3>
        <p style={{color:C.text,lineHeight:1.6,margin:"0 0 20px",fontSize:15,textAlign:"center"}}>{card.body}</p>

        <div style={{background:C.bg,borderRadius:14,padding:16}}>
          <p style={{textAlign:"center",margin:"0 0 10px",fontWeight:700,color:C.sub,fontSize:12}}>EXAMPLE:</p>
          <div style={{display:"flex",gap:6,justifyContent:"center",alignItems:"center",flexWrap:"wrap"}}>
            {card.seq.map((n,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
                {i>0&&<span style={{fontSize:13,fontWeight:700,color:C.purple,background:C.purpleLight,padding:"2px 6px",borderRadius:8}}>{card.rule}</span>}
                {n===null
                  ?<div style={{width:52,height:52,borderRadius:12,background:C.yellowLight,border:`3px dashed ${C.yellow}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,color:"#92400E"}}>?</div>
                  :<div style={{width:52,height:52,borderRadius:12,background:C.purpleLight,border:`2.5px solid ${C.purple}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:800,color:C.purpleDark}}>{n}</div>
                }
              </div>
            ))}
          </div>
        </div>

        <div style={{background:"#F0FDF4",border:`2px solid ${C.green}`,borderRadius:12,padding:10,marginTop:12,textAlign:"center"}}>
          <p style={{margin:0,fontWeight:700,color:"#166534",fontSize:14}}>🦉 Numi says: Rule is <span style={{color:C.purple}}>{card.rule}</span> — {card.rule.startsWith("+")?`count ON by ${card.rule.slice(1)}`:`count BACK by ${Math.abs(parseInt(card.rule))}`}!</p>
        </div>
      </div>

      <div style={{display:"flex",gap:12}}>
        {idx>0&&<button onClick={()=>setIdx(i=>i-1)}
          style={{background:"#E5E7EB",color:C.text,border:"none",borderRadius:12,padding:"12px 20px",fontSize:15,fontWeight:700,cursor:"pointer"}}>
          ← Back
        </button>}
        <button onClick={()=>last?onComplete():setIdx(i=>i+1)}
          style={{background:`linear-gradient(135deg,${C.purple},${C.purpleDark})`,color:"white",border:"none",borderRadius:12,
            padding:"12px 24px",fontSize:16,fontWeight:800,cursor:"pointer",boxShadow:"0 4px 12px rgba(108,60,225,0.3)"}}>
          {last?"Start Guided Practice! 🎯":"I understand! →"}
        </button>
      </div>
    </div>
  );
}

// ── PHASE 3: GUIDED ────────────────────────────────────────────────────────
function Phase3({onComplete,addStars}){
  const [qi,setQi]=useState(0);
  const [inputs,setInputs]=useState({});
  const [feedback,setFeedback]=useState({});
  const [attempts,setAttempts]=useState({});
  const [showHint,setShowHint]=useState(false);
  const [phaseStars,setPhaseStars]=useState(0);
  const q=GUIDED[qi];

  function handleInput(idx,val){setInputs(p=>({...p,[idx]:val}));}

  function check(){
    const fb={};
    let allCorrect=true;
    const blankCount=q.seq.filter(n=>n===null).length;
    for(let i=0;i<blankCount;i++){
      const v=Number(inputs[i]);
      const correct=v===q.ans[i];
      fb[i]=correct?"correct":"wrong";
      if(!correct)allCorrect=false;
    }
    setFeedback(fb);
    const att=(attempts[qi]||0)+1;
    setAttempts(p=>({...p,[qi]:att}));
    if(allCorrect){
      const stars=att===1?2:1;
      setPhaseStars(p=>p+stars);
      addStars(stars);
      setTimeout(()=>advance(),1000);
    } else if(att>=2){
      setShowHint(true);
    }
  }

  function reveal(){
    const fb={};
    q.ans.forEach((_,i)=>{fb[i]="correct";});
    setFeedback(fb);
    setInputs(Object.fromEntries(q.ans.map((a,i)=>[i,String(a)])));
    setTimeout(()=>advance(),1500);
  }

  function advance(){
    if(qi<GUIDED.length-1){
      setQi(i=>i+1);setInputs({});setFeedback({});setShowHint(false);
    } else {
      onComplete();
    }
  }

  const allCorrect=Object.values(feedback).length>0&&Object.values(feedback).every(v=>v==="correct");

  return(
    <div style={{display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
      <div style={{background:"linear-gradient(135deg,#F59E0B,#D97706)",borderRadius:20,padding:20,width:"100%",textAlign:"center",color:"white"}}>
        <div style={{fontSize:36}}>🎯</div>
        <h2 style={{margin:"8px 0 4px",fontSize:20,fontWeight:800}}>Guided Practice</h2>
        <p style={{margin:0,fontSize:13,opacity:0.9}}>Question {qi+1} of {GUIDED.length}</p>
      </div>

      <div style={{background:C.card,borderRadius:20,padding:24,width:"100%",boxShadow:"0 4px 20px rgba(0,0,0,0.08)"}}>
        <p style={{textAlign:"center",fontWeight:700,color:C.text,fontSize:16,margin:"0 0 20px"}}>Fill in the missing number:</p>
        <SeqRow sequence={q.seq} rule={null} inputVals={Object.fromEntries(Object.entries(inputs))} onInput={handleInput} feedback={feedback}/>

        {showHint&&<div style={{background:C.blueLight,border:`2px solid ${C.blue}`,borderRadius:12,padding:10,marginTop:12,textAlign:"center"}}>
          <p style={{margin:0,fontWeight:700,color:"#1D4ED8",fontSize:14}}>💡 Hint: {q.hint}</p>
        </div>}

        {allCorrect&&<div style={{background:C.greenLight,border:`2px solid ${C.green}`,borderRadius:12,padding:12,marginTop:12,textAlign:"center"}}>
          <p style={{margin:0,fontWeight:800,color:"#166534",fontSize:16}}>✅ Excellent! Well done! 🌟</p>
        </div>}
      </div>

      <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center"}}>
        <button onClick={check} disabled={allCorrect}
          style={{background:allCorrect?"#9CA3AF":`linear-gradient(135deg,${C.purple},${C.purpleDark})`,color:"white",border:"none",
            borderRadius:12,padding:"12px 24px",fontSize:16,fontWeight:800,cursor:allCorrect?"default":"pointer"}}>
          Check ✓
        </button>
        {(attempts[qi]||0)>=2&&!allCorrect&&
          <button onClick={reveal}
            style={{background:C.red,color:"white",border:"none",borderRadius:12,padding:"12px 20px",fontSize:14,fontWeight:700,cursor:"pointer"}}>
            Show Answer
          </button>
        }
      </div>

      <div style={{display:"flex",justifyContent:"space-between",width:"100%",alignItems:"center"}}>
        <div style={{background:C.yellowLight,borderRadius:10,padding:"6px 14px",fontWeight:700,color:"#92400E",fontSize:14}}>
          ⭐ {phaseStars} stars earned
        </div>
        <div style={{display:"flex",gap:4}}>
          {GUIDED.map((_,i)=><div key={i} style={{width:10,height:10,borderRadius:"50%",background:i<qi?C.green:i===qi?C.purple:"#E5E7EB"}}/>)}
        </div>
      </div>
    </div>
  );
}

// ── PHASE 4: PRACTICE ──────────────────────────────────────────────────────
function Phase4({onComplete,addStars}){
  const SESSION_SIZE=20;
  const [session]=useState(()=>shuffle(ALL_QUESTIONS).slice(0,SESSION_SIZE));
  const [qi,setQi]=useState(0);
  const [inputs,setInputs]=useState({});
  const [selectedOpt,setSelectedOpt]=useState(null);
  const [submitted,setSubmitted]=useState(false);
  const [correct,setCorrect]=useState(null);
  const [score,setScore]=useState(0);
  const [done,setDone]=useState(false);
  const [answeredTotal,setAnsweredTotal]=useState(0);

  const q=session[qi];

  function handleInput(idx,val){setInputs(p=>({...p,[idx]:val}));}

  function submit(){
    if(submitted)return;
    let isCorrect=false;
    if(q.type==="rule"||q.type==="truefalse"){
      isCorrect=selectedOpt===q.answer[0];
    } else {
      const blankCount=q.answer.length;
      isCorrect=q.answer.every((a,i)=>Number(inputs[i])===a);
    }
    setSubmitted(true);
    setCorrect(isCorrect);
    if(isCorrect){setScore(s=>s+1);addStars(2);}
    setAnsweredTotal(t=>t+1);
  }

  function next(){
    if(qi<session.length-1){
      setQi(i=>i+1);setInputs({});setSelectedOpt(null);setSubmitted(false);setCorrect(null);
    } else {
      setDone(true);
    }
  }

  if(done){
    return(
      <div style={{display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
        <div style={{background:"linear-gradient(135deg,#6C3CE1,#9333EA)",borderRadius:20,padding:28,width:"100%",textAlign:"center",color:"white"}}>
          <div style={{fontSize:48}}>📊</div>
          <h2 style={{margin:"8px 0 4px",fontSize:22,fontWeight:800}}>Session Complete!</h2>
          <div style={{fontSize:36,fontWeight:900,margin:"8px 0"}}>{score}/{SESSION_SIZE}</div>
          <p style={{margin:0,opacity:0.9}}>{score>=16?"🌟 Excellent!":score>=12?"👍 Good job!":"💪 Keep practising!"}</p>
        </div>
        <button onClick={onComplete}
          style={{background:`linear-gradient(135deg,${C.green},#16A34A)`,color:"white",border:"none",borderRadius:14,
            padding:"14px 32px",fontSize:18,fontWeight:800,cursor:"pointer"}}>
          See My Trophy! 🏆
        </button>
        <button onClick={()=>{setQi(0);setScore(0);setDone(false);setAnsweredTotal(0);setInputs({});setSelectedOpt(null);setSubmitted(false);setCorrect(null);}}
          style={{background:C.purpleLight,color:C.purple,border:`2px solid ${C.purple}`,borderRadius:12,padding:"10px 24px",fontSize:14,fontWeight:700,cursor:"pointer"}}>
          Try Another Session 🔄
        </button>
      </div>
    );
  }

  return(
    <div style={{display:"flex",flexDirection:"column",gap:16,alignItems:"center"}}>
      <div style={{background:"linear-gradient(135deg,#1D4ED8,#3B82F6)",borderRadius:20,padding:16,width:"100%",textAlign:"center",color:"white"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:13,fontWeight:700,opacity:0.9}}>Q {qi+1}/{SESSION_SIZE}</span>
          <div style={{fontSize:24}}>🏋️</div>
          <span style={{fontSize:13,fontWeight:700,opacity:0.9}}>Score: {score}</span>
        </div>
        <div style={{marginTop:8,background:"rgba(255,255,255,0.2)",borderRadius:8,height:8,overflow:"hidden"}}>
          <div style={{width:`${((qi)/SESSION_SIZE)*100}%`,height:"100%",background:"white",borderRadius:8,transition:"width 0.5s"}}/>
        </div>
      </div>

      <div style={{background:C.card,borderRadius:20,padding:24,width:"100%",boxShadow:"0 4px 20px rgba(0,0,0,0.08)"}}>
        {/* Question Type Badge */}
        <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
          <span style={{background:C.purpleLight,color:C.purple,borderRadius:20,padding:"3px 12px",fontSize:12,fontWeight:700}}>
            {q.type==="fill"?"Fill the Blank":q.type==="rule"?"Find the Rule":q.type==="extend"?"Extend the Pattern":q.type==="truefalse"?"True or False":q.type==="complete"?"Complete the Sequence":"Word Problem"}
          </span>
        </div>

        {/* Word problem text */}
        {q.type==="word"&&<p style={{fontWeight:700,color:C.text,fontSize:15,margin:"0 0 16px",textAlign:"center",lineHeight:1.5}}>{q.text}</p>}

        {/* Sequence */}
        {q.sequence&&q.sequence.length>0&&(
          <div style={{marginBottom:16}}>
            <SeqRow
              sequence={q.sequence}
              rule={submitted&&q.type!=="rule"?q.rule:null}
              inputVals={q.type==="fill"||q.type==="complete"?inputs:{}}
              onInput={!submitted?handleInput:()=>{}}
              feedback={submitted?Object.fromEntries(q.answer.map((a,i)=>[i,Number(inputs[i])===a?"correct":"wrong"])):{}}
            />
          </div>
        )}

        {/* Extend inputs */}
        {q.type==="extend"&&(
          <div style={{display:"flex",gap:8,justifyContent:"center",marginBottom:16}}>
            <span style={{fontSize:24,color:C.purple}}>→</span>
            {q.answer.map((_,i)=>(
              <input key={i} type="number" min="0" max="100"
                value={inputs[i]??""}
                onChange={e=>!submitted&&handleInput(i,e.target.value)}
                disabled={submitted}
                style={{width:56,height:56,borderRadius:12,textAlign:"center",fontSize:20,fontWeight:800,
                  border:`3px solid ${submitted?(Number(inputs[i])===q.answer[i]?C.green:C.red):C.yellow}`,
                  background:submitted?(Number(inputs[i])===q.answer[i]?C.greenLight:C.redLight):C.yellowLight,outline:"none"}}/>
            ))}
          </div>
        )}

        {/* Word problem inputs */}
        {q.type==="word"&&(
          <div style={{display:"flex",gap:8,justifyContent:"center",marginBottom:16,flexWrap:"wrap"}}>
            {q.answer.map((_,i)=>(
              <input key={i} type="number" min="0" max="100"
                value={inputs[i]??""}
                onChange={e=>!submitted&&handleInput(i,e.target.value)}
                disabled={submitted}
                style={{width:64,height:64,borderRadius:12,textAlign:"center",fontSize:22,fontWeight:800,
                  border:`3px solid ${submitted?(Number(inputs[i])===q.answer[i]?C.green:C.red):C.purple}`,
                  background:submitted?(Number(inputs[i])===q.answer[i]?C.greenLight:C.redLight):C.purpleLight,outline:"none"}}/>
            ))}
            {q.answer.length>1&&<p style={{width:"100%",textAlign:"center",fontSize:12,color:C.sub,margin:"4px 0 0"}}>Enter {q.answer.length} numbers</p>}
          </div>
        )}

        {/* MCQ options */}
        {(q.type==="rule"||q.type==="truefalse")&&(
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:4}}>
            {(q.options||["True","False"]).map(opt=>{
              let bg=C.purpleLight,border=`2px solid ${C.purple}`,color=C.purple;
              if(submitted){
                if(opt===q.answer[0]){bg=C.greenLight;border=`2px solid ${C.green}`;color=C.green;}
                else if(opt===selectedOpt){bg=C.redLight;border=`2px solid ${C.red}`;color=C.red;}
                else{bg="#F9FAFB";border="2px solid #E5E7EB";color=C.sub;}
              } else if(opt===selectedOpt){bg:C.purple;border=`3px solid ${C.purpleDark}`;bg=C.purple;color="white";}
              return(
                <button key={opt} onClick={()=>!submitted&&setSelectedOpt(opt)}
                  style={{padding:"14px 8px",borderRadius:14,fontWeight:800,fontSize:18,cursor:submitted?"default":"pointer",
                    background:opt===selectedOpt&&!submitted?C.purple:bg,
                    border:opt===selectedOpt&&!submitted?`3px solid ${C.purpleDark}`:border,
                    color:opt===selectedOpt&&!submitted?"white":color,transition:"all 0.2s"}}>
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback */}
        {submitted&&(
          <div style={{background:correct?C.greenLight:C.redLight,border:`2px solid ${correct?C.green:C.red}`,borderRadius:12,padding:12,marginTop:8,textAlign:"center"}}>
            <p style={{margin:"0 0 4px",fontWeight:800,fontSize:15,color:correct?"#166534":"#991B1B"}}>
              {correct?"✅ Correct! +2 ⭐":"❌ Not quite!"}
            </p>
            <p style={{margin:0,fontSize:13,color:correct?"#166534":"#991B1B"}}>{q.explanation}</p>
          </div>
        )}
      </div>

      <div style={{display:"flex",gap:10}}>
        {!submitted&&<button onClick={submit}
          disabled={(q.type==="rule"||q.type==="truefalse")?!selectedOpt:Object.keys(inputs).length===0}
          style={{background:C.purple,color:"white",border:"none",borderRadius:12,padding:"12px 28px",fontSize:16,fontWeight:800,cursor:"pointer",
            opacity:((q.type==="rule"||q.type==="truefalse")?!selectedOpt:Object.keys(inputs).length===0)?0.5:1}}>
          Check Answer ✓
        </button>}
        {submitted&&<button onClick={next}
          style={{background:`linear-gradient(135deg,${C.green},#16A34A)`,color:"white",border:"none",borderRadius:12,padding:"12px 28px",fontSize:16,fontWeight:800,cursor:"pointer"}}>
          {qi<session.length-1?"Next Question →":"See Results!"}
        </button>}
      </div>
    </div>
  );
}

// ── PHASE 5: CELEBRATE ─────────────────────────────────────────────────────
function Phase5({stars,onRestart}){
  const badges=[
    {id:"spotter",emoji:"🔍",label:"Pattern Spotter",sub:"You found the patterns!",earned:true},
    {id:"master",emoji:"👑",label:"Rule Master",sub:"You know the rules!",earned:stars>=20},
    {id:"champ",emoji:"🏆",label:"Sequence Champion",sub:"Keep going for more!",earned:stars>=40},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
      <div style={{background:"linear-gradient(135deg,#F59E0B,#EF4444,#EC4899)",borderRadius:20,padding:28,width:"100%",textAlign:"center",color:"white"}}>
        <div style={{fontSize:60}}>🏆</div>
        <h2 style={{margin:"8px 0 4px",fontSize:24,fontWeight:900}}>Amazing Work!</h2>
        <p style={{margin:0,fontSize:16,opacity:0.95}}>You completed Number Patterns!</p>
        <div style={{fontSize:40,fontWeight:900,margin:"12px 0"}}>⭐ {stars} Stars!</div>
      </div>

      <div style={{background:C.card,borderRadius:20,padding:20,width:"100%",boxShadow:"0 4px 20px rgba(0,0,0,0.08)"}}>
        <h3 style={{textAlign:"center",color:C.purple,margin:"0 0 16px",fontWeight:800}}>🎖️ Your Badges</h3>
        <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
          {badges.map(b=>(
            <div key={b.id} style={{background:b.earned?C.yellowLight:"#F9FAFB",border:`2px solid ${b.earned?C.yellow:"#E5E7EB"}`,
              borderRadius:16,padding:"14px 16px",textAlign:"center",opacity:b.earned?1:0.4,minWidth:90}}>
              <div style={{fontSize:32}}>{b.emoji}</div>
              <p style={{margin:"4px 0 2px",fontWeight:800,fontSize:12,color:b.earned?"#92400E":C.sub}}>{b.label}</p>
              <p style={{margin:0,fontSize:10,color:C.sub}}>{b.sub}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{background:C.purpleLight,borderRadius:16,padding:16,width:"100%",textAlign:"center"}}>
        <p style={{margin:"0 0 6px",fontWeight:800,color:C.purple,fontSize:16}}>🦉 Numi says:</p>
        <p style={{margin:0,color:C.purpleDark,fontSize:14,lineHeight:1.5}}>
          "You are a Number Patterns superstar! Keep practising to earn all 100 question badges!"
        </p>
      </div>

      <div style={{display:"flex",gap:12,flexWrap:"wrap",justifyContent:"center"}}>
        <button onClick={onRestart}
          style={{background:`linear-gradient(135deg,${C.purple},${C.purpleDark})`,color:"white",border:"none",
            borderRadius:12,padding:"12px 24px",fontSize:15,fontWeight:800,cursor:"pointer"}}>
          Practice More Questions 🔄
        </button>
      </div>
    </div>
  );
}

// ── APP ROOT ────────────────────────────────────────────────────────────────
export default function App(){
  const [phase,setPhase]=useState(1);
  const [unlocked,setUnlocked]=useState([1]);
  const [stars,setStars]=useState(0);

  function unlock(n){
    setUnlocked(u=>u.includes(n)?u:[...u,n]);
    setPhase(n);
  }
  function addStars(n){setStars(s=>s+n);}

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'Segoe UI',system-ui,sans-serif",padding:"0 0 40px"}}>
      {/* Header */}
      <div style={{background:"white",borderBottom:`3px solid ${C.purpleLight}`,padding:"12px 20px",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 12px rgba(108,60,225,0.08)"}}>
        <div style={{maxWidth:640,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:C.sub,letterSpacing:1}}>INTELLIA SG · GRADE 1 MATH</div>
            <div style={{fontWeight:900,color:C.purple,fontSize:18,lineHeight:1.2}}>Number Patterns 🔢</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <Mascot mood={stars>20?"celebrate":"happy"} size={36}/>
            <StarCount count={stars}/>
          </div>
        </div>
      </div>

      <div style={{maxWidth:640,margin:"0 auto",padding:"20px 16px"}}>
        {/* Phase bar */}
        <div style={{background:"white",borderRadius:16,padding:"16px 12px",marginBottom:20,boxShadow:"0 2px 12px rgba(108,60,225,0.08)"}}>
          <PhaseBar current={phase} unlocked={unlocked}/>
        </div>

        {/* Phase content */}
        {phase===1&&<Phase1 onComplete={()=>unlock(2)}/>}
        {phase===2&&<Phase2 onComplete={()=>unlock(3)}/>}
        {phase===3&&<Phase3 onComplete={()=>unlock(4)} addStars={addStars}/>}
        {phase===4&&<Phase4 onComplete={()=>unlock(5)} addStars={addStars}/>}
        {phase===5&&<Phase5 stars={stars} onRestart={()=>setPhase(4)}/>}

        {/* Phase navigation (for unlocked phases) */}
        {unlocked.length>1&&(
          <div style={{marginTop:20,background:"white",borderRadius:14,padding:"12px 16px",boxShadow:"0 2px 8px rgba(0,0,0,0.06)"}}>
            <p style={{margin:"0 0 10px",fontSize:12,fontWeight:700,color:C.sub,textAlign:"center"}}>JUMP TO PHASE</p>
            <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
              {[{n:1,l:"Explore"},{n:2,l:"Learn"},{n:3,l:"Guided"},{n:4,l:"Practice"},{n:5,l:"Celebrate"}].map(p=>(
                <button key={p.n} onClick={()=>unlocked.includes(p.n)&&setPhase(p.n)} disabled={!unlocked.includes(p.n)}
                  style={{background:phase===p.n?C.purple:unlocked.includes(p.n)?C.purpleLight:"#F3F4F6",
                    color:phase===p.n?"white":unlocked.includes(p.n)?C.purple:"#9CA3AF",
                    border:`2px solid ${phase===p.n?C.purpleDark:unlocked.includes(p.n)?C.purple:"#E5E7EB"}`,
                    borderRadius:10,padding:"6px 12px",fontSize:12,fontWeight:700,cursor:unlocked.includes(p.n)?"pointer":"not-allowed"}}>
                  {p.n}. {p.l}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Singapore MOE badge */}
        <div style={{marginTop:16,textAlign:"center"}}>
          <span style={{background:C.greenLight,color:"#166534",borderRadius:20,padding:"4px 14px",fontSize:11,fontWeight:700,border:`1px solid ${C.green}`}}>
            ✅ Aligned with Singapore MOE Primary 1 Math Syllabus 2026
          </span>
        </div>
      </div>
    </div>
  );
}
