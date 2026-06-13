import { useState, useEffect, useCallback, useRef } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const IDLE = "idle", RUNNING = "running", PAUSED = "paused", DONE = "done";
const COLORS  = ["#FF6B1A","#FF3B3B","#FFB800","#4CAF7D","#5B9BD5","#C47FD4"];
const HOURS   = Array.from({length:24},(_,i)=>i);
const MINUTES = Array.from({length:60},(_,i)=>i);
const SECONDS = Array.from({length:60},(_,i)=>i);
const SOUNDS  = ["Beeps","Bell","Boxing Bell","Chime","Ping"];
const RESET_OPTS = [{label:"Off",val:0},{label:"1 min",val:1},{label:"5 min",val:5},{label:"10 min",val:10}];

const SIMPLE_PRESETS = [
  {name:"Burger",  zone:"Center",duration:240,repeat:2},
  {name:"Steak",   zone:"Left",  duration:180,repeat:2},
  {name:"Chicken", zone:"Right", duration:420,repeat:2},
  {name:"Hot Dog", zone:"Center",duration:120,repeat:4},
];
const STAGED_PRESETS = [
  {name:"3-2-1 Ribs",stages:[
    {name:"Smoke unwrapped",instruction:"Smoke at 225°F",duration:180*60},
    {name:"Wrap in foil",   instruction:"Butter & brown sugar, wrap tight",duration:120*60},
    {name:"Unwrap & sauce", instruction:"Brush sauce, crisp up",duration:60*60},
  ]},
  {name:"2-2-1 Baby Backs",stages:[
    {name:"Smoke unwrapped",instruction:"Smoke at 225°F",duration:120*60},
    {name:"Wrap in foil",   instruction:"Butter & honey, wrap",duration:120*60},
    {name:"Unwrap & sauce", instruction:"Glaze & finish",duration:60*60},
  ]},
  {name:"Pulled Pork",stages:[
    {name:"Smoke",       instruction:"225°F until 165°F internal",duration:240*60},
    {name:"Texas Crutch",instruction:"Wrap in butcher paper",duration:180*60},
    {name:"Rest",        instruction:"Towel in cooler",duration:60*60},
  ]},
];

// ─── Themes ───────────────────────────────────────────────────────────────────
const DARK = {
  bg:"#080808", card:"#141414", cardAlt:"#1A1A1A",
  border:"#222", borderStrong:"#2A2A2A",
  text:"#F0EBE3", textSub:"#777", textMuted:"#555", textDim:"#333",
  input:"#1C1C1C", inputBorder:"#2E2E2E",
  sheet:"#0F0F0F", sheetBorder:"#222", handle:"#333",
  segment:"#141414", segmentBorder:"#1E1E1E",
  ringTrack:"#1E1E1E", drumHighlight:"#242424", drumBorder:"#333",
  fadePrimary:"#0F0F0F", fadeStop:"rgba(15,15,15,",
  ambient:"#FF6B1A1A", glow:true,
  settingsSection:"#141414",
  presetBtn:"#1A1A1A", presetBorder:"#2E2E2E",
  overlay:"#000000BB", largeOverlay:"#000000EE",
  toggleOff:"#333",
  accent:"#FF6B1A",
};
const LIGHT = {
  bg:"#F5F1EB", card:"#FFFFFF", cardAlt:"#F5F1EB",
  border:"#E8E2D8", borderStrong:"#DDD7CC",
  text:"#1A1410", textSub:"#777060", textMuted:"#999", textDim:"#BBB",
  input:"#FFFFFF", inputBorder:"#DDD7CC",
  sheet:"#FAFAF7", sheetBorder:"#E8E2D8", handle:"#CCC6BB",
  segment:"#EDE8E0", segmentBorder:"#DDD7CC",
  ringTrack:"#E8E2D8", drumHighlight:"#EDEAE4", drumBorder:"#D8D2C8",
  fadePrimary:"#FAFAF7", fadeStop:"rgba(250,250,247,",
  ambient:"#FF6B1A0A", glow:false,
  settingsSection:"#FFFFFF",
  presetBtn:"#F5F1EB", presetBorder:"#DDD7CC",
  overlay:"#00000066", largeOverlay:"#000000CC",
  toggleOff:"#CCC6BB",
  accent:"#FF6B1A",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const pad = n => String(n).padStart(2,"0");
const fmt = s => { s=Math.max(0,s); return s>=3600?`${Math.floor(s/3600)}:${pad(Math.floor((s%3600)/60))}:${pad(s%60)}`:`${pad(Math.floor(s/60))}:${pad(s%60)}`; };
const fmtShort = s => { s=Math.max(0,s); return s>=3600?`${Math.floor(s/3600)}h ${pad(Math.floor((s%3600)/60))}m`:`${Math.floor(s/60)}m`; };

// ─── Drum Picker ──────────────────────────────────────────────────────────────
const ITEM_H=46, VISIBLE=5, CENTER=Math.floor(VISIBLE/2);

function DrumPicker({items,selected,onChange,label,th}) {
  const selIdx = items.indexOf(selected);
  const dragRef = useRef(null);
  const [offset,setOffset] = useState(0);
  const [snap,setSnap]     = useState(true);

  const start = cy => { dragRef.current={startY:cy,startIdx:selIdx}; setSnap(false); };
  const move  = cy => { if(!dragRef.current)return; setOffset(cy-dragRef.current.startY); };
  const end   = () => {
    if(!dragRef.current)return;
    const clamped=Math.max(0,Math.min(items.length-1,Math.round(dragRef.current.startIdx-offset/ITEM_H)));
    dragRef.current=null; setOffset(0); setSnap(true);
    if(clamped!==selIdx) onChange(items[clamped]);
  };
  const virtualIdx = dragRef.current ? dragRef.current.startIdx-offset/ITEM_H : selIdx;
  const translateY = CENTER*ITEM_H - selIdx*ITEM_H + (dragRef.current?offset:0);

  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",width:80,flexShrink:0}}>
      <div style={{height:VISIBLE*ITEM_H,overflow:"hidden",position:"relative",width:"100%",
        cursor:"grab",userSelect:"none",touchAction:"none"}}
        onMouseDown={e=>start(e.clientY)} onMouseMove={e=>dragRef.current&&move(e.clientY)}
        onMouseUp={end} onMouseLeave={end}
        onTouchStart={e=>start(e.touches[0].clientY)}
        onTouchMove={e=>{e.preventDefault();dragRef.current&&move(e.touches[0].clientY);}}
        onTouchEnd={end}>
        <div style={{position:"absolute",top:CENTER*ITEM_H,left:4,right:4,height:ITEM_H,
          background:th.drumHighlight,borderRadius:10,zIndex:0,border:`1px solid ${th.drumBorder}`}}/>
        <div style={{transform:`translateY(${translateY}px)`,
          transition:snap&&!dragRef.current?"transform 0.25s cubic-bezier(0.25,0.46,0.45,0.94)":"none",
          willChange:"transform"}}>
          {items.map((item,i)=>{
            const dist=Math.abs(i-virtualIdx);
            const opacity=dist<0.6?1:dist<1.5?0.4:dist<2.5?0.18:0.07;
            return (
              <div key={i} style={{height:ITEM_H,display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:dist<0.6?26:18,fontWeight:dist<0.6?700:400,
                fontFamily:"'Courier New',monospace",
                color:dist<0.6?th.text:`${th.text}${Math.round(opacity*255).toString(16).padStart(2,"0")}`,
                position:"relative",zIndex:1,
                transition:snap?"font-size 0.15s":"none"}}>
                {pad(item)}
              </div>
            );
          })}
        </div>
        <div style={{position:"absolute",inset:0,pointerEvents:"none",zIndex:2,
          background:`linear-gradient(to bottom,${th.fadePrimary} 0%,${th.fadeStop}0.5) 25%,transparent 42%,transparent 58%,${th.fadeStop}0.5) 75%,${th.fadePrimary} 100%)`}}/>
      </div>
      <div style={{color:th.textMuted,fontSize:10,letterSpacing:"0.12em",marginTop:5}}>{label}</div>
    </div>
  );
}

