import {useEffect,useRef} from 'react'
import {makeWinding} from './winding'
import {sectionLights} from './lights'

export default function Coil({page,slide,paused,onPull,booting}){
 const canvas=useRef(),strand=useRef(),handle=useRef(),settings=useRef(),backup=useRef()
 settings.current={page,slide,paused,onPull,booting}
 useEffect(()=>{
  const thread=strand.current,button=handle.current,pen=thread.getContext('2d')
  const hero=document.querySelector('.hero')
  const lights=sectionLights(pen)
  let body=canvas.current,winding=makeWinding(body)
  let w,h,dpr,size,cx,cy,raf,t=0,last=0,dx=0,dy=0,x=0,y=0,amount=0,drag=0,start=null
  let lastPage='',dirty=true,intro=1
  const resize=()=>{
   w=document.documentElement.clientWidth;h=innerHeight;dpr=Math.min(devicePixelRatio,1.65)
   size=Math.round(w<=700?Math.min(.92*w,.42*h):Math.min(w*.54,h*.86))
   cx=w*(w<=700?.59:.75);cy=w<=700?Math.max(h,720)*(h<=800?.27:.29):Math.max(h,685)*.5
   if(w<=700&&h<=800)size=Math.min(.75*w,295)
   body.width=body.height=Math.round(Math.min(size*Math.max(1.6,dpr),1450))
   body.style.width=body.style.height=size+'px'
   thread.width=w*dpr;thread.height=h*dpr;pen.setTransform(dpr,0,0,dpr,0,0)
   dirty=true
  }
  function lost(){
   body.style.visibility='hidden'
   body=backup.current
   winding=makeWinding(body,true)
   resize()
  }
  const primary=body
  primary.addEventListener('webglcontextlost',lost)
  const move=e=>{
   if(!settings.current.paused||start){dx=e.clientX/w-.5;dy=e.clientY/h-.5}
   if(start)drag=Math.min(1,Math.hypot(e.clientX-start.x,e.clientY-start.y)/Math.min(w*.35,320))
   dirty=true
  }
  const down=e=>{if(e.button!==0)return;button.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY};drag=0;move(e)}
  const up=e=>{
   if(!start)return
   const go=e.type==='pointerup'&&(drag>.36||drag<.025)
   start=null;drag=0
   if(go)settings.current.onPull()
  }
  const scroll=()=>{dirty=true}
  let seed=70
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const dust=Array.from({length:245},()=>[rand()-.5,rand()-.5,rand(),rand()*6])
  function draw(ms){
   raf=requestAnimationFrame(draw)
   if(settings.current.booting){button.hidden=true;last=ms;return}
   const {page,slide,paused}=settings.current,home=page==='home'&&slide===0
   const change=lastPage!==page+slide+paused
   if(document.hidden||(!change&&!dirty&&(paused||ms-last<28)))return
   const dt=Math.min(.06,(ms-last)/1000);last=ms
   if(!paused)t+=dt
   if(change)lastPage=page+slide+paused
   dirty=false
   const ease=paused?1:1-Math.exp(-dt*5.8)
   x+=(dx-x)*ease;y+=(dy-y)*ease
   // Let the complete torus sit in view before the first turns slip off.
   // The last turn feeds into the very same point that switches on About.
   const pin=Math.max(0,hero.parentElement.offsetHeight-hero.offsetHeight)
   const released=Math.max(0,scrollY-pin)
   const progress=Math.min(1,Math.max(0,(scrollY-.075*h)/Math.max(1,lights.firstStop-.075*h)))
   const unwind=progress*progress*(3-2*progress)
   const goal=home?Math.max(drag,unwind):1
   const rate=start?10:home?5.5:7
   amount+=(goal-amount)*(paused?1:1-Math.exp(-dt*rate))
   if(Math.abs(goal-amount)<.003)amount=goal
   intro=paused?0:intro*Math.exp(-dt*2.8)
   const a=.84+.14*Math.sin(t*.85)+x*.23+intro*1.7+amount*.95
   const b=1+.15*Math.sin(t*1.13)+y*.26-intro*.67
   const centerX=cx+(w-cx)*amount*.51+x*12
   const centerY=cy+Math.sin(t*1.5)*size*.018+y*10-amount*h*.045-released*.7
   const scale=(1-.43*amount)*(1-.28*intro)
   const r=size*scale
   const visible=amount<.966
   pen.clearRect(0,0,w,h)
   body.style.visibility=visible?'visible':'hidden'
   let tx=w*.977,ty=0
   if(visible){
    body.style.transform=`translate3d(${centerX-size/2}px,${centerY-size/2}px,0) scale(${scale})`
    const tip=winding.draw(a,b,t,amount)
    tx=centerX+tip[0]*r;ty=centerY+tip[1]*r
    pen.save();pen.globalAlpha=1-amount
    for(const [u,v,k,p] of dust){
     pen.fillStyle=`rgba(255,${130+70*k},94,${k*(.39+.34*Math.sin(p+t))})`
     pen.beginPath();pen.arc(centerX+u*r*1.54+22*Math.sin(t*.45+p),centerY+v*r*1.5+23*Math.cos(t*.5+p),k*k*1.8+.22,0,7);pen.fill()
    }
    pen.translate(centerX,centerY);pen.rotate(-a)
    for(let i=0;i<29;i++){
     const f=i/29
     pen.strokeStyle=`rgba(253,117,51,${(.055+.15*Math.pow(Math.cos(i*8),4))*(1-f*.93)})`
     pen.lineWidth=.8
     pen.beginPath();pen.ellipse(0,0,r*(.501+f*.21),r*(.13+.36*Math.cos(b)+.12*f),(f-.29)*.53+.065*Math.sin(t*.42+f),0,Math.PI*2);pen.stroke()
    }
    pen.restore()
   }
   // The terminal stays attached to the last turn when the wire is pulled.
   const hx=start?(dx+.5)*w:Math.min(w*.922,cx+size*.30)
   const hy=start?(dy+.5)*h:cy+size*.29-released
   const show=home&&scrollY<h*.075
   button.hidden=!show&&!start
   button.style.transform=`translate3d(${hx}px,${hy}px,0)`
   button.classList.toggle('held',!!start)
   const path=new Path2D()
   if(visible||start){
    path.moveTo(tx,ty)
    path.bezierCurveTo(tx+r*.06,ty+r*.17,hx-r*.07,hy-r*.07,hx,hy)
   }else path.moveTo(hx,hy)
   const tip=lights.trace(path,w,h,t,!paused,[hx,hy],pin)
   pen.lineJoin='round';pen.lineCap='round'
   pen.strokeStyle='#431b0c';pen.lineWidth=show?3.5:2.5;pen.stroke(path)
   pen.strokeStyle='#d77a41';pen.lineWidth=show?1.35:1.05;pen.stroke(path)
   if(show){
    pen.shadowColor='#ff7432';pen.shadowBlur=9;pen.strokeStyle='#ffd295';pen.lineWidth=1.7
    pen.setLineDash([13,154]);pen.lineDashOffset=-t*112;pen.stroke(path)
    pen.setLineDash([]);pen.shadowBlur=0
   }
   lights.paint(show?null:tip,t)
  }
  resize();raf=requestAnimationFrame(draw)
  button.addEventListener('pointerdown',down)
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
  window.addEventListener('resize',resize);window.addEventListener('scroll',scroll)
  return()=>{lights.dispose();cancelAnimationFrame(raf);primary.removeEventListener('webglcontextlost',lost);winding.dispose();button.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('resize',resize);window.removeEventListener('scroll',scroll)}
 },[])
 return <><canvas className="wire" ref={strand} aria-hidden="true"/><canvas className="winding" ref={canvas} aria-hidden="true"/><canvas className="winding" ref={backup} aria-hidden="true"/><button ref={handle} className="terminal" aria-label="Pull wire or press to open the charging project" onClick={e=>{if(!e.detail)onPull()}}><i/><span className="mono">Pull wire</span></button></>
}
