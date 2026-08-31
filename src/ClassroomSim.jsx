import { useState, useEffect, useRef, useCallback } from "react";

// ─── SCRIPT ───────────────────────────────────────────────────────────────────
const SCRIPT = [
  { id: "teacher-1", speaker: "teacher", text: "Alright class, who can tell me — what is eight times seven?", duration: 4200, expression: "talking" },
  { id: "pause-1",   speaker: null,      text: null, duration: 900,  expression: null },
  { id: "student-1", speaker: "student", text: "Umm… is it… fifty-four?", duration: 2600, expression: "uncertain" },
  { id: "pause-2",   speaker: null,      text: null, duration: 700,  expression: null },
  { id: "teacher-2", speaker: "teacher", text: "Good try! But not quite. Think about it — seven groups of eight.", duration: 4000, expression: "talking" },
  { id: "student-think", speaker: null,  text: null, duration: 1400, expression: "thinking" },
  { id: "student-2", speaker: "student", text: "Oh! Fifty-six! The answer is fifty-six!", duration: 2800, expression: "excited" },
  { id: "teacher-3", speaker: "teacher", text: "Exactly right! Well done. Eight times seven equals fifty-six.", duration: 3800, expression: "proud" },
];

// ─── SPEECH ───────────────────────────────────────────────────────────────────
function speak(text, { pitch = 1, rate = 1, volume = 1, voiceFilter } = {}) {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) { resolve(); return; }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(voiceFilter || (() => false));
    if (match) utt.voice = match;
    utt.pitch = pitch; utt.rate = rate; utt.volume = volume;
    utt.onend = resolve; utt.onerror = resolve;
    window.speechSynthesis.speak(utt);
  });
}
const TEACHER_VOICE = {
  pitch: 1.05, rate: 0.92, volume: 1,
  voiceFilter: (v) => v.lang.startsWith("en") && (
    v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("samantha") ||
    v.name.toLowerCase().includes("karen")  || v.name.toLowerCase().includes("victoria") ||
    v.name.toLowerCase().includes("google us english")),
};
const STUDENT_VOICE = {
  pitch: 1.28, rate: 0.97, volume: 1,
  voiceFilter: (v) => v.lang.startsWith("en") && (
    v.name.toLowerCase().includes("junior") || v.name.toLowerCase().includes("alex") ||
    v.name.toLowerCase().includes("daniel") || v.name.toLowerCase().includes("tom")),
};

