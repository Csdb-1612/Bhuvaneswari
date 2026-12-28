import {useEffect,useState,useRef} from 'react'
import {Play,Pause,RotateCcw,ArrowUpRight,ArrowRight} from 'lucide-react'
import {initial,step} from './model.mjs'
import Rig from './Rig'
import {Title} from './Type'
import tables from './tables.json'
import './lab.css'

export function Range({label,unit='',value,min,max,inc=1,set}){
 return <label className="range">{label}<output>{value}{unit}</output><input type="range" min={min} max={max} step={inc} value={value} onChange={e=>set(Number(e.target.value))}/></label>
}
const modes=['Model','Circuit','Analysis']
const readings=['17.40','20.41']
function Tables(){
 const [idx,choose]=useState(2)
 const rows=tables[idx]
 const columns=idx<2?[]:rows[1].slice(0,5)
 return <div className="records">
 <div className="tabs">{['LED example','Controller','Transmitter','Receiver'].map((name,i)=><button key={name} aria-pressed={i===idx} onClick={()=>choose(i)}>{name}</button>)}</div>
 <p>DocumentationData.docx · Table {idx+1} of 4</p>
 <div className="tableBox" tabIndex="0" data-lenis-prevent>
 <table>{columns.length>0&&<thead><tr>{columns.map(name=><th scope="col" key={name}>{name}</th>)}</tr></thead>}
 <tbody>{rows.slice(idx<2?0:2).filter(row=>row.some(c=>c.trim())).map((row,i)=><tr key={i}>{row.slice(0,columns.length||row.length).map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
 </div>
}
const notes=[
 'The panel supplies DC power. A switching stage drives alternating current through the transmitter coils.',
 'Alternating current in the road coils produces a changing magnetic field. The drawing groups the transmitter circuits into a single stage.',
 'A coil beneath the car picks up an alternating voltage as magnetic flux through it changes. Alignment and distance affect coupling.',
 'The receiver rectifies AC to DC. This is a conceptual power path; voltage alone does not establish battery charging power.',
 'A 100 kΩ / 10 kΩ divider scales the input for the ATmega. Its program updates the LCD on a rising reading above 5 V and resets the peak one second after the last rise.'
]
function Circuit({running,s}){
 const [n,set]=useState(2)
 return <div className="schematic">
 <div className={'chain '+(running?'run':'')}>{['Solar DC','AC drive + Tx','Receiver','Rectifier','ATmega + LCD'].map((v,i)=><button key={v} aria-pressed={i===n} onClick={()=>set(i)}><svg viewBox="0 0 72 44">
 <path d={['M7 23h58M21 9v28M31 15v16M41 9v28M51 15v16','M4 27h8a6 9 0 1 1 12 0a6 9 0 1 1 12 0a6 9 0 1 1 12 0a6 9 0 1 1 12 0h8M12 11h48','M4 17h8a6 9 0 1 0 12 0a6 9 0 1 0 12 0a6 9 0 1 0 12 0a6 9 0 1 0 12 0h8M12 33h48','M4 22h64M25 8l22 14-22 14zM47 8v28','M16 8h40v28H16zM24 1v7m12-7v7m12-7v7M24 36v7m12-7v7m12-7v7M23 16h26v11H23z'][i]}/></svg>{v}</button>)}</div>
 <p>{notes[n]}</p><small className="mono">Conceptual power path · {s.recorded?`${s.lcd.toFixed(2)} V on LCD`:`${s.voltage.toFixed(2)} V simulated`}</small></div>
}
function Analysis({s}){
 return <div className="plot"><div className="mono">Receiver voltage · illustrative · last 8 s</div>
 <svg viewBox="0 0 740 230" role="img" aria-label="Simulated voltage over time, with a threshold at 5 volts">{[0,5,10,15,20].map(v=><g key={v}><path d={`M50 ${207-v*9}h680`} stroke={v===5?'#db9061':'#ffffff26'} strokeDasharray={v===5?'5 4':null}/><text x="0" y={211-v*9} fill="#aaa">{v} V</text></g>)}
 <polyline points={s.trace.map((v,i)=>`${51+(240-s.trace.length+i)*2.83},${207-v*9}`).join(' ')} stroke="#ff8042" strokeWidth="2.5" fill="none"/></svg>
 <p>The dashed line marks 5 V. The display holds the last rising peak, so its value can differ from the live trace.</p></div>
}
function Prototype(){
 const [idx,set]=useState(0)
 return <div className="photos"><img src={`/${['prototype','test1','test2','setup'][idx]}.webp`} alt={['Tabletop PV panel, coil road and model vehicle','LCD at 17.40 V','LCD at 20.41 V','Labelled setup with six transmitting coils'][idx]}/><div>{['Full rig',...readings.map(v=>v+' V'),'Setup'].map((v,i)=><button key={v} aria-pressed={idx===i} onClick={()=>set(i)}>{v}</button>)}</div><small>{idx===3?'Team diagram · Transmitter assembly':'Team photographs · Final report, figures 5.1–5.3'}</small></div>
}
export default function Lab({paused,details,suspended}){
 const [mode,setMode]=useState(0),[run,setRun]=useState(!paused),[speed,setSpeed]=useState(1),[sun,setSun]=useState(850),[gap,setGap]=useState(10),[s,set]=useState(initial),[view,look]=useState(paused?'Orbit':'Cinema'),[key,reset]=useState(0)
 const [sample,select]=useState(0)
 const sim=sample===-1||mode===2
 const desk=useRef()
 const [visible,show]=useState(false)
 useEffect(()=>{
  if(details)return
  const observer=new IntersectionObserver(([entry])=>show(entry.isIntersecting),{rootMargin:'240px'})
  observer.observe(desk.current)
  return()=>observer.disconnect()
 },[details])
 const running=run&&!details&&visible&&!suspended
 const display=sim?s:{...s,recorded:true,lcd:Number(readings[sample]),peak:1,voltage:0}
 useEffect(()=>{if(paused){setRun(false);look('Orbit')}},[paused])
 useEffect(()=>{
  if(!running)return
  const id=setInterval(()=>{if(!document.hidden)set(old=>step(old,1/30,speed,gap,sun))},1000/30)
  return()=>clearInterval(id)
 },[running,speed,gap,sun])
 function clear(){set(initial());setRun(false);setGap(10);setSun(850);setSpeed(1);look('Orbit');reset(k=>k+1)}
 return <section className="lab">
 <div className="eyebrow reveal"><span/>01 / 02　Team project · 2024</div>
 <div className="labtitle"><Title lines={['Wireless EV charging']}/><a href="#solar" className="detailLink">Solar PV <ArrowRight size={17}/></a></div>
 {details?<><a className="detailLink back" href="#projects">← Back to interactive model</a><div className="desk full reveal"><Prototype/></div></>:<>
 <div className="tabs reveal">{modes.map((v,i)=><button key={v} onClick={()=>setMode(i)} aria-pressed={mode===i}>{v}</button>)}<a href="#details">Prototype & details <ArrowUpRight size={15}/></a></div>
 <div ref={desk} className="desk reveal">
 <div className="stage">
 {mode===0&&<>{visible&&<Rig key={key} state={display} view={view} gap={sim?gap:10} orbit={()=>look('Orbit')}/>}<div className="views">{['Cinema','Orbit','X-ray','Exploded'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>look(v)}>{v}</button>)}</div></>}
 {mode===1&&<Circuit running={running} s={display}/>}
 {mode===2&&<Analysis s={s}/>}
 </div>
 {mode<3&&<aside>{mode!==2&&<div className="tabs source"><button aria-pressed={!sim} onClick={()=>select(0)}>Recorded</button><button aria-pressed={sim} onClick={()=>select(-1)}>Simulation</button></div>}
 <span className="mono">{sim?'Simulated':'Photographed'} · 16 × 2 LCD</span><div className="lcd"><i className={display.peak?'lit':''}/>{display.lcd?`Voltage: ${display.lcd.toFixed(2)} V`:'Voltage='}</div>
 {sim?<>
 <Range label="Vehicle speed" value={speed} min={.25} max={2} inc={.25} unit="×" set={setSpeed}/>
 <Range label="Coil gap" value={gap} min={2} max={60} unit=" mm" set={setGap}/>
 <Range label="Irradiance" value={sun} min={0} max={1000} inc={10} unit=" W/m²" set={setSun}/>
 </>:<><div className="readings">{readings.map((v,i)=><button key={v} aria-pressed={i===sample} onClick={()=>select(i)}>Fig. 5.{1+i*2}<span>{v} V</span></button>)}</div>
 <p className="readingNote">Choose a reading to set the LCD. The animation illustrates motion only.</p></>}
 <div className="actions"><button className="primary" onClick={()=>setRun(!run)}>{run?<Pause size={15}/>:<Play size={15}/>}{run?'Pause':'Run'}</button><button className="ring" aria-label="Reset demonstration" onClick={clear}><RotateCcw size={17}/></button></div></aside>}
 </div></>}
 <div className="documentation"><Title sub lines={['Power across an air gap']}/><p>We wired a row of transmitter coils along a model road and mounted the receiver under a small car. An ATmega read the voltage and sent it to the display on the chassis.</p><p>The interactive model uses an illustrative voltage curve. The display follows our firmware’s threshold and peak logic. The photographs show the actual readings we recorded.</p><a className="detailLink" href="/monitor.txt" target="_blank">Original firmware <ArrowUpRight size={17}/></a><small>Team: C.S.D. Bhuvaneswari, D. Nandini, D. Sri Harsha Vardhan Reddy and M. Ajantha · Narayana Engineering College, Gudur</small></div>
 {details?<div className="desk full"><Tables/></div>:<a className="detailLink" href="#details">View photographs & original tables <ArrowUpRight size={17}/></a>}
 </section>
}