function TimePicker({hrs,mins,secs,onHrs,onMins,onSecs,th}) {
  const total=hrs*3600+mins*60+secs;
  return (
    <div>
      <div style={{display:"flex",justifyContent:"center",alignItems:"flex-start",gap:0,
        background:th.bg==="#080808"?"#0F0F0F":th.input,borderRadius:16,padding:"8px 4px",
        border:`1px solid ${th.inputBorder}`}}>
        <DrumPicker items={HOURS}   selected={hrs}  onChange={onHrs}  label="HRS" th={th}/>
        <div style={{color:th.borderStrong,fontSize:22,paddingTop:CENTER*ITEM_H+10,fontWeight:300}}>:</div>
        <DrumPicker items={MINUTES} selected={mins} onChange={onMins} label="MIN" th={th}/>
        <div style={{color:th.borderStrong,fontSize:22,paddingTop:CENTER*ITEM_H+10,fontWeight:300}}>:</div>
        <DrumPicker items={SECONDS} selected={secs} onChange={onSecs} label="SEC" th={th}/>
      </div>
      {total>0&&<div style={{textAlign:"center",color:th.textMuted,fontSize:12,marginTop:8}}>{fmtShort(total)}</div>}
    </div>
  );
}

// ─── Ring ─────────────────────────────────────────────────────────────────────
function Ring({progress,color,size=62,pulsing,th}) {
  const r=(size-8)/2,circ=2*Math.PI*r,offset=circ*(1-Math.max(0,Math.min(1,progress)));
  return (
    <svg width={size} height={size} style={{transform:"rotate(-90deg)",flexShrink:0}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={th.ringTrack} strokeWidth={5}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={5}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{transition:"stroke-dashoffset 0.9s linear",opacity:pulsing?0.5:1}}/>
    </svg>
  );
}

// ─── Shared ───────────────────────────────────────────────────────────────────
const Glow = ({color}) => <div style={{position:"absolute",inset:0,pointerEvents:"none",
  background:`radial-gradient(ellipse at 50% 0%,${color}18 0%,transparent 70%)`}}/>;

const NameRow = ({name,zone,color,th}) => (
  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
    <div style={{width:7,height:7,borderRadius:"50%",background:color,flexShrink:0}}/>
    <span style={{color:th.textSub,fontSize:12,fontFamily:"Georgia,serif",letterSpacing:"0.04em"}}>{name}</span>
    {zone?<span style={{background:th.cardAlt,color:th.textMuted,borderRadius:5,
      padding:"1px 7px",fontSize:11,border:`1px solid ${th.border}`}}>{zone}</span>:null}
  </div>
);

const CenterIcon = ({status,color}) => (
  <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
    {status===DONE?<span style={{fontSize:20}}>🔔</span>
      :status===RUNNING
        ?<svg width={16} height={16} viewBox="0 0 24 24" fill={color}><rect x="5" y="3" width="5" height="18" rx="1"/><rect x="14" y="3" width="5" height="18" rx="1"/></svg>
        :<svg width={16} height={16} viewBox="0 0 24 24" fill={color}><polygon points="5,3 20,12 5,21"/></svg>}
  </div>
);