// ─── CLASSROOM BG (SVG scales naturally via viewBox) ─────────────────────────
function ClassroomBg() {
  return (
    <svg viewBox="0 0 900 540" xmlns="http://www.w3.org/2000/svg"
      style={{ position:"absolute", inset:0, width:"100%", height:"100%", display:"block" }}>
      <defs>
        <linearGradient id="winLight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor="#FFF9E6" stopOpacity="0.8"/>
          <stop offset="100%" stopColor="#FFF9E6" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <rect width="900" height="540" fill="#E8D5B0"/>
      <rect y="400" width="900" height="140" fill="#A0784A"/>
      {[0,1,2,3,4,5,6,7,8].map(i=><rect key={i} x={i*110} y="400" width="109" height="140" fill="none" stroke="#8B6434" strokeWidth="1.5"/>)}
      <rect y="398" width="900" height="6" fill="#7A5C30"/>
      {/* Left window */}
      <rect x="60" y="80" width="130" height="170" rx="4" fill="#B8D9F0" stroke="#6B4E2A" strokeWidth="3"/>
      <line x1="125" y1="80" x2="125" y2="250" stroke="#6B4E2A" strokeWidth="2"/>
      <line x1="60"  y1="165" x2="190" y2="165" stroke="#6B4E2A" strokeWidth="2"/>
      <path d="M55,75 Q70,130 58,250 L65,250 Q78,130 72,75Z"   fill="#C0392B" opacity="0.8"/>
      <path d="M195,75 Q182,130 192,250 L185,250 Q172,130 178,75Z" fill="#C0392B" opacity="0.8"/>
      <rect x="60" y="80" width="130" height="170" fill="url(#winLight)" opacity="0.3"/>
      {/* Chalkboard */}
      <rect x="220" y="55" width="460" height="210" rx="6" fill="#2C5F1A" stroke="#5C3A1A" strokeWidth="5"/>
      <rect x="228" y="63" width="444" height="194" rx="4" fill="#2D6B1E"/>
      <rect x="220" y="265" width="460" height="10" rx="2" fill="#5C3A1A"/>
      <text x="440" y="130" textAnchor="middle" fill="#D4ECC8" fontSize="22" fontFamily="Georgia,serif" opacity="0.9">8 × 7 = ?</text>
      <text x="440" y="165" textAnchor="middle" fill="#A8D896" fontSize="13" fontFamily="Georgia,serif" opacity="0.6">multiplication table</text>
      <text x="310" y="215" textAnchor="middle" fill="#B8D4A8" fontSize="12" fontFamily="Georgia,serif" opacity="0.4">6×8=48  7×8=56</text>
      {/* Right window */}
      <rect x="710" y="80" width="130" height="170" rx="4" fill="#B8D9F0" stroke="#6B4E2A" strokeWidth="3"/>
      <line x1="775" y1="80" x2="775" y2="250" stroke="#6B4E2A" strokeWidth="2"/>
      <line x1="710" y1="165" x2="840" y2="165" stroke="#6B4E2A" strokeWidth="2"/>
      <path d="M705,75 Q720,130 708,250 L715,250 Q728,130 722,75Z"  fill="#C0392B" opacity="0.8"/>
      <path d="M845,75 Q832,130 842,250 L835,250 Q822,130 828,75Z"  fill="#C0392B" opacity="0.8"/>
      {/* Teacher desk */}
      <rect x="105" y="340" width="190" height="16" rx="3" fill="#7A5228"/>
      <rect x="115" y="356" width="8"   height="44" fill="#6B4520"/>
      <rect x="275" y="356" width="8"   height="44" fill="#6B4520"/>
      <rect x="108" y="338" width="197" height="8"  rx="2" fill="#8B6234"/>
      <ellipse cx="240" cy="340" rx="10" ry="9" fill="#E74C3C"/>
      <rect x="239" y="331" width="2" height="7" fill="#5C3A1A"/>
      <rect x="120" y="325" width="42" height="8" rx="1" fill="#3498DB"/>
      <rect x="122" y="317" width="38" height="8" rx="1" fill="#E67E22"/>
      {/* Student desk */}
      <rect x="605" y="340" width="190" height="16" rx="3" fill="#7A5228"/>
      <rect x="615" y="356" width="8"   height="44" fill="#6B4520"/>
      <rect x="775" y="356" width="8"   height="44" fill="#6B4520"/>
      <rect x="608" y="338" width="197" height="8"  rx="2" fill="#8B6234"/>
      <rect x="650" y="322" width="50"  height="28" rx="2" fill="#F0F0F0" stroke="#CCC" strokeWidth="1"/>
      <line x1="660" y1="330" x2="690" y2="330" stroke="#AAA" strokeWidth="1"/>
      <line x1="660" y1="338" x2="690" y2="338" stroke="#AAA" strokeWidth="1"/>
      {/* Bookshelf */}
      <rect x="840" y="200" width="55" height="200" rx="3" fill="#8B6234"/>
      {["#E74C3C","#3498DB","#2ECC71","#E67E22","#9B59B6","#1ABC9C","#E74C3C","#F39C12"].map((c,i)=>(
        <rect key={i} x="845" y={207+i*22} width="45" height="20" rx="1" fill={c} opacity="0.9"/>
      ))}
      {/* Clock */}
      <circle cx="450" cy="38" r="22" fill="#FFF" stroke="#5C3A1A" strokeWidth="2.5"/>
      <line x1="450" y1="38" x2="450" y2="22" stroke="#333" strokeWidth="2" strokeLinecap="round"/>
      <line x1="450" y1="38" x2="462" y2="42" stroke="#333" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="450" cy="38" r="2" fill="#333"/>
      {/* Lamp */}
      <rect x="438" y="0" width="24" height="8" fill="#888"/>
      <line x1="450" y1="8" x2="450" y2="22" stroke="#999" strokeWidth="2"/>
      <ellipse cx="450" cy="24" rx="20" ry="6" fill="#F5E642" opacity="0.7"/>
      <rect y="396" width="900" height="4" fill="#6B4520" opacity="0.5"/>
    </svg>
  );
}

