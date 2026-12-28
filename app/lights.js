// Each cubic starts at the previous endpoint. Draw only its leading
// portion so a scroll reversal follows exactly the same copper.
function extend(path,a,b,c,d,p){
 const mix=(u,v)=>[u[0]+(v[0]-u[0])*p,u[1]+(v[1]-u[1])*p]
 const ab=mix(a,b),bc=mix(b,c),cd=mix(c,d)
 const abc=mix(ab,bc),end=mix(abc,mix(bc,cd))
 path.bezierCurveTo(...ab,...abc,...end)
 return end
}
const clamp=x=>Math.max(0,Math.min(1,x))

export function sectionLights(pen){
 const root=document.querySelector('main')
 const stations=Array.from(root.querySelectorAll('[data-section]:not(:first-child)')).map(section=>({
  section,lamp:section.querySelector('.eyebrow span'),lit:false
 }))
 let active=false
 function setActive(on){
  if(active===on)return
  active=on
  root.classList.toggle('powered-story',on)
  for(const s of stations){
   s.lit=false
   s.section.classList.remove('energised')
  }
 }
 function trace(path,width,height,time,on,origin,pin){
  setActive(on)
  if(!active)return null
  const scroll=window.scrollY
  const limit=document.documentElement.scrollHeight-height
  let from=origin,tip=origin,previous=0
  for(const [i,s] of stations.entries()){
   const box=s.section.getBoundingClientRect()
   const lamp=s.lamp.getBoundingClientRect()
   const x=lamp.left+lamp.width/2,y=lamp.top+lamp.height/2
   const anchorY=Math.round(y-box.top)
   if(s.x!==x||s.anchorY!==anchorY){
    s.section.style.setProperty('--lamp-x',x+'px')
    s.section.style.setProperty('--lamp-y',anchorY+'px')
    s.x=x;s.anchorY=anchorY
   }
   s.y=y
   // Place the tip a little below mid-screen and let it rest on each
   // contact for a short stretch of scrolling before continuing.
   const arrival=Math.min(limit,Math.round(y+scroll-height*.64))
   const p=clamp((scroll-previous)/Math.max(1,arrival-previous))
   const to=[x,y]
   if(p>0){
    if(i===0){
     // Swing around the hero controls before sweeping across to About.
     const right=width*.972
     const turn=[right,Math.min(height,box.top)-Math.min(height*.036,30)]
     const lead=Math.min(.9,pin/arrival)
     const length=turn[1]-from[1]
     tip=extend(path,from,[right,from[1]+length*.12],[right,turn[1]-length*.4],turn,clamp(p/Math.max(.001,lead)))
     if(p>lead){
      const depth=y-turn[1]
      tip=extend(path,turn,[right,turn[1]+depth*.76],[x,y-depth*.73],to,(p-lead)/(1-lead))
     }
    }else{
     // The strand bows into the margin, keeping the text and controls clear.
     const margin=Math.min(width*.024,42)
     const span=y-from[1],bend=Math.min(span*.08,width<=700?18:39)
     const mid=[margin,from[1]+span*.51]
     tip=extend(path,from,[margin*.43,from[1]+bend],[margin*.68,from[1]+span*.28],mid,clamp(p*2))
     if(p>.5)tip=extend(path,mid,[margin*1.32,y-span*.28],[margin*.59,y-bend],to,p*2-1)
    }
   }
   const lit=p===1
   if(lit!==s.lit){
    s.lit=lit
    if(lit)s.hit=time
    s.section.classList.toggle('energised',lit)
   }
   previous=arrival+height*.07
   from=to
  }
  return tip
 }
 function paint(tip,time){
  if(!active)return
  pen.save()
  if(tip)spark(pen,...tip,3.6)
  for(const {x,y,lit,hit} of stations){
   if(y<-60||y>innerHeight+60)continue
   const metal=pen.createLinearGradient(x-6,y-13,x+6,y+13)
   metal.addColorStop(0,'#b98861');metal.addColorStop(.38,'#50321f');metal.addColorStop(.66,'#241b15');metal.addColorStop(1,'#8f6550')
   pen.fillStyle=metal;circle(pen,x,y,12)
   pen.fillStyle='#100f0e';circle(pen,x,y,10.5)
   const glass=pen.createRadialGradient(x-2,y-3,0,x,y,8)
   glass.addColorStop(0,lit?'#fffbe8':'#6f5141')
   glass.addColorStop(.5,lit?'#ffbb63':'#3b251b')
   glass.addColorStop(1,lit?'#ff5d17':'#170e0b')
   pen.fillStyle=glass;circle(pen,x,y,8)
   if(lit){
    const pulse=Math.exp(-(time-hit)*4.8)
    spark(pen,x,y,4+3*pulse)
    if(pulse>.02){
     pen.strokeStyle=`rgba(255,175,98,${pulse*.8})`;pen.lineWidth=1
     pen.beginPath();pen.arc(x,y,12+36*(1-pulse),0,Math.PI*2);pen.stroke()
    }
   }
  }
  pen.restore()
 }
 return {trace,paint,dispose:()=>setActive(false),get firstStop(){
  return stations[0].section.offsetTop+(stations[0].anchorY||innerHeight*.18)-innerHeight*.64
 }}
}
function circle(pen,x,y,r){
 pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill()
}
function spark(pen,x,y,r){
 const light=pen.createRadialGradient(x,y,0,x,y,r*9)
 light.addColorStop(0,'#fff7d3');light.addColorStop(.14,'#ff9c42bd')
 light.addColorStop(.33,'#ff691852');light.addColorStop(1,'#ff520000')
 pen.fillStyle=light;circle(pen,x,y,r*9)
 pen.fillStyle='#ffefd6';circle(pen,x,y,r*.68)
}
