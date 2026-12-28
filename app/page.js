'use client'
import {useState,useRef,useEffect,useLayoutEffect,useCallback} from 'react'
import {ArrowUpRight,ArrowRight,ArrowLeft,ArrowDown,Pause,Play,Menu,X,Copy,Check,RotateCcw} from 'lucide-react'
import gsap from 'gsap'
import {SplitText} from 'gsap/SplitText'
import {Roll,Title} from './Type'
import Lenis from 'lenis'
import Coil from './Coil'
import Lab from './Lab'
import Solar from './Solar'
import PowerOn from './PowerOn'

const pages=['Home','About','Projects','Experience','Contact']
const route=()=>location.hash.slice(1).toLowerCase()||'home'
function Mark(){return <svg viewBox="0 0 62 42" width="56" height="40" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M12 2H38C54 2 52 15 41 20C52 26 42 40 29 40H0L8 15H19L14 31H30C35 31 37 25 32 25H19L22 17H34C39 17 42 11 37 11H9Z"/><circle cx="52" cy="35" r="4.5" fill="var(--accent)"/></svg>}
function Sound(){
 const [on,set]=useState(false),audio=useRef()
 useEffect(()=>()=>{audio.current?.close()},[])
 function toggle(){
  if(on){audio.current.close();audio.current=null;set(false);return}
  const ac=audio.current=new AudioContext(),gain=ac.createGain()
  gain.gain.value=0;gain.gain.linearRampToValueAtTime(.035,ac.currentTime+.8);gain.connect(ac.destination)
  for(const hz of [60,60.28,120.3]){const o=ac.createOscillator();o.frequency.value=hz;o.connect(gain);o.start()}
  set(true)
 }
 return <button className={'sound '+(on?'audible':'')} aria-pressed={on} onClick={toggle} aria-label={`Sound ${on?'on':'off'}`}><span className="bars">{[5,12,19,9,15,6].map((h,i)=><i key={i} style={{height:h,animationDelay:`-${i*.14}s`}}/>)}</span><span>Sound {on?'on':'off'}</span></button>
}
export default function Site(){
 const [booting,boot]=useState(true)
 const charge=useRef()
 function replay(){
  const player=charge.current
  player.currentTime=0
  player.muted=false
  // Start inside the click itself, including on browsers that block autoplay.
  player.play().catch(()=>{})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)boot(true)
 }
 const finish=useCallback(()=>boot(false),[])
 const [page,setPage]=useState('home'),[menu,setMenu]=useState(false),[paused,pause]=useState(false)
 const main=useRef(),lenis=useRef(),dialog=useRef()
 const [details,setDetails]=useState(false)
 const [slide,setSlide]=useState(0)
 const go=useRef()
 useEffect(()=>{
  history.scrollRestoration='manual'
  const sections=Array.from(main.current.children)
  function change(p=route(),instant=false){
   setMenu(false)
   if(p==='details'){
    lenis.current?.stop()
    setDetails(true)
    if(!dialog.current.open)dialog.current.showModal()
    dialog.current.scrollTop=0
    return
   }
   if(dialog.current.open){dialog.current.close();setDetails(false);lenis.current?.start()}
   if(p==='home')setSlide(0)
   const target=sections.find(el=>el.dataset.section===p)||sections[0]
   const crossingHero=scrollY<innerHeight||target===sections[0]
   if(lenis.current)lenis.current.scrollTo(target,{immediate:instant,duration:crossingHero?1.95:1.3,easing:t=>(1-Math.cos(Math.PI*t))*.5,force:true})
   else window.scrollTo(0,target.offsetTop)
  }
  function navigate(p){
   if(route()!==p)history.pushState(null,'','#'+p)
   change(p)
  }
  go.current=navigate
  const back=()=>change()
  function anchor(e){
   const link=e.target.closest('a[href^="#"]')
   if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault();navigate(link.hash.slice(1))
  }
  const update=()=>{
   let current=sections[0]
   for(const el of sections)if(el.getBoundingClientRect().top<=innerHeight*.42)current=el
   setPage(current.dataset.section)
   document.documentElement.classList.toggle('scrolled',scrollY>50)
  }
  change(route(),true);update()
  pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
  addEventListener('popstate',back);addEventListener('click',anchor)
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update)
  const esc=e=>{if(e.key==='Escape')setMenu(false)}
  addEventListener('keydown',esc)
  return()=>{removeEventListener('popstate',back);removeEventListener('keydown',esc);removeEventListener('click',anchor);removeEventListener('scroll',update);removeEventListener('resize',update)}
 },[])
 useEffect(()=>{
  if(paused||booting)return
  const l=lenis.current=new Lenis({autoRaf:true,duration:1.03,anchors:false})
  if(dialog.current.open)l.stop()
  return()=>{l.destroy();lenis.current=null}
 },[paused,booting])
 useLayoutEffect(()=>{
  if(booting||paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const root=main.current
  gsap.registerPlugin(SplitText)
  const sections=Array.from(root.children)
  const hero=sections[0],art=root.querySelector('.profile .art'),array=root.querySelector('.roof')
  const clamp=v=>Math.min(1,Math.max(0,v))
  const splits=Array.from(root.querySelectorAll('.profile p,.documentation p,.contact p'),el=>
   SplitText.create(el,{type:'lines',linesClass:'copyLine',mask:'lines',autoSplit:true,
    onSplit:split=>{split.lines.forEach((line,i)=>line.style.setProperty('--line',i))}}))
  const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const el=entry.target
    if(el.matches('p,.entry,.documentation')){
     el.classList.toggle('inFrame',entry.isIntersecting)
     continue
    }
    if(!entry.isIntersecting)continue
    gsap.fromTo(el,{opacity:0,y:el.classList.contains('desk')?65:35},{opacity:1,y:0,duration:.85,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})
    reveal.unobserve(el)
   }
  },{threshold:.025})
  const progress=()=>{
   const h=innerHeight
   const p=clamp((scrollY-hero.offsetHeight+h*1.13)/(h*.89))
   hero.style.setProperty('--scroll',p)
   hero.style.setProperty('--release',clamp(scrollY/Math.max(1,hero.offsetHeight-h)))
   const a=clamp(1-sections[1].getBoundingClientRect().top/h)
   art.style.setProperty('--turn',`${(1-a)*62}deg`)
   art.style.setProperty('--spread',`${(1-a)*27}%`)
   const roof=clamp((h-array.parentElement.getBoundingClientRect().top)/(h*.56))
   array.style.setProperty('--raise',`${(1-roof)*75}px`)
   const end=sections.at(-1).getBoundingClientRect()
   sections.at(-1).style.setProperty('--turn',`${-22+38*clamp(end.top/h)}deg`)
  }
  const ctx=gsap.context(()=>{
   gsap.from('.homeBottom',{opacity:0,y:22,duration:.75,delay:.5,ease:'power3.out',clearProps:'all'})
   root.querySelectorAll('[data-section]:not([data-section=home]) .reveal:not(.eyebrow),.documentation,.entry p,.documentation p').forEach(el=>reveal.observe(el))
  },main)
  progress();addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress)
  return()=>{ctx.revert();reveal.disconnect();splits.forEach(split=>split.revert());removeEventListener('scroll',progress);removeEventListener('resize',progress);hero.style.removeProperty('--scroll');hero.style.removeProperty('--release')}
 },[paused,booting])
 return <>
 <audio ref={charge} src="/charge.wav" preload="auto"/>
 {booting&&<PowerOn finish={finish} logo={<Mark/>} audio={charge}/>}
 <Coil page={page} slide={slide} booting={booting} paused={paused||details} onPull={()=>go.current('projects')}/>
 <header><a href="#home" aria-label="Bhuvaneswari home" onClick={()=>setMenu(false)}><Mark/></a>
 <nav className={menu?'open':''}>{pages.map(p=><a key={p} href={'#'+p.toLowerCase()} aria-label={p} aria-current={(page==='solar'?'projects':page)===p.toLowerCase()?'page':undefined}><Roll text={p}/></a>)}</nav>
 <div className="audioTools"><button className="replay" aria-label="Replay intro with sound" title="Replay intro with sound" onClick={replay}><RotateCcw size={16}/><span>Replay intro</span></button><Sound/></div><button className="hamburger" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Navigation">{menu?<X/>:<Menu/>}</button></header>
 <main ref={main}>
  <div data-section="home"><Home paused={paused} pause={pause} slide={slide} set={setSlide}/></div>
  <div data-section="about"><Profile/></div>
  <div data-section="projects"><Lab paused={paused} suspended={details}/></div>
  <div data-section="solar"><Solar paused={paused}/></div>
  <div data-section="experience"><Profile experience/></div>
  <div data-section="contact"><Contact/></div>
 </main>
 <dialog ref={dialog} data-lenis-prevent aria-label="Prototype and original tables" onCancel={e=>{e.preventDefault();go.current('projects')}}>
  <a href="#projects" className="closeDetails ring" aria-label="Close details"><X size={20}/></a>
  {details&&<Lab paused details/>}
 </dialog></>
}
function Home({paused,pause,slide,set}){
 const href=['#projects','#projects','#solar'][slide]
 return <>
 <section className="hero">
 <div key={slide} className={'art view'+slide}>
 {slide===1?<Transmission/>:slide===2?<ArrayDrawing/>:null}
 </div>
 <div className="intro" key={'copy'+slide}>
 <div className="eyebrow reveal"><span/>{['Electrical Engineer','Final year project  /  2024','Solar PV design  /  2024'][slide]}</div>
 <Title lines={['C.S.D.|Bhuvaneswari','Wireless|EV charging','Rooftop|solar PV'][slide].split('|')}/>
 <p className="reveal">{['I work on wireless power transfer and solar energy systems.','Our team built a model road that transfers power to a moving vehicle.','From roof layout to inverter sizing, explore how a solar array comes together.'][slide]}</p>
 <a className="primary reveal" href={href} onPointerEnter={()=>{if(!slide)import('./scene')}}><Roll text={['Explore projects','Open charging lab','Explore the array'][slide]}/><ArrowUpRight size={19}/></a>
 </div>
 <div className="homeBottom reveal"><a className="scroll mono" href="#about"><span className="ring"><ArrowDown size={17}/></span>Scroll to explore</a>
 <div className="slideNav"><button className="motion" aria-label={paused?'Resume motion':'Pause motion'} onClick={()=>pause(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button><span className="counter mono">0{slide+1}<i><b style={{width:`${(slide+1)*100/3}%`}}/></i><small>03</small></span>
 <button className="ring" aria-label="Previous slide" onClick={()=>set((slide+2)%3)}><ArrowLeft size={19}/></button><button className="ring" aria-label="Next slide" onClick={()=>set((slide+1)%3)}><ArrowRight size={19}/></button></div></div>
 </section>
 </>
}
function ArrayDrawing(){return <div className="array">{Array.from({length:48},(_,i)=><i key={i}/>)}</div>}
function Transmission(){return <div className="transmission">{[0,1].map(i=><div key={i}>{Array.from({length:15},(_,j)=><i key={j} style={{inset:`${j*2}%`,animationDelay:`${(j+i*12)*.1}s`}}/>)}</div>)}</div>}
function Profile({experience,paused}){
 const entries=[
 ['01','Solar PV Plant Design','SkillDzire · 240 hours','I worked through load calculations, chose inverter ratings and drew a rooftop system’s single-line diagram in AutoCAD. I used SketchUp to model the layers of a silicon module.','#solar'],
 ['02','Wireless EV charging','Final-year team project','We laid coils along a short stretch of model road. As the car moved past each coil, an LCD on the chassis showed the voltage picked up by the receiver.','#projects'],
 ['03','Electrical & Electronics Engineering','B.Tech · Narayana Engineering College, Gudur','My final year brought together two sides of power engineering: how a solar panel generates electricity and how to get it across an air gap.','#about']]
 return <section className="inner profile">
 <div className="eyebrow reveal"><span/>{experience?'Education & training  /  2024':'About me'}</div>
 {experience?<><Title lines={['Experience']}/>{entries.map(([n,title,org,text,url])=><article key={n} className="entry reveal"><sup>{n}</sup><div><a href={url}>{title} <ArrowUpRight size={22}/></a><small>{org}</small></div><p>{text}</p></article>)}</>:<>
 <div className="art"><Transmission/></div>
 <Title lines={['I’m','Bhuvaneswari']}/>
 <p className="reveal">I studied Electrical and Electronics Engineering at Narayana Engineering College in Gudur.</p><p className="reveal">For our final project, three classmates and I built a road small enough to fit on a desk. We wanted to see if we could transfer power to a vehicle while it was moving.</p>
 <a className="primary reveal" href="#projects"><Roll text="See the prototype"/><ArrowRight size={18}/></a></>}
 </section>
}
function Contact(){
 const [copied,set]=useState(false)
 const address='rootzero.desk@gmail.com'
 return <section className="inner contact">
 <svg className="signal" viewBox="0 0 1000 480" aria-hidden="true">{Array.from({length:54},(_,i)=><path key={i} opacity={.25+i/85} d={`M0 ${240+i} C240 ${250-i*5} 330 ${480-i*8} 490 238 S780 ${-50+i*11} 1000 ${130+i*4}`}/>)}</svg>
 <div className="eyebrow reveal"><span/>Contact</div><Title lines={['Let’s talk']}/>
 <p className="reveal">For enquiries about Bhuvaneswari’s work, email Root Zero.</p>
 <div className="address reveal"><a href={`mailto:${address}?subject=For%20C.S.D.%20Bhuvaneswari`}>{address} <ArrowUpRight/></a><button aria-label="Copy email" className="ring" onClick={async()=>{try{await navigator.clipboard.writeText(address);set(true);setTimeout(()=>set(false),2000)}catch{window.prompt('Copy email',address)}}}>{copied?<Check/>:<Copy/>}</button></div>
 <footer className="mono">Design & development by <a href="https://rootzerodesk.vercel.app/">Root Zero ↗</a><a className="detailLink" href="#home">Back to top ↑</a></footer>
 </section>
}
