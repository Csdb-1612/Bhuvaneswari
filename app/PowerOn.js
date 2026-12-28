import {useEffect,useRef,useState} from 'react'
import {Volume2,VolumeX} from 'lucide-react'
import './power-on.css'

const angle=i=>-65+130*i/50
function polar(i,r){
 const a=angle(i)*Math.PI/180
 return [300+Math.sin(a)*r,270-Math.cos(a)*r].map(v=>Number(v.toFixed(3)))
}
const ticks=Array.from({length:51},(_,i)=>{
 const [x1,y1]=polar(i,241),[x2,y2]=polar(i,i%10===0?218:i%5===0?224:232)
 const [x,y]=polar(i,195)
 return <g key={i}>
  <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={i%10===0?2.4:1.1} stroke={i>=45?'#ff8247':'#c5c0b6'}/>
  {i%10===0&&<text x={x} y={y+7} fill={i===50?'#ff8247':'#ece8df'} fontSize="19">{i/10}</text>}
 </g>
})

export default function PowerOn({finish,logo,audio}){
 const overlay=useRef(),arm=useRef(),readout=useRef(),arc=useRef()
 const sound=useRef(),[audible,setAudible]=useState(false)
 useEffect(()=>{
  const el=overlay.current
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash==='#details'){
   finish()
   return
  }
  let start=performance.now()
  const player=audio.current
  const sync=()=>{
   start=performance.now()-player.currentTime*1000
   setAudible(!player.muted)
  }
  player.addEventListener('playing',sync)
  player.muted=false
  if(player.paused)player.play().catch(()=>setAudible(false))
  else sync()
  sound.current=()=>{
   if(!player.paused&&!player.muted){
    player.muted=true
    setAudible(false)
   }else{
    start=performance.now()
    el.classList.remove('closed','charged','opening')
    player.currentTime=0
    player.muted=false
    player.play().then(sync).catch(()=>setAudible(false))
   }
  }
  const main=document.querySelector('main'),header=document.querySelector('header')
  main.inert=header.inert=true
  let raf
  // 10 kΩ × 33 µF = 0.33 s. Display five time constants at 5 V.
  function tick(now){
   const elapsed=(now-start)/1000
   const time=Math.min(1.65,Math.max(0,elapsed-.28))
   const charge=1-Math.exp(-time/.33)
   arm.current.setAttribute('transform',`rotate(${-65+130*charge} 300 270)`)
   arc.current.style.strokeDashoffset=1-charge
   readout.current.textContent=(5*charge).toFixed(2)
   if(elapsed>=.28)el.classList.add('closed')
   if(elapsed>=1.93)el.classList.add('charged')
   if(elapsed>=2.12)el.classList.add('opening')
   if(elapsed>=2.54){finish();return}
   raf=requestAnimationFrame(tick)
  }
  const escape=e=>{if(e.key==='Escape')finish()}
  window.addEventListener('keydown',escape)
  raf=requestAnimationFrame(tick)
  return()=>{
   sound.current=null
   player.removeEventListener('playing',sync)
   player.pause()
   player.currentTime=0
   main.inert=header.inert=false;cancelAnimationFrame(raf);window.removeEventListener('keydown',escape)
  }
 },[finish,audio])
 return <div className="powerOn" ref={overlay} data-lenis-prevent role="dialog" aria-modal="true" aria-label="Charging the circuit to open the portfolio">
  <div className="bootTop">{logo}
   <button className="mono supplySound" aria-pressed={audible} onClick={()=>sound.current?.()}>
    {audible?<Volume2 size={17}/>:<VolumeX size={17}/>}{audible?'Mute':'Enable sound'}
   </button>
   <button className="mono" onClick={finish}>Skip intro ↗</button>
  </div>
  <div className="instrument">
   <svg viewBox="0 0 600 420" aria-hidden="true" textAnchor="middle">
    <defs>
     <radialGradient id="pivot"><stop stopColor="#f1bb8a"/><stop offset=".38" stopColor="#9e522a"/><stop offset=".52" stopColor="#291a15"/><stop offset=".9" stopColor="#131211"/><stop offset="1" stopColor="#a46b49"/></radialGradient>
    </defs>
    <path d="M65.27 160.54 A259 259 0 0 1 534.73 160.54" stroke="#534134" fill="none"/>
    <path ref={arc} d="M65.27 160.54 A259 259 0 0 1 534.73 160.54" pathLength="1" strokeDasharray="1" strokeDashoffset="1" className="hotArc" fill="none"/>
    {ticks}
    <text x="300" y="153" fill="#e8e1d4" fontSize="30">V</text>
    <path d="M286 164h28m-28 6h7m3 0h7m3 0h7" stroke="#c6b8a7" strokeWidth="1.5"/>
    <g ref={arm} transform="rotate(-65 300 270)">
     <path d="M300 29L303 270H297Z" fill="#ff8140" className="needle"/>
     <path d="M300 241v51" stroke="#ca6531" strokeWidth="5"/>
    </g>
    <circle cx="300" cy="270" r="13" fill="url(#pivot)"/>
    <text x="300" y="231" fill="#fff1df" fontSize="31" className="meterValue"><tspan ref={readout}>0.00</tspan><tspan fill="#f69254" fontSize="20"> V</tspan></text>
    <g fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="diagram">
     <path d="M145 343h16q7 0 7-7t7-7h23m47 0h48l6-11 10 22 10-22 10 22 10-22 6 11h125v28m-23 0h46m-46 10h46m-23 0v30H175q-7 0-7-7t-7-7h-16"/>
     <path className="lever" d="M198 329h47"/>
     <circle cx="198" cy="329" r="3"/><circle cx="245" cy="329" r="3"/>
    </g>
    <g className="supply">
     <rect x="30" y="316" width="124" height="94" rx="7" fill="#171616" stroke="#95755c"/>
     <rect x="40" y="327" width="76" height="30" rx="3" fill="#090909" stroke="#554334"/>
     <text x="78" y="349" fontSize="17" fill="#ff985f">5.00 V</text>
     <text x="78" y="380" fontSize="12" letterSpacing="1" fill="#d7bfa9">DC SUPPLY</text>
     <path d="M44 392h68m-68 5h68" stroke="#655141" strokeWidth="2" strokeDasharray="3 3"/>
     <circle cx="139" cy="343" r="10" fill="#bc4e24" stroke="#ff9a68"/>
     <circle cx="139" cy="383" r="10" fill="#0a0908" stroke="#998879"/>
     <path d="M134 343h10m-5-5v10m-5 35h10" stroke="#fff4e8" strokeWidth="2"/>
     <circle className="supplyLed" cx="139" cy="363" r="3"/>
    </g>
    <g fontSize="15" fill="#cdc1b6"><text x="319" y="305">10 kΩ</text><text x="536" y="368">33 µF</text></g>
   </svg>
   <div className="meterCaption mono"><i/><span>Charging</span><span>Ready</span></div>
  </div>
  <div className="bootName mono">C.S.D. Bhuvaneswari</div>
 </div>
}