// ─── TEACHER SVG ──────────────────────────────────────────────────────────────
function Teacher({ expression = "idle", spotlight = false }) {
  const talking = expression === "talking";
  const proud   = expression === "proud";
  return (
    <div style={{
      position:"relative", width:"100%", height:"100%",
      filter: spotlight ? "drop-shadow(0 0 18px rgba(255,240,180,0.8))" : "none",
      transition:"filter 0.8s",
    }}>
      <svg viewBox="0 0 130 260" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <ellipse cx="65" cy="185" rx="38" ry="55" fill="#1A5276"/>
        <path d="M52,140 Q65,150 78,140 L82,160 Q65,170 48,160Z" fill="#FFF" opacity="0.9"/>
        <rect x="22" y="140" width="18" height="60" rx="9" fill="#1A5276"/>
        <rect x="90" y="140" width="18" height="60" rx="9" fill="#1A5276"/>
        <rect x="104" y="160" width="5" height="75" rx="2" fill="#8B6234" transform="rotate(-15,106,200)"/>
        <ellipse cx="31" cy="202" rx="11" ry="10" fill="#FDBCB4"/>
        <ellipse cx="99" cy="200" rx="11" ry="10" fill="#FDBCB4"/>
        <rect x="57" y="118" width="16" height="24" rx="6" fill="#FDBCB4"/>
        <ellipse cx="65" cy="100" rx="34" ry="36" fill="#FDBCB4"/>
        <path d="M32,90 Q35,55 65,52 Q95,55 98,90 Q90,62 65,60 Q40,62 32,90Z" fill="#4A2800"/>
        <ellipse cx="65" cy="56" rx="16" ry="10" fill="#4A2800"/>
        <rect x="42" y="94" width="20" height="14" rx="6" fill="none" stroke="#333" strokeWidth="2.5"/>
        <rect x="68" y="94" width="20" height="14" rx="6" fill="none" stroke="#333" strokeWidth="2.5"/>
        <line x1="62" y1="101" x2="68" y2="101" stroke="#333" strokeWidth="2"/>
        <line x1="42" y1="101" x2="35" y2="99"  stroke="#333" strokeWidth="2"/>
        <line x1="88" y1="101" x2="95" y2="99"  stroke="#333" strokeWidth="2"/>
        <ellipse cx="52" cy="101" rx="5" ry={proud?3:5} fill="#2C3E50"/>
        <ellipse cx="78" cy="101" rx="5" ry={proud?3:5} fill="#2C3E50"/>
        <circle cx="54" cy="99" r="1.5" fill="#FFF"/>
        <circle cx="80" cy="99" r="1.5" fill="#FFF"/>
        <path d="M44,90 Q52,86 60,90" stroke="#4A2800" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        <path d="M70,90 Q78,86 86,90" stroke="#4A2800" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        {talking ? (
          <ellipse cx="65" cy="118" rx="8" ry="6" fill="#7B3F00"/>
        ) : proud ? (
          <path d="M56,118 Q65,126 74,118" stroke="#7B3F00" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        ) : (
          <path d="M57,118 Q65,122 73,118" stroke="#7B3F00" strokeWidth="2" fill="none" strokeLinecap="round"/>
        )}
        <ellipse cx="48" cy="238" rx="14" ry="7" fill="#1A1A2E"/>
        <ellipse cx="82" cy="238" rx="14" ry="7" fill="#1A1A2E"/>
      </svg>
    </div>
  );
}

