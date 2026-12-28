import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'

export function mount(host,live){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 host.appendChild(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,140)
 const controls=new OrbitControls(camera,renderer.domElement)
 renderer.domElement.style.touchAction='pan-y'
 // Let a normal wheel gesture continue down the story. Pinch and
 // Ctrl-wheel remain available to inspect the 3D model.
 renderer.domElement.addEventListener('wheel',event=>{
  if(!event.ctrlKey)event.stopImmediatePropagation()
 },{capture:true,passive:true})
 controls.enablePan=false
 controls.maxPolarAngle=Math.PI*.48
 controls.enableDamping=true
 controls.addEventListener('start',()=>{if(live.current.view==='Cinema')live.current.orbit()})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let distance,aspect,raf
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  aspect=camera.aspect=w/h
  distance=Math.max(12,24/aspect)
  controls.minDistance=3;controls.maxDistance=distance*2.4
  camera.position.set(.27,.73,1).normalize().multiplyScalar(distance)
  camera.updateProjectionMatrix();renderer.setSize(w,h)
 }
 const resizer=new ResizeObserver(resize);resizer.observe(host);resize()
 scene.add(new T.HemisphereLight(0xfff8ed,0x413535,1.6))
 for(const [color,intensity,x,y,z] of [[0xffe1b6,3,3,8,4],[0xff6226,4,-6,2,-4],[0x93cfff,2,4,4,-6]]){
  const light=new T.DirectionalLight(color,intensity)
  light.position.set(x,y,z);scene.add(light)
 }
 const materials=new Map()
 const mat=(color,metalness=.25,roughness=.45)=>{
  if(typeof color==='object')return color
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,metalness,roughness}))
  return materials.get(color)
 }
 const copper=mat(0xe36629,.62,.26),metal=mat(0xaaaaad,.63,.25),black=mat(0x16171a),pcb=mat(0xb87b19)
 function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
 function mesh(parent,geo,color,...pos){return add(parent,new T.Mesh(geo,mat(color)),...pos)}
 const cube=new T.BoxGeometry()
 function box(parent,w,h,d,color,...pos){const m=mesh(parent,cube,color,...pos);m.scale.set(w,h,d);return m}
 function wire(points,color,r=.022){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  mesh(scene,new T.TubeGeometry(curve,48,r,6),color)
 }
 const deck=box(scene,11.8,.2,2.95,0x313031,0,-.22,.67)
 deck.material.transparent=true
 const rings=[],ringGeo=new T.TorusGeometry(.67,.02,8,72)
 function coil(parent,x,y,z,material){
  const group=add(parent,new T.Group(),x,y,z)
  for(let i=0;i<5;i++){const loop=mesh(group,ringGeo,material);loop.rotation.x=Math.PI/2;loop.scale.setScalar(1-i*.064)}
  return group
 }
 for(let i=-2.5;i<=2.5;i++){
  const x=i*1.75,m=copper.clone()
  rings.push(coil(scene,x,-.077,.67,m))
  rings.at(-1).scale.setScalar(1.19)
  for(const dir of [-1,1])box(scene,1.17,.01,.018,0xb7b4b2,x,-.113,.67+dir*1.25)
  box(scene,.06,.02,.33,0xc8ae7c,x,-.079,-.08)
 }
 // PV module with grouped busbars and individual silicon cells.
 const panel=add(scene,new T.Group(),-2.29,.34,-1.98)
 panel.rotation.x=.32
 box(panel,4.38,.12,2.27,metal)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  box(panel,.496,.03,.492,0x132b48,i*.53-1.855,.07,j*.535-.803)
 }
 for(let i=0;i<16;i++)box(panel,.009,.008,2.07,0x718598,i*.265-1.985,.09,0)
 box(scene,1.75,.1,1.34,pcb,1.02,-.19,-1.92)
 box(scene,.87,.46,.54,black,1.02,.02,-3.12)
 box(scene,.65,.012,.33,metal,1.02,.26,-3.12)
 wire([[.58,.12,-3.12],[.26,.34,-2.98],[.4,-.05,-2.21]],0xb52c1e)
 wire([[.58,.12,-3.03],[.15,.22,-2.81],[.53,-.03,-2.28]],black)
 for(let i=0;i<3;i++)mesh(scene,new T.CylinderGeometry(.113,.113,.32,20),black,.63+i*.32,.02,-2.14)
 box(scene,.7,.19,.25,black,.99,-.04,-1.57)
 box(scene,1.29,1.06,.99,black,3.42,.29,-1.94)
 for(let i=0;i<15;i++)box(scene,.042,.86,1.07,copper,3.04+i*.056,.28,-1.94)
 for(let i=0;i<2;i++){
  const c=i?0xb52c1e:0x111111
  wire([[-.2,.12,-1.5-i*.55],[0,.08,-1.3-i*.53],[.46,-.11,-1.51-i*.44]],c)
  wire([[1.76,-.04,-1.5-i*.42],[2.23,.29,-1.59-i*.3],[2.9,.21,-1.8-i*.38]],c)
  wire([[3.94,.41,-1.9-i*.21],[4.63+i*.25,.34,-1.77],[5.02+i*.21,.18,-.64],[4.6+i*.13,-.08,0]],c)
 }
 const car=add(scene,new T.Group(),0,0,.67),wheels=[]
 const glass=new T.MeshStandardMaterial({color:0xc8e0e6,transparent:true,opacity:.48,side:T.DoubleSide})
 box(car,2.08,.09,1.37,glass,0,.47,0)
 for(const x of [-.7,.7])for(const z of [-.83,.83]){
  const wheel=add(car,new T.Group(),x,.26,z)
  wheels.push(wheel)
  mesh(wheel,new T.CylinderGeometry(.36,.36,.27,40),black).rotation.x=Math.PI/2
  mesh(wheel,new T.TorusGeometry(.245,.024,6,36),metal,0,0,Math.sign(z)*.142)
  for(let a=0;a<4;a++)box(wheel,.47,.029,.29,metal).rotation.z=a*Math.PI/4
  box(car,.05,.33,.05,metal,x,.34,z*.72)
 }
 const receiver=coil(car,0,.13,0,copper);receiver.scale.setScalar(.8)
 const board=add(car,new T.Group(),0,.57,0)
 box(board,1.54,.046,1.02,pcb)
 box(board,.65,.13,.21,black,-.2,.09,-.17)
 for(let j=0;j<12;j++)box(board,.022,.052,.32,metal,-.49+j*.052,.05,-.17)
 const led=mesh(board,new T.SphereGeometry(.066,12,10),0xff4722,.59,.1,-.26)
 const lcd=document.createElement('canvas');lcd.width=512;lcd.height=128
 const ctx=lcd.getContext('2d'),texture=new T.CanvasTexture(lcd)
 texture.colorSpace=T.SRGBColorSpace
 box(board,1.26,.1,.4,0x143829,0,.08,.24)
 const screen=mesh(board,new T.PlaneGeometry(1.12,.29),new T.MeshBasicMaterial({map:texture}),0,.134,.24)
 screen.rotation.x=-Math.PI/2
 const field=add(car,new T.Group())
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  const pts=Array.from({length:41},(_,k)=>{
   const d=k*Math.PI/20,r=.47+.23*Math.cos(d)
   return new T.Vector3(Math.cos(a)*r,.23+.3*Math.sin(d),Math.sin(a)*r)
  })
  add(field,new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffaa55,transparent:true})))
 }
 let lastVoltage=-1,explode=0,old=null
 const lastCamera=new T.Vector3()
 function draw(){
  raf=requestAnimationFrame(draw)
  const {state:s,view,gap}=live.current
  const cinema=view==='Cinema',xray=view==='X-ray'
  const target=Number(view==='Exploded')
  const moving=controls.update()
  if(s===old?.state&&view===old.view&&gap===old.gap&&!moving&&Math.abs(target-explode)<.001&&aspect===old.aspect&&lastCamera.distanceToSquared(camera.position)<1e-9)return
  old={state:s,view,gap,aspect}
  explode+=(target-explode)*(reduced?1:.085)
  if(cinema){
   camera.position.set(.36*Math.cos(s.time*.39),.78+.24*Math.sin(s.time*.39),1).normalize().multiplyScalar(distance)
   camera.lookAt(0,0,0)
  }
  car.position.x=(s.pos-.5)*10.5
  board.position.y=.57+explode*1.52
  receiver.position.y=.03+gap*.004+explode*.27
  deck.position.y=-.22-explode*.68
  deck.material.opacity=xray?.14:1
  glass.opacity=xray?.08:.52
  field.scale.y=.58+gap*.008+explode*.5
  field.rotation.y=s.time
  const strength=s.recorded?Math.max(0,1-Math.abs((s.pos*6)%1-.5)*2):s.voltage/22
  field.children.forEach(o=>o.material.opacity=strength)
  wheels.forEach(w=>w.rotation.z=-s.pos*30)
  rings.forEach((r,i)=>{
   const m=r.children[0].material
   m.emissive.setHex(0xff500c)
   m.emissiveIntensity=Math.max(0,1-Math.abs(car.position.x-r.position.x))*strength*3.74
  })
  led.material.emissive.setHex(s.peak?0xff4200:0x170000)
  if(s.lcd!==lastVoltage){
   ctx.fillStyle='#cff54f';ctx.fillRect(0,0,512,128)
   ctx.fillStyle='#142300';ctx.font='bold 49px monospace';ctx.fillText(s.lcd?`Voltage: ${s.lcd.toFixed(2)} V`:'Voltage=',20,80)
   texture.needsUpdate=true;lastVoltage=s.lcd
  }
  lastCamera.copy(camera.position)
  renderer.render(scene,camera)
 }
 draw()
 return()=>{cancelAnimationFrame(raf);resizer.disconnect();controls.dispose();texture.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.domElement.remove()}
}
