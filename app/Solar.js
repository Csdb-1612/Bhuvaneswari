import {useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {ArrowLeft,RotateCcw} from 'lucide-react'
import {Range} from './Lab'
import {Title} from './Type'

const layers=['Cover glass','Silicon cells','Backsheet']

function ArrayView({modules,sun,angle,split,paused}){
 const stage=useRef(),timeline=useRef(),position=useRef(0)
 const selected=Math.floor((modules/4-1)/2)*4+1
 useLayoutEffect(()=>{
  const el=stage.current,roof=el.querySelector('.roof'),panel=roof.querySelector('.selected')
  const others=roof.querySelectorAll('.module:not(.selected)')
  const plates=panel.querySelectorAll('.plate'),lines=el.querySelectorAll('.leader')
  const labels=el.querySelectorAll('.layerLabel'),marks=el.querySelectorAll('.pin')
  const state={zoom:0,open:0,draw:0}
  let width,height,shiftX,shiftY,scale,spacing
  function render(){
   const {zoom,open,draw}=state
   const k=1+(scale-1)*zoom
   roof.style.transform=`translateX(${-width*.127*zoom}px) perspective(${850+zoom*1150}px) rotateX(${50+zoom*8+open*6}deg) rotateZ(${-23+zoom*3}deg) scale3d(${k},${k},${k}) translate3d(${shiftX*zoom}px,${shiftY*zoom}px,0)`
   roof.style.setProperty('--zoom',zoom)
   panel.style.setProperty('--open',open)
   for(let i=0;i<3;i++){
    plates[i].style.transform=`translateZ(${(1-i)*(1.4+open*spacing/k)}px)`
   }
   if(draw<=0){
    el.style.setProperty('--notes',0)
    labels.forEach(label=>label.style.opacity=0)
    return
   }
   el.style.setProperty('--notes',1)
   // Project the actual layer pins into the annotation plane. These
   // coordinates track the perspective transform and viewport changes.
   const box=el.getBoundingClientRect()
   const pins=Array.from(marks,m=>m.getBoundingClientRect())
   for(let i=0;i<3;i++){
    const x=pins[i].left-box.left,y=pins[i].top-box.top
    const labelX=width*.716, end=labelX-10, lift=Math.min(24,height*.06)
    const p=Math.min(1,Math.max(0,(draw-i*.17)/.66))
    const path=lines[i].querySelector('path')
    path.setAttribute('d',`M ${x} ${y} L ${x+Math.min(lift,(end-x)*.5)} ${y-lift} H ${end}`)
    path.style.strokeDashoffset=1-Math.min(1,p*1.4)
    const dot=lines[i].querySelector('g')
    dot.setAttribute('transform',`translate(${x} ${y}) scale(${Math.min(1,p*5)})`)
    labels[i].style.transform=`translate(${labelX+12*(1-p)}px,${y-lift}px) translateY(-50%)`
    labels[i].style.opacity=Math.max(0,(p-.54)/.46)
   }
  }
  function resize(){
   width=el.clientWidth;height=el.clientHeight
   shiftX=roof.offsetWidth/2-panel.offsetLeft-panel.offsetWidth/2
   shiftY=roof.offsetHeight/2-panel.offsetTop-panel.offsetHeight/2
   scale=Math.min(width*.46,height*.84)/panel.offsetWidth
   spacing=height*.264
   render()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(el);resize()
  const tl=timeline.current=gsap.timeline({paused:true,onUpdate:render})
   .to(panel,{outlineColor:'#ff8548',duration:.21})
   .to(others,{opacity:0,duration:.47,ease:'power2.inOut'},.16)
   .to(state,{zoom:1,duration:1.05,ease:'power3.inOut'},.12)
   .to(panel,{outlineColor:'transparent',duration:.38},.52)
   .to(state,{open:1,duration:1,ease:'power3.inOut'},.97)
   .to(state,{draw:1,duration:.84,ease:'none'},1.78)
  tl.progress(position.current)
  return()=>{position.current=tl.progress();observer.disconnect();tl.revert()}
 },[modules])
 useLayoutEffect(()=>{
  const tl=timeline.current
  if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)tl.pause().progress(split?1:0)
  else if(split)tl.timeScale(1).play()
  else tl.timeScale(1.45).reverse()
 },[split,paused,modules])
 return <div className="solarScene" ref={stage} style={{'--light':.29+.8*sun/1000,'--shift':`${angle}%`}}>
  <div className="roof" aria-hidden="true">
   {Array.from({length:modules},(_,i)=>i===selected?
    <div key={i} className="module selected">
     {layers.map((name,j)=><div className={`plate layer${j}`} key={name}><i className="pin"/></div>)}
    </div>:<div className="module" key={i}/>)}
  </div>
  <svg className="leaders" aria-hidden="true">{layers.map(name=><g className="leader" key={name}>
   <path pathLength="1" strokeDasharray="1" fill="none" stroke="#ff905a"/>
   <g><circle r="7" fill="#ff773d40" stroke="#ffae7b"/><circle r="3" fill="#fff6df"/></g>
  </g>)}</svg>
  {layers.map((name,i)=><div className="layerLabel" key={name} aria-hidden={!split}><small className="mono">0{i+1}</small>{name}</div>)}
 </div>
}

export default function Solar({paused}){
 const [sun,setSun]=useState(850),[angle,setAngle]=useState(15),[modules,setModules]=useState(12),[split,toggle]=useState(false)
 const power=(modules*.4*sun/1000*Math.cos(angle*Math.PI/180)).toFixed(2)
 return <section className="lab">
 <div className="eyebrow reveal"><span/>02 / 02　Internship · 2024</div>
 <div className="labtitle"><Title lines={['Rooftop solar PV']}/><a href="#projects" className="detailLink"><ArrowLeft size={17}/> EV charging</a></div>
 <div className="desk reveal"><div className="stage">
 <ArrayView modules={modules} sun={sun} angle={angle} split={split} paused={paused}/>
 <div className="views"><button onClick={()=>toggle(false)} aria-pressed={!split}>Array</button><button onClick={()=>toggle(true)} aria-pressed={split}>Module layers</button></div></div>
 <aside><span className="mono">Idealised DC output</span><div className="lcd">{power} kW</div>
 <Range label="Modules" min={4} max={16} value={modules} set={setModules} inc={4}/>
 <Range label="Direct irradiance" min={0} max={1000} value={sun} set={setSun} unit=" W/m²" inc={10}/>
 <Range label="Angle from normal" min={0} max={90} value={angle} set={setAngle} unit="°"/>
 <button className="ring" aria-label="Reset array" onClick={()=>{setSun(850);setModules(12);setAngle(15);toggle(false)}}><RotateCcw size={17}/></button></aside></div>
 <div className="documentation"><Title sub lines={['From a load calculation to a roof layout']}/><p>During my 240-hour internship with SkillDzire, I worked on sizing inverters and drawing the connections for a rooftop PV system in AutoCAD. In SketchUp, I modelled how a module fits together.</p><p>This example assumes 400 W modules at 1,000 W/m². Output scales with direct irradiance and the cosine of the incidence angle. It excludes diffuse light, temperature, shading and conversion losses.</p></div>
 </section>
}