// ─── STUDENT SVG ──────────────────────────────────────────────────────────────
function Student({ expression = "neutral" }) {
  const excited   = expression === "excited";
  const uncertain = expression === "uncertain";
  const thinking  = expression === "thinking";
  return (
    <div style={{ width:"100%", height:"100%" }}>
      <svg viewBox="0 0 110 230" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <ellipse cx="55" cy="165" rx="30" ry="44" fill="#E67E22"/>
        <path d="M42,128 Q55,138 68,128 L71,145 Q55,153 39,145Z" fill="#FFF" opacity="0.85"/>
        <rect x="18" y="128" width="15" height="52" rx="7" fill="#E67E22"/>
        <rect x="77" y="128" width="15" height="52" rx="7" fill="#E67E22"/>
        <ellipse cx="26" cy="182" rx="9" ry="9" fill="#FDBCB4"/>
        <ellipse cx="84" cy="182" rx="9" ry="9" fill="#FDBCB4"/>
        <rect x="10" y="170" width="28" height="20" rx="2" fill="#2980B9"/>
        <line x1="24" y1="170" x2="24" y2="190" stroke="#1A5276" strokeWidth="1.5"/>
        <rect x="48" y="105" width="14" height="22" rx="5" fill="#FDBCB4"/>
        <ellipse cx="55" cy="88" rx="30" ry="32" fill="#FDBCB4"/>
        <path d="M26,78 Q29,50 55,47 Q81,50 84,78 Q76,55 55,53 Q34,55 26,78Z" fill="#2C1810"/>
        {thinking ? (
          <>
            <path d="M38,86 Q43,82 48,86" stroke="#2C3E50" strokeWidth="2" fill="none"/>
            <path d="M62,86 Q67,82 72,86" stroke="#2C3E50" strokeWidth="2" fill="none"/>
          </>
        ) : (
          <>
            <ellipse cx="43" cy="87" rx="5" ry={excited?6:5} fill="#2C3E50"/>
            <ellipse cx="67" cy="87" rx="5" ry={excited?6:5} fill="#2C3E50"/>
            <circle cx="45" cy="85" r="1.5" fill="#FFF"/>
            <circle cx="69" cy="85" r="1.5" fill="#FFF"/>
          </>
        )}
        <path d={uncertain?"M35,76 Q43,78 51,76":excited?"M35,73 Q43,69 51,73":"M35,75 Q43,72 51,75"}
          stroke="#2C1810" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
        <path d={uncertain?"M59,76 Q67,78 75,76":excited?"M59,73 Q67,69 75,73":"M59,75 Q67,72 75,75"}
          stroke="#2C1810" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
        {excited ? (
          <path d="M44,103 Q55,113 66,103" stroke="#7B3F00" strokeWidth="2.5" fill="#E8A87C" strokeLinecap="round"/>
        ) : uncertain ? (
          <path d="M44,105 Q55,102 66,105" stroke="#7B3F00" strokeWidth="2" fill="none" strokeLinecap="round"/>
        ) : (
          <path d="M44,104 Q55,108 66,104" stroke="#7B3F00" strokeWidth="2" fill="none" strokeLinecap="round"/>
        )}
        {thinking && (
          <>
            <circle cx="78" cy="68" r="4" fill="#FFF" opacity="0.8"/>
            <circle cx="86" cy="58" r="6" fill="#FFF" opacity="0.8"/>
            <circle cx="96" cy="46" r="9" fill="#FFF" opacity="0.85"/>
            <text x="96" y="50" textAnchor="middle" fontSize="9" fill="#888">?</text>
          </>
        )}
        <ellipse cx="40" cy="208" rx="12" ry="6" fill="#1A1A2E"/>
        <ellipse cx="70" cy="208" rx="12" ry="6" fill="#1A1A2E"/>
      </svg>
    </div>
  );
}