const CardBtns = ({onReset,onDelete,th}) => (
  <div style={{display:"flex",flexDirection:"column",gap:6}}>
    {[{fn:onReset,icon:"↺",c:th.textMuted},{fn:onDelete,icon:"✕",c:th.textDim}].map(({fn,icon,c})=>(
      <button key={icon} onClick={e=>{e.stopPropagation();fn();}} style={{background:"none",
        border:`1px solid ${th.borderStrong}`,borderRadius:8,width:34,height:34,cursor:"pointer",
        color:c,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>{icon}</button>
    ))}
  </div>
);

// ─── Large Display Overlay ────────────────────────────────────────────────────
function LargeDisplay({t,onToggle,onClose,th}) {
  const isStaged = t.type==="staged";
  const isSW     = t.type==="stopwatch";
  const stage    = isStaged?t.stages[t.currentStage]:null;
  const displayTime = isSW?fmt(t.elapsed):isStaged?fmt(stage.remaining):fmt(t.remaining);
  const isDone   = t.status===DONE;
  const progress = isSW?(t.elapsed%60)/60
    :isStaged?(stage.duration>0?stage.remaining/stage.duration:1)
    :(t.totalDuration>0?t.remaining/t.totalDuration:1);

  return (
    <div style={{position:"fixed",inset:0,background:th.largeOverlay,zIndex:500,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      cursor:"pointer"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{
        display:"flex",flexDirection:"column",alignItems:"center",gap:24,padding:40,
      }}>
        {/* Name + zone */}
        <div style={{textAlign:"center"}}>
          <div style={{color:t.color,fontSize:13,letterSpacing:"0.18em",marginBottom:6}}>
            {isSW?"STOPWATCH":isStaged?`STAGE ${t.currentStage+1}/${t.stages.length}`:"TIMER"}
          </div>
          <div style={{color:"#F0EBE3",fontSize:22,fontWeight:600}}>{t.name}</div>
          {isStaged&&<div style={{color:"#888",fontSize:14,marginTop:4}}>{stage.name}</div>}
          {t.zone&&<div style={{color:t.color,fontSize:12,marginTop:4,letterSpacing:"0.08em"}}>{t.zone}</div>}
        </div>

        {/* Big ring */}
        <div style={{position:"relative",cursor:"pointer"}} onClick={()=>onToggle(t.id)}>
          <Ring progress={progress} color={t.color} size={220} pulsing={isDone} th={{ringTrack:"#1E1E1E"}}/>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",
            alignItems:"center",justifyContent:"center",gap:8}}>
            <div style={{fontFamily:"'Courier New',monospace",fontSize:isDone?36:52,fontWeight:700,
              color:isDone?t.color:"#F0EBE3",letterSpacing:"-0.03em",lineHeight:1}}>
              {isDone&&!isSW?"FLIP!":displayTime}
            </div>
            {!isSW&&t.repeat>1&&!isStaged&&(
              <div style={{display:"flex",gap:6}}>
                {Array.from({length:t.repeat}).map((_,i)=>(
                  <div key={i} style={{width:8,height:8,borderRadius:"50%",
                    background:i<t.flipsDone?t.color:"#2A2A2A"}}/>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stage dots for staged */}
        {isStaged&&(
          <div style={{display:"flex",gap:10}}>
            {t.stages.map((_,i)=>(
              <div key={i} style={{width:10,height:10,borderRadius:"50%",
                background:i<=t.currentStage?t.color:"#2A2A2A",
                opacity:i<t.currentStage?0.4:1}}/>
            ))}
          </div>
        )}

        {isDone&&isStaged&&t.currentStage<t.stages.length-1&&(
          <div style={{color:"#FF6B1A",fontSize:14,textAlign:"center"}}>Tap ring → next stage</div>
        )}
        {isStaged&&stage.instruction&&!isDone&&(
          <div style={{color:"#666",fontSize:13,fontStyle:"italic",textAlign:"center"}}>{stage.instruction}</div>
        )}

        <div style={{color:"#444",fontSize:13,marginTop:8}}>Tap outside to close</div>
      </div>
    </div>
  );
}

// ─── Timer Cards ──────────────────────────────────────────────────────────────
function SimpleCard({t,onToggle,onReset,onDelete,onExpand,th}) {
  const done=t.status===DONE, prog=t.totalDuration>0?t.remaining/t.totalDuration:1;
  return (
    <div onClick={()=>onExpand(t.id)} style={{
      background:done?th.bg==="#080808"?"#1A1208":"#FFF8F0":th.card,
      border:`1px solid ${done?t.color+"55":th.border}`,
      borderRadius:18,padding:14,marginBottom:10,position:"relative",overflow:"hidden",cursor:"pointer",
      boxShadow:th.bg!=="#080808"?"0 1px 8px rgba(0,0,0,0.06)":"none",
    }}>
      {done&&th.glow&&<Glow color={t.color}/>}
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div onClick={e=>{e.stopPropagation();onToggle(t.id);}} style={{position:"relative",cursor:"pointer",flexShrink:0}}>
          <Ring progress={prog} color={t.color} pulsing={done} th={th}/>
          <CenterIcon status={t.status} color={t.color}/>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <NameRow name={t.name} zone={t.zone} color={t.color} th={th}/>
          <div style={{fontFamily:"'Courier New',monospace",fontSize:done?26:32,fontWeight:700,
            letterSpacing:"-0.03em",color:done?t.color:th.text,lineHeight:1.1}}>
            {done?"FLIP!":fmt(t.remaining)}
          </div>
          {t.repeat>1&&(
            <div style={{display:"flex",alignItems:"center",gap:5,marginTop:4}}>
              {Array.from({length:t.repeat}).map((_,i)=>(
                <div key={i} style={{width:6,height:6,borderRadius:"50%",
                  background:i<t.flipsDone?t.color:th.ringTrack,transition:"background 0.3s"}}/>
              ))}
              <span style={{color:th.textMuted,fontSize:11,marginLeft:2}}>{t.flipsDone}/{t.repeat} flips</span>
            </div>
          )}
        </div>
        <CardBtns onReset={()=>onReset(t.id)} onDelete={()=>onDelete(t.id)} th={th}/>
      </div>
    </div>
  );
}

function StagedCard({t,onToggle,onReset,onDelete,onExpand,th}) {
  const done=t.status===DONE, stage=t.stages[t.currentStage];
  const allDone=done&&t.currentStage>=t.stages.length-1;
  const prog=stage.duration>0?stage.remaining/stage.duration:1;
  const totalRem=t.stages.reduce((a,s,i)=>i<t.currentStage?a:a+(i===t.currentStage?s.remaining:s.duration),0);
  return (
    <div onClick={()=>onExpand(t.id)} style={{
      background:done?th.bg==="#080808"?"#0E1A0E":"#F0FFF4":th.card,
      border:`1px solid ${done?t.color+"55":th.border}`,
      borderRadius:18,padding:14,marginBottom:10,position:"relative",overflow:"hidden",cursor:"pointer",
      boxShadow:th.bg!=="#080808"?"0 1px 8px rgba(0,0,0,0.06)":"none",
    }}>
      {done&&th.glow&&<Glow color={t.color}/>}
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div onClick={e=>{e.stopPropagation();onToggle(t.id);}} style={{position:"relative",cursor:"pointer",flexShrink:0}}>
          <Ring progress={prog} color={t.color} pulsing={done} th={th}/>
          <CenterIcon status={t.status} color={t.color}/>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <NameRow name={t.name} zone={t.zone} color={t.color} th={th}/>
          <div style={{display:"flex",gap:5,marginBottom:5}}>
            {t.stages.map((_,i)=>(
              <div key={i} style={{width:6,height:6,borderRadius:"50%",
                background:i<=t.currentStage?t.color:th.ringTrack,
                opacity:i<t.currentStage?0.35:1,transition:"background 0.3s"}}/>
            ))}
          </div>
          <div style={{color:t.color,fontSize:10,letterSpacing:"0.07em",marginBottom:2}}>
            STAGE {t.currentStage+1}/{t.stages.length} · {stage.name.toUpperCase()}
          </div>
          <div style={{fontFamily:"'Courier New',monospace",fontSize:done?22:30,fontWeight:700,
            letterSpacing:"-0.03em",color:done?t.color:th.text,lineHeight:1.1}}>
            {done?(allDone?"ALL DONE! 🎉":stage.name):fmt(stage.remaining)}
          </div>
          {done&&!allDone&&<div style={{color:"#FF6B1A",fontSize:11,marginTop:2}}>Tap ring → next stage</div>}
          {stage.instruction&&!done&&<div style={{color:th.textMuted,fontSize:11,marginTop:3,fontStyle:"italic"}}>{stage.instruction}</div>}
          {!done&&t.status!==IDLE&&totalRem>0&&<div style={{color:th.textDim,fontSize:11,marginTop:3}}>{fmtShort(totalRem)} total remaining</div>}
        </div>
        <CardBtns onReset={()=>onReset(t.id)} onDelete={()=>onDelete(t.id)} th={th}/>
      </div>
    </div>
  );
}

function StopwatchCard({t,onToggle,onReset,onDelete,onExpand,th}) {
  const progress=(t.elapsed%60)/60;
  const running=t.status===RUNNING;
  return (
    <div onClick={()=>onExpand(t.id)} style={{
      background:th.card, border:`1px solid ${th.border}`,
      borderRadius:18,padding:14,marginBottom:10,position:"relative",overflow:"hidden",cursor:"pointer",
      boxShadow:th.bg!=="#080808"?"0 1px 8px rgba(0,0,0,0.06)":"none",
    }}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div onClick={e=>{e.stopPropagation();onToggle(t.id);}} style={{position:"relative",cursor:"pointer",flexShrink:0}}>
          <Ring progress={progress} color={t.color} th={th}/>
          <CenterIcon status={t.status} color={t.color}/>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <NameRow name={t.name} zone={t.zone} color={t.color} th={th}/>
          <div style={{fontFamily:"'Courier New',monospace",fontSize:32,fontWeight:700,
            letterSpacing:"-0.03em",color:th.text,lineHeight:1.1}}>
            {fmt(t.elapsed)}
          </div>
          <div style={{color:th.textMuted,fontSize:11,marginTop:3,letterSpacing:"0.06em"}}>
            STOPWATCH {running?"· RUNNING":t.status===PAUSED?"· PAUSED":""}
          </div>
        </div>
        <CardBtns onReset={()=>onReset(t.id)} onDelete={()=>onDelete(t.id)} th={th}/>
      </div>
    </div>
  );
}

// ─── Preset Row ───────────────────────────────────────────────────────────────
const PresetRow = ({presets,onSelect,th}) => presets.length===0?null:(
  <div style={{marginBottom:14}}>
    <div style={{color:th.textMuted,fontSize:10,letterSpacing:"0.1em",marginBottom:8}}>PRESETS</div>
    <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
      {presets.map((p,i)=>(
        <button key={i} onClick={()=>onSelect(p)} style={{background:th.presetBtn,
          border:`1px solid ${th.presetBorder}`,borderRadius:20,padding:"6px 14px",
          color:th.accent,cursor:"pointer",fontSize:12,fontFamily:"Georgia,serif"}}>{p.name}</button>
      ))}
    </div>
  </div>
);

// ─── Add Timer Sheet ──────────────────────────────────────────────────────────
function AddSheet({onClose,onAdd,userSimple,userStaged,onSaveSimple,onSaveStaged,th}) {
  const [mode,setMode]       = useState("simple");
  const [name,setName]       = useState("");
  const [zone,setZone]       = useState("");
  const [hrs,setHrs]         = useState(0);
  const [mins,setMins]       = useState(3);
  const [secs,setSecs]       = useState(0);
  const [flips,setFlips]     = useState(2);
  const [colorIdx,setColor]  = useState(0);
  const [savePre,setSave]    = useState(false);
  const [stages,setStages]   = useState([{name:"Stage 1",instruction:"",hrs:1,mins:0,secs:0}]);

  const inp={background:th.input,border:`1px solid ${th.inputBorder}`,borderRadius:10,color:th.text,
    padding:"10px 13px",width:"100%",fontSize:15,fontFamily:"Georgia,serif",
    boxSizing:"border-box",outline:"none"};

  const applySimple=p=>{setMode("simple");setName(p.name);setZone(p.zone||"");
    setHrs(Math.floor(p.duration/3600));setMins(Math.floor((p.duration%3600)/60));
    setSecs(p.duration%60);setFlips(p.repeat);};
  const applyStaged=p=>{setMode("staged");setName(p.name);setZone("");
    setStages(p.stages.map(s=>({name:s.name,instruction:s.instruction||"",
      hrs:Math.floor(s.duration/3600),mins:Math.floor((s.duration%3600)/60),secs:s.duration%60})));};
  const updStage=(i,f,v)=>setStages(prev=>prev.map((s,idx)=>idx===i?{...s,[f]:v}:s));

  const submit=()=>{
    const color=COLORS[colorIdx];
    if(mode==="stopwatch"){
      onAdd({id:Date.now(),type:"stopwatch",name:name.trim()||"Stopwatch",zone:zone.trim(),
        elapsed:0,color,status:IDLE});
    } else if(mode==="simple"){
      const dur=hrs*3600+mins*60+secs; if(dur<=0)return;
      const t={id:Date.now(),type:"simple",name:name.trim()||"Timer",zone:zone.trim(),
        totalDuration:dur,remaining:dur,repeat:Math.max(1,flips),flipsDone:0,color,status:IDLE};
      onAdd(t);
      if(savePre)onSaveSimple({name:t.name,zone:t.zone,duration:dur,repeat:t.repeat});
    } else {
      const built=stages.map(s=>{const dur=s.hrs*3600+s.mins*60+s.secs;
        return {name:s.name||"Stage",instruction:s.instruction,duration:dur,remaining:dur};
      }).filter(s=>s.duration>0);
      if(!built.length)return;
      const t={id:Date.now(),type:"staged",name:name.trim()||"Cook",zone:zone.trim(),
        stages:built,currentStage:0,color,status:IDLE};
      onAdd(t);
      if(savePre)onSaveStaged({name:t.name,stages:built.map(s=>({...s,remaining:s.duration}))});
    }
    onClose();
  };

  const Stepper=({val,onChange})=>(
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <button onClick={()=>onChange(Math.max(1,val-1))} style={{width:36,height:36,borderRadius:"50%",
        background:th.cardAlt,border:`1px solid ${th.borderStrong}`,color:th.textSub,
        cursor:"pointer",fontSize:18}}>−</button>
      <span style={{color:th.text,fontSize:22,fontFamily:"'Courier New',monospace",
        fontWeight:700,minWidth:28,textAlign:"center"}}>{val}</span>
      <button onClick={()=>onChange(Math.min(20,val+1))} style={{width:36,height:36,borderRadius:"50%",
        background:th.cardAlt,border:`1px solid ${th.borderStrong}`,color:th.textSub,
        cursor:"pointer",fontSize:18}}>+</button>
    </div>
  );

  return (
    <div style={{position:"absolute",inset:0,background:th.overlay,zIndex:200,
      display:"flex",alignItems:"flex-end"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:th.sheet,borderRadius:"22px 22px 0 0",
        padding:"18px 20px 40px",width:"100%",boxSizing:"border-box",
        maxHeight:"94vh",overflowY:"auto",borderTop:`1px solid ${th.sheetBorder}`}}>
        <div style={{width:36,height:4,background:th.handle,borderRadius:2,margin:"0 auto 16px"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <span style={{color:th.text,fontSize:17,fontWeight:700}}>New Timer</span>
          <button onClick={onClose} style={{background:th.cardAlt,border:"none",borderRadius:8,
            color:th.textSub,cursor:"pointer",padding:"5px 11px",fontSize:15}}>✕</button>
        </div>

        {/* Mode toggle */}
        <div style={{display:"flex",background:th.segment,borderRadius:12,padding:3,
          marginBottom:16,border:`1px solid ${th.segmentBorder}`}}>
          {[["simple","Simple"],["staged","Staged"],["stopwatch","⏱ Stopwatch"]].map(([m,l])=>(
            <button key={m} onClick={()=>setMode(m)} style={{flex:1,
              background:mode===m?th.accent:"transparent",
              border:"none",borderRadius:10,padding:"8px 4px",color:mode===m?"white":th.textSub,
              cursor:"pointer",fontSize:12,fontFamily:"Georgia,serif",transition:"all 0.2s"}}>{l}</button>
          ))}
        </div>

        {mode==="simple"&&<PresetRow presets={[...SIMPLE_PRESETS,...userSimple]} onSelect={applySimple} th={th}/>}
        {mode==="staged"&&<PresetRow presets={[...STAGED_PRESETS,...userStaged]} onSelect={applyStaged} th={th}/>}

        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <input placeholder={mode==="stopwatch"?"Stopwatch name (e.g. Total Cook Time)":mode==="simple"?"Name (e.g. Burger)":"Cook name (e.g. 3-2-1 Ribs)"}
            value={name} onChange={e=>setName(e.target.value)} style={inp}/>
          <input placeholder="Grill zone (optional)" value={zone}
            onChange={e=>setZone(e.target.value)} style={inp}/>

          {mode==="stopwatch"&&(
            <div style={{background:th.cardAlt,borderRadius:12,padding:"16px",
              border:`1px solid ${th.border}`,textAlign:"center"}}>
              <div style={{fontSize:40}}>⏱</div>
              <div style={{color:th.textSub,fontSize:13,marginTop:8}}>
                Counts up from 0:00 — tap play to start
              </div>
            </div>
          )}

          {mode==="simple"&&(
            <>
              <TimePicker hrs={hrs} mins={mins} secs={secs}
                onHrs={setHrs} onMins={setMins} onSecs={setSecs} th={th}/>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                padding:"10px 14px",background:th.cardAlt,borderRadius:12,
                border:`1px solid ${th.border}`}}>
                <div>
                  <div style={{color:th.textMuted,fontSize:11,letterSpacing:"0.08em",marginBottom:3}}>FLIPS</div>
                  <div style={{color:th.textSub,fontSize:11}}>How many times to flip</div>
                </div>
                <Stepper val={flips} onChange={setFlips}/>
              </div>
            </>
          )}

          {mode==="staged"&&(
            <div>
              <div style={{color:th.textMuted,fontSize:10,letterSpacing:"0.1em",marginBottom:10}}>STAGES</div>
              {stages.map((s,i)=>(
                <div key={i} style={{background:th.cardAlt,border:`1px solid ${th.borderStrong}`,
                  borderRadius:14,padding:14,marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                    <span style={{color:COLORS[colorIdx],fontSize:11,letterSpacing:"0.08em"}}>STAGE {i+1}</span>
                    {stages.length>1&&<button onClick={()=>setStages(p=>p.filter((_,idx)=>idx!==i))}
                      style={{background:"none",border:"none",color:th.textMuted,cursor:"pointer",fontSize:13}}>✕</button>}
                  </div>
                  <input placeholder="Stage name" value={s.name} onChange={e=>updStage(i,"name",e.target.value)}
                    style={{...inp,marginBottom:8,fontSize:14}}/>
                  <input placeholder="Instruction (optional)" value={s.instruction}
                    onChange={e=>updStage(i,"instruction",e.target.value)}
                    style={{...inp,marginBottom:10,fontSize:13,color:th.textSub}}/>
                  <TimePicker hrs={s.hrs} mins={s.mins} secs={s.secs}
                    onHrs={v=>updStage(i,"hrs",v)} onMins={v=>updStage(i,"mins",v)}
                    onSecs={v=>updStage(i,"secs",v)} th={th}/>
                </div>
              ))}
              <button onClick={()=>setStages(p=>[...p,{name:`Stage ${p.length+1}`,instruction:"",hrs:0,mins:30,secs:0}])}
                style={{width:"100%",background:"none",border:`1px dashed ${th.inputBorder}`,
                  borderRadius:10,color:th.textMuted,padding:"10px",cursor:"pointer",
                  fontSize:13,fontFamily:"Georgia,serif"}}>+ Add Stage</button>
            </div>
          )}

          {/* Color */}
          <div>
            <div style={{color:th.textMuted,fontSize:10,letterSpacing:"0.1em",marginBottom:8}}>COLOR</div>
            <div style={{display:"flex",gap:10}}>
              {COLORS.map((c,i)=>(
                <div key={i} onClick={()=>setColor(i)} style={{width:28,height:28,borderRadius:"50%",
                  background:c,cursor:"pointer",outline:colorIdx===i?"3px solid "+th.text:"3px solid transparent",
                  outlineOffset:2,transition:"outline 0.15s"}}/>
              ))}
            </div>
          </div>

          {/* Save preset (not for stopwatch) */}
          {mode!=="stopwatch"&&(
            <div onClick={()=>setSave(v=>!v)} style={{display:"flex",alignItems:"center",gap:10,
              cursor:"pointer",padding:"10px 13px",background:th.cardAlt,
              borderRadius:10,border:`1px solid ${th.border}`}}>
              <div style={{width:20,height:20,borderRadius:5,
                background:savePre?th.accent:th.borderStrong,
                border:`1px solid ${savePre?th.accent:th.textMuted}`,
                display:"flex",alignItems:"center",justifyContent:"center",transition:"background 0.2s"}}>
                {savePre&&<span style={{color:"white",fontSize:13}}>✓</span>}
              </div>
              <span style={{color:th.textSub,fontSize:13}}>Save as preset</span>
            </div>
          )}

          <button onClick={submit} style={{background:th.accent,border:"none",borderRadius:13,
            color:"white",padding:"15px",fontSize:16,fontWeight:700,cursor:"pointer",
            marginTop:4,fontFamily:"Georgia,serif",boxShadow:`0 4px 24px ${th.accent}44`}}>
            Add Timer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Settings Sheet ───────────────────────────────────────────────────────────
function SettingsSheet({settings,onChange,onClose,th}) {
  const Row=({label,sub,right})=>(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
      padding:"14px 0",borderBottom:`1px solid ${th.border}`}}>
      <div style={{flex:1,paddingRight:12}}>
        <div style={{color:th.text,fontSize:15}}>{label}</div>
        {sub&&<div style={{color:th.textMuted,fontSize:12,marginTop:2}}>{sub}</div>}
      </div>
      {right}
    </div>
  );
  const Toggle=({val,onToggle})=>(
    <div onClick={onToggle} style={{width:48,height:28,borderRadius:14,
      background:val?th.accent:th.toggleOff,cursor:"pointer",position:"relative",
      transition:"background 0.2s",flexShrink:0}}>
      <div style={{position:"absolute",top:3,left:val?22:3,width:22,height:22,borderRadius:"50%",
        background:"white",transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,0.3)"}}/>
    </div>
  );

  return (
    <div style={{position:"absolute",inset:0,background:th.overlay,zIndex:200,
      display:"flex",alignItems:"flex-end"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:th.sheet,borderRadius:"22px 22px 0 0",
        padding:"18px 20px 48px",width:"100%",boxSizing:"border-box",
        maxHeight:"85vh",overflowY:"auto",borderTop:`1px solid ${th.sheetBorder}`}}>
        <div style={{width:36,height:4,background:th.handle,borderRadius:2,margin:"0 auto 16px"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{color:th.text,fontSize:17,fontWeight:700}}>Settings</span>
          <button onClick={onClose} style={{background:th.cardAlt,border:"none",borderRadius:8,
            color:th.textSub,cursor:"pointer",padding:"5px 11px",fontSize:15}}>✕</button>
        </div>

        <div style={{background:th.settingsSection,borderRadius:14,
          padding:"0 16px",border:`1px solid ${th.border}`,marginBottom:16}}>
          <Row label="Appearance" sub="Light or dark interface"
            right={
              <div style={{display:"flex",background:th.segment,borderRadius:10,padding:3,
                border:`1px solid ${th.segmentBorder}`}}>
                {[["dark","🌑"],["light","☀️"]].map(([m,icon])=>(
                  <button key={m} onClick={()=>onChange({...settings,theme:m})} style={{
                    background:settings.theme===m?th.accent:"transparent",
                    border:"none",borderRadius:8,padding:"5px 12px",
                    color:settings.theme===m?"white":th.textSub,
                    cursor:"pointer",fontSize:14,transition:"all 0.2s"}}>{icon}</button>
                ))}
              </div>
            }/>
          <Row label="Prevent Auto-Lock" sub="Keep screen on while timers run"
            right={<Toggle val={settings.autoLock} onToggle={()=>onChange({...settings,autoLock:!settings.autoLock})}/>}/>
          <Row label="Reset Done Timers" sub="Auto-clear finished timers"
            right={
              <div style={{display:"flex",gap:5,flexWrap:"wrap",justifyContent:"flex-end"}}>
                {RESET_OPTS.map(o=>(
                  <button key={o.val} onClick={()=>onChange({...settings,resetAfter:o.val})} style={{
                    background:settings.resetAfter===o.val?th.accent:th.cardAlt,
                    border:`1px solid ${settings.resetAfter===o.val?th.accent:th.borderStrong}`,
                    borderRadius:8,padding:"5px 8px",
                    color:settings.resetAfter===o.val?"white":th.textMuted,
                    cursor:"pointer",fontSize:11,fontFamily:"Georgia,serif",transition:"all 0.15s"}}>{o.label}</button>
                ))}
              </div>
            }/>
          <Row label="Default Sound"
            right={
              <select value={settings.sound} onChange={e=>onChange({...settings,sound:e.target.value})}
                style={{background:th.cardAlt,border:`1px solid ${th.border}`,borderRadius:8,
                  color:th.text,padding:"6px 10px",fontSize:13,cursor:"pointer",outline:"none"}}>
                {SOUNDS.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            }/>
        </div>

        <div style={{background:th.settingsSection,borderRadius:14,padding:"14px 16px",
          border:`1px solid ${th.border}`}}>
          <div style={{color:th.textMuted,fontSize:11,letterSpacing:"0.08em",marginBottom:6}}>NATIVE BUILD — COMING NEXT</div>
          {["🔔 Silent mode override","📱 Home screen widget","⌚ Apple Watch support","🔒 Lock screen countdown"].map(f=>(
            <div key={f} style={{color:th.textSub,fontSize:13,padding:"5px 0",
              borderBottom:`1px solid ${th.border}`}}>{f}</div>
          ))}
        </div>

        <div style={{marginTop:16,padding:"14px 16px",background:th.settingsSection,
          borderRadius:14,border:`1px solid ${th.border}`}}>
          <div style={{color:th.textMuted,fontSize:11,letterSpacing:"0.08em",marginBottom:4}}>ABOUT</div>
          <div style={{color:th.textSub,fontSize:13}}>Grill Timer · No ads · No subscriptions</div>
          <div style={{color:th.textDim,fontSize:12,marginTop:4}}>Eric's iPhone 16 Pro Max 🔥</div>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [timers,setTimers]             = useState([]);
  const [filter,setFilter]             = useState("all");
  const [showAdd,setShowAdd]           = useState(false);
  const [showSettings,setShowSettings] = useState(false);
  const [expandedId,setExpandedId]     = useState(null);
  const [userSimple,setUserSimple]     = useState([]);
  const [userStaged,setUserStaged]     = useState([]);
  const [settings,setSettings]         = useState({autoLock:true,resetAfter:5,sound:"Beeps",theme:"dark"});

  const th = settings.theme==="dark" ? DARK : LIGHT;
  const expandedTimer = timers.find(t=>t.id===expandedId);

  // Tick
  useEffect(()=>{
    const id=setInterval(()=>{
      setTimers(prev=>prev.map(t=>{
        if(t.status!==RUNNING)return t;
        if(t.type==="stopwatch") return {...t,elapsed:t.elapsed+1};
        if(t.type==="simple"){
          if(t.remaining<=1){const next=t.flipsDone+1;
            return next<t.repeat?{...t,remaining:t.totalDuration,flipsDone:next,status:DONE}:{...t,remaining:0,status:DONE};}
          return {...t,remaining:t.remaining-1};
        }
        if(t.type==="staged"){
          const stage=t.stages[t.currentStage];
          if(stage.remaining<=1)return{...t,stages:t.stages.map((s,i)=>i===t.currentStage?{...s,remaining:0}:s),status:DONE};
          return {...t,stages:t.stages.map((s,i)=>i===t.currentStage?{...s,remaining:s.remaining-1}:s)};
        }
        return t;
      }));
    },1000);
    return ()=>clearInterval(id);
  },[]);

  // Auto-reset done timers
  useEffect(()=>{
    if(!settings.resetAfter)return;
    const id=setInterval(()=>{
      setTimers(prev=>prev.filter(t=>{
        if(t.status!==DONE)return true;
        const fullyDone=t.type==="staged"?t.currentStage>=t.stages.length-1:t.flipsDone>=t.repeat;
        return !fullyDone;
      }));
    },settings.resetAfter*60*1000);
    return ()=>clearInterval(id);
  },[settings.resetAfter]);

  const onToggle=useCallback(id=>{
    setTimers(prev=>prev.map(t=>{
      if(t.id!==id)return t;
      if(t.type==="stopwatch")return t.status===RUNNING?{...t,status:PAUSED}:{...t,status:RUNNING};
      if(t.type==="simple"){
        if(t.status===DONE)return t.flipsDone<t.repeat?{...t,status:RUNNING}:{...t,status:IDLE,remaining:t.totalDuration,flipsDone:0};
        return t.status===RUNNING?{...t,status:PAUSED}:{...t,status:RUNNING};
      }
      if(t.type==="staged"){
        if(t.status===DONE){const next=t.currentStage+1;
          return next<t.stages.length?{...t,currentStage:next,status:RUNNING}
            :{...t,status:IDLE,currentStage:0,stages:t.stages.map(s=>({...s,remaining:s.duration}))};}
        return t.status===RUNNING?{...t,status:PAUSED}:{...t,status:RUNNING};
      }
      return t;
    }));
  },[]);

  const onReset=useCallback(id=>{
    setTimers(prev=>prev.map(t=>{if(t.id!==id)return t;
      if(t.type==="stopwatch")return{...t,status:IDLE,elapsed:0};
      return t.type==="simple"?{...t,status:IDLE,remaining:t.totalDuration,flipsDone:0}
        :{...t,status:IDLE,currentStage:0,stages:t.stages.map(s=>({...s,remaining:s.duration}))};
    }));
  },[]);

  const onDelete=useCallback(id=>{setTimers(prev=>prev.filter(t=>t.id!==id));setExpandedId(null);},[]);
  const onAdd=useCallback(t=>setTimers(prev=>[...prev,t]),[]);

  const active=timers.filter(t=>t.status!==IDLE);
  const visible=filter==="active"?active:timers;

  return (
    <div style={{background:th.bg,minHeight:"100vh",maxWidth:430,margin:"0 auto",
      fontFamily:"Georgia,serif",position:"relative",overflowX:"hidden",
      transition:"background 0.3s"}}>

      {/* Ambient */}
      <div style={{position:"fixed",top:0,left:"50%",transform:"translateX(-50%)",
        width:340,height:220,pointerEvents:"none",zIndex:0,
        background:`radial-gradient(ellipse,${th.ambient} 0%,transparent 70%)`}}/>

      {/* Header */}
      <div style={{padding:"52px 20px 12px",position:"relative",zIndex:1}}>
        <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:16}}>
          <div>
            <div style={{color:th.accent,fontSize:10,letterSpacing:"0.18em",marginBottom:4}}>GRILL TIMER</div>
            <div style={{color:th.text,fontSize:28,fontWeight:700,lineHeight:1}}>
              {timers.length===0?"Ready":`${timers.length} Timer${timers.length!==1?"s":""}`}
            </div>
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setShowSettings(true)} style={{width:42,height:42,borderRadius:"50%",
              background:th.card,border:`1px solid ${th.border}`,color:th.textSub,fontSize:17,
              cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>⚙️</button>
            <button onClick={()=>setShowAdd(true)} style={{width:46,height:46,borderRadius:"50%",
              background:th.accent,border:"none",color:"white",fontSize:26,cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center",
              boxShadow:`0 0 28px ${th.accent}55`,lineHeight:1}}>+</button>
          </div>
        </div>

        <div style={{display:"inline-flex",background:th.segment,borderRadius:22,padding:3,
          gap:2,border:`1px solid ${th.segmentBorder}`}}>
          {["all","active"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?th.accent:"transparent",
              border:"none",borderRadius:18,color:filter===f?"white":th.textSub,padding:"6px 20px",
              cursor:"pointer",fontSize:13,fontFamily:"Georgia,serif",transition:"all 0.2s"}}>
              {f==="all"?"All":`Active${active.length>0?` · ${active.length}`:""}`}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div style={{padding:"4px 16px 100px",position:"relative",zIndex:1}}>
        {visible.length===0?(
          <div style={{textAlign:"center",paddingTop:80}}>
            <div style={{fontSize:52,marginBottom:14}}>🔥</div>
            <div style={{fontSize:15,color:th.textDim}}>
              {filter==="active"?"No active timers":"Tap + to add a timer"}
            </div>
          </div>
        ):visible.map(t=>{
          const props={key:t.id,t,onToggle,onReset,onDelete,onExpand:setExpandedId,th};
          if(t.type==="staged")   return <StagedCard    {...props}/>;
          if(t.type==="stopwatch")return <StopwatchCard {...props}/>;
          return                         <SimpleCard    {...props}/>;
        })}
      </div>

      {/* Sheets */}
      {showAdd&&<AddSheet onClose={()=>setShowAdd(false)} onAdd={onAdd}
        userSimple={userSimple} userStaged={userStaged} th={th}
        onSaveSimple={p=>setUserSimple(prev=>[...prev.filter(x=>x.name!==p.name),p])}
        onSaveStaged={p=>setUserStaged(prev=>[...prev.filter(x=>x.name!==p.name),p])}/>}

      {showSettings&&<SettingsSheet settings={settings} onChange={setSettings}
        onClose={()=>setShowSettings(false)} th={th}/>}

      {/* Large display */}
      {expandedTimer&&<LargeDisplay t={expandedTimer} onToggle={onToggle}
        onClose={()=>setExpandedId(null)} th={th}/>}
    </div>
  );
}
