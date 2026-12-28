export function initial(){
 return {time:0,pos:.08,peak:0,lastRise:0,lcd:0,voltage:0,trace:[]}
}
// A deliberately illustrative spatial envelope, not a measured transfer curve.
export function step(s,dt,speed,gap,sun){
 const time=s.time+dt,pos=(s.pos+dt*speed/12)%1
 const offset=Math.abs(pos*6-3)
 const envelope=Math.exp(-7*(offset-Math.min(2.5,Math.floor(offset)+.5))**2)
 const analog=Math.floor(1024/55*22*envelope*(sun/1000)/(1+(gap/30)**2))
 const voltage=analog*55/1024<.1?0:analog*55/1024
 let {peak,lastRise,lcd}=s
 // Original ATmega sketch samples a 100k/10k divider. The display holds
 // the last reading even when the indicator and peak detector reset.
 if(voltage>5&&voltage>peak){peak=lcd=voltage;lastRise=time}
 if(time-lastRise>1)peak=0
 const trace=[...s.trace.slice(-239),voltage]
 return {pos,time,peak,lastRise,lcd,voltage,trace}
}