// ─── DIALOGUE BUBBLE — positions itself above/beside on mobile ────────────────
function Bubble({ text, side, visible, isMobile }) {
  const isLeft = side === "left";

  // On mobile: bubble sits above the character, centred
  // On desktop: bubble floats to the inner side of the character
  const mobileStyle = {
    position: "absolute",
    bottom: "105%",
    left: isLeft ? 0 : "auto",
    right: isLeft ? "auto" : 0,
    width: "clamp(120px, 55vw, 200px)",
    fontSize: "clamp(10px, 2.8vw, 14px)",
  };
  const desktopStyle = {
    position: "absolute",
    top: 10,
    left:  isLeft  ? "100%" : "auto",
    right: !isLeft ? "100%" : "auto",
    width: 210,
    fontSize: 14,
  };

  const style = isMobile ? mobileStyle : desktopStyle;

  return (
    <div style={{
      ...style,
      background: isLeft ? "#FFFDE7" : "#E3F2FD",
      border: `2px solid ${isLeft ? "#F9A825" : "#1565C0"}`,
      borderRadius: 12,
      padding: "8px 12px",
      lineHeight: 1.4,
      color: "#1A1A1A",
      fontFamily: "Georgia, serif",
      boxShadow: "0 3px 12px rgba(0,0,0,0.2)",
      opacity: visible ? 1 : 0,
      transform: visible ? "scale(1)" : "scale(0.88)",
      transition: "opacity 0.3s ease, transform 0.3s ease",
      pointerEvents: "none",
      zIndex: 15,
    }}>
      <div style={{ fontSize:"0.75em", fontWeight:"bold", color: isLeft?"#E65100":"#0D47A1", marginBottom:4, fontFamily:"sans-serif" }}>
        {isLeft ? "Ms. Rivera" : "Alex"}
      </div>
      {text}
    </div>
  );
}

// ─── SPOTLIGHT ────────────────────────────────────────────────────────────────
function Spotlight({ focus }) {
  const pos = {
    teacher: "radial-gradient(ellipse 260px 320px at 17% 90%, transparent 40%, rgba(0,0,0,0.45) 100%)",
    student: "radial-gradient(ellipse 260px 320px at 83% 90%, transparent 40%, rgba(0,0,0,0.45) 100%)",
    none: "rgba(0,0,0,0)",
  };
  return <div style={{ position:"absolute", inset:0, background:pos[focus]||pos.none, transition:"background 1s ease", pointerEvents:"none", zIndex:5 }}/>;
}

