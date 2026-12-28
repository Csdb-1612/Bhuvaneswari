import {useEffect,useRef,useState} from 'react'

export default function Rig(props){
 const root=useRef(),live=useRef(props),[fallback,setFallback]=useState(false)
 live.current=props
 useEffect(()=>{
  let cancelled=false,dispose
  const host=root.current
  import('./scene').then(({mount})=>{if(!cancelled)dispose=mount(host,live)}).catch(()=>{if(!cancelled)setFallback(true)})
  return()=>{cancelled=true;dispose?.()}
 },[])
 const {state:s,view}=props
 return <div ref={root} className="rig" role="img" aria-label="Reconstruction of the solar-powered charging track. Drag to rotate and pinch to zoom.">
 {fallback?<svg viewBox="0 0 800 400">
 <g stroke="#ff9750" fill="none">{Array.from({length:7},(_,i)=><ellipse key={i} cx={100+i*100} cy="274" rx="47" ry="23" strokeWidth="5"/>)}</g>
 <g transform={`translate(${50+s.pos*700} ${view==='Exploded'?110:210})`}><rect x="-75" width="150" height="38" fill="#aaa" opacity={view==='X-ray'?.35:1}/><circle cx="-48" cy="38" r="26" fill="#333"/><circle cx="48" cy="38" r="26" fill="#333"/><text x="-40" y="-12" fill="#d7ec87">{s.lcd.toFixed(2)} V</text></g>
 <text x="30" y="345" fill="#aaa">2D fallback · WebGL unavailable</text></svg>:<span className="mono">Drag to rotate · Pinch to zoom</span>}</div>
}