// ─── LETTERBOX ────────────────────────────────────────────────────────────────
function Letterbox({ visible }) {
  const barStyle = (top) => ({
    position:"absolute", [top?"top":"bottom"]:0, left:0, right:0,
    height: visible ? "8%" : 0,
    background:"#000",
    transition:"height 0.5s ease",
    zIndex:20,
  });
  return <><div style={barStyle(true)}/><div style={barStyle(false)}/></>;
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar({ progress }) {
  return (
    <div style={{ position:"absolute", bottom:0, left:0, right:0, height:3, zIndex:25, background:"rgba(255,255,255,0.1)" }}>
      <div style={{ height:"100%", width:`${progress*100}%`, background:"linear-gradient(90deg,#F9A825,#E65100)", transition:"width 0.3s linear" }}/>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function ClassroomSim() {
  const [phase,        setPhase]        = useState("idle");
  const [teacherExpr,  setTeacherExpr]  = useState("idle");
  const [studentExpr,  setStudentExpr]  = useState("neutral");
  const [spotlight,    setSpotlight]    = useState("none");
  const [teacherBubble,setTeacherBubble]= useState({ text:"", visible:false });
  const [studentBubble,setStudentBubble]= useState({ text:"", visible:false });
  const [letterbox,    setLetterbox]    = useState(false);
  const [progress,     setProgress]     = useState(0);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [isMobile,     setIsMobile]     = useState(false);
  const cancelRef   = useRef(false);
  const startRef    = useRef(null);
  const total       = SCRIPT.reduce((s,b)=>s+b.duration, 0);

  // Detect mobile
  useEffect(()=>{
    const check = () => setIsMobile(window.innerWidth < 600);
    check();
    window.addEventListener("resize", check);
    return ()=>window.removeEventListener("resize", check);
  },[]);

  // Load voices
  useEffect(()=>{
    const load = ()=>setVoicesLoaded(window.speechSynthesis.getVoices().length>0);
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return ()=>{ window.speechSynthesis.onvoiceschanged=null; };
  },[]);

  // Progress ticker
  useEffect(()=>{
    if(phase!=="playing") return;
    const id=setInterval(()=>{
      if(startRef.current) setProgress(Math.min((Date.now()-startRef.current)/total,1));
    },100);
    return ()=>clearInterval(id);
  },[phase,total]);

  const delay = (ms)=>new Promise(res=>setTimeout(res,ms));

  const runScene = useCallback(async()=>{
    cancelRef.current = false;
    setPhase("playing"); setProgress(0);
    startRef.current = Date.now();
    setLetterbox(true);
    await delay(500);

    for(let i=0;i<SCRIPT.length;i++){
      if(cancelRef.current) break;
      const beat=SCRIPT[i];
      if(beat.speaker==="teacher"){
        setSpotlight("teacher"); setTeacherExpr(beat.expression);
        setStudentBubble({text:"",visible:false});
        setTeacherBubble({text:beat.text,visible:true});
        speak(beat.text, TEACHER_VOICE);
        await delay(beat.duration);
        setTeacherBubble(p=>({...p,visible:false}));
        setTeacherExpr("idle");
      } else if(beat.speaker==="student"){
        setSpotlight("student"); setStudentExpr(beat.expression);
        setTeacherBubble({text:"",visible:false});
        setStudentBubble({text:beat.text,visible:true});
        speak(beat.text, STUDENT_VOICE);
        await delay(beat.duration);
        setStudentBubble(p=>({...p,visible:false}));
      } else {
        if(beat.expression) setStudentExpr(beat.expression);
        await delay(beat.duration);
      }
    }
    if(!cancelRef.current){
      setSpotlight("none"); setLetterbox(false);
      setPhase("done"); setProgress(1);
    }
  },[]);

  const handlePlay = ()=>{
    window.speechSynthesis.cancel();
    setTeacherExpr("idle"); setStudentExpr("neutral");
    setTeacherBubble({text:"",visible:false}); setStudentBubble({text:"",visible:false});
    setSpotlight("none"); setLetterbox(false); setProgress(0);
    runScene();
  };
  const handleStop = ()=>{
    cancelRef.current=true;
    window.speechSynthesis.cancel();
    setPhase("idle"); setLetterbox(false); setSpotlight("none");
    setTeacherBubble({text:"",visible:false}); setStudentBubble({text:"",visible:false});
    setTeacherExpr("idle"); setStudentExpr("neutral"); setProgress(0);
  };

  // Character sizing: percentage of scene width so they scale on every screen
  const teacherW = isMobile ? "18%" : "14.5%";
  const studentW = isMobile ? "16%" : "12%";
  const charBottom = isMobile ? "18%" : "18.5%";

  return (
    <div style={{
      minHeight:"100vh", background:"#0D0D0D",
      display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center",
      fontFamily:"Georgia, serif",
      padding: isMobile ? "16px 8px" : "24px 16px",
      boxSizing:"border-box",
    }}>
      {/* Title */}
      <div style={{ color:"#C9A84C", fontSize: isMobile?10:13, letterSpacing:3, marginBottom:isMobile?10:18,
        textTransform:"uppercase", fontFamily:"sans-serif", textAlign:"center" }}>
        Classroom Simulation · POC
      </div>

      {/* Scene frame — always 16:9 */}
      <div style={{
        position:"relative",
        width:"100%", maxWidth:900,
        aspectRatio:"16/9",
        borderRadius: isMobile?4:8,
        overflow:"hidden",
        boxShadow:"0 16px 60px rgba(0,0,0,0.8)",
        border:"2px solid #2A2A2A",
      }}>
        <ClassroomBg/>

        {/* Characters */}
        <div style={{ position:"absolute", inset:0, zIndex:3 }}>

          {/* Teacher — left */}
          <div style={{
            position:"absolute",
            bottom:charBottom,
            left: isMobile ? "4%" : "6%",
            width:teacherW,
            aspectRatio:"130/260",
          }}>
            <Teacher expression={teacherExpr} spotlight={spotlight==="teacher"}/>
            {teacherBubble.text && (
              <Bubble text={teacherBubble.text} side="left" visible={teacherBubble.visible} isMobile={isMobile}/>
            )}
          </div>

          {/* Student — right */}
          <div style={{
            position:"absolute",
            bottom:charBottom,
            right: isMobile ? "4%" : "6%",
            width:studentW,
            aspectRatio:"110/230",
          }}>
            <Student expression={studentExpr}/>
            {studentBubble.text && (
              <Bubble text={studentBubble.text} side="right" visible={studentBubble.visible} isMobile={isMobile}/>
            )}
          </div>
        </div>

        <Spotlight focus={spotlight}/>
        <Letterbox visible={letterbox}/>
        {phase==="playing" && <ProgressBar progress={progress}/>}

        {/* Idle overlay */}
        {phase==="idle" && (
          <div style={{
            position:"absolute", inset:0, zIndex:30,
            background:"rgba(0,0,0,0.55)",
            display:"flex", flexDirection:"column",
            alignItems:"center", justifyContent:"center", gap:8,
            padding:"0 16px",
          }}>
            <div style={{ color:"#FFF", fontSize:isMobile?14:22, fontFamily:"Georgia, serif", textAlign:"center" }}>
              Classroom Interaction Demo
            </div>
            <div style={{ color:"#C9A84C", fontSize:isMobile?10:13, fontFamily:"sans-serif", letterSpacing:1 }}>
              8 × 7 — a multiplication lesson
            </div>
          </div>
        )}

        {/* Done overlay */}
        {phase==="done" && (
          <div style={{
            position:"absolute", inset:0, zIndex:30,
            background:"rgba(0,0,0,0.5)",
            display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <div style={{ color:"#FFF", fontSize:isMobile?14:18, fontFamily:"Georgia, serif" }}>Scene complete ✓</div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display:"flex", gap:12, marginTop:isMobile?14:22 }}>
        {phase!=="playing" ? (
          <button onClick={handlePlay} style={{
            padding: isMobile ? "10px 24px" : "12px 36px",
            background:"linear-gradient(135deg,#C9A84C,#E8C76A)",
            color:"#0D0D0D", border:"none", borderRadius:6,
            fontSize: isMobile?13:15, fontWeight:"bold",
            fontFamily:"sans-serif", cursor:"pointer",
            letterSpacing:0.5,
            boxShadow:"0 4px 18px rgba(201,168,76,0.4)",
          }}>
            {phase==="done" ? "▶ Replay Scene" : "▶ Play Scene"}
          </button>
        ) : (
          <button onClick={handleStop} style={{
            padding: isMobile ? "10px 24px" : "12px 36px",
            background:"#2A2A2A", color:"#CCC",
            border:"1px solid #444", borderRadius:6,
            fontSize: isMobile?13:15,
            fontFamily:"sans-serif", cursor:"pointer",
          }}>
            ■ Stop
          </button>
        )}
      </div>

      {/* Voice hint */}
      <div style={{ marginTop:10, fontSize:isMobile?10:12, color:"#555", fontFamily:"sans-serif", textAlign:"center" }}>
        {voicesLoaded ? "🔊 Voice synthesis ready" : "⏳ Loading voices…"}
      </div>
    </div>
  );
}
