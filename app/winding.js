// A continuous helical tube around a toroidal former. The draw range
// controls how much of the conductor remains on the core.
const turns=168, steps=48, sides=8, tau=Math.PI*2
const vertex=`#version 300 es
in vec3 point;
in vec3 normal;
in float along;
uniform vec2 rotation;
out vec3 N;
out float phase;
out vec3 local;
vec3 rotate(vec3 v){
 float c=cos(rotation.x),s=sin(rotation.x),b=cos(rotation.y),d=sin(rotation.y);
 float h=b*v.y-d*v.z;
 return vec3(c*v.x+s*h,-s*v.x+c*h,d*v.y+b*v.z);
}
void main(){
 vec3 v=rotate(point);
 gl_Position=vec4(v.x,-v.y,-v.z,1.34);
 N=rotate(normal);
 phase=along;
 local=point;
}`
const fragment=`#version 300 es
precision highp float;
in vec3 N;
in float phase;
in vec3 local;
uniform float clock;
uniform float first;
out vec4 outColor;
float light(vec3 n,vec3 v,float w){
 vec3 d=n-v;return exp(-dot(d,d)/w);
}
void main(){
 vec3 n=normalize(N);
 float l=length(local.xy);
 float p=atan(local.z,l-1.);
 float k=dot(normalize(local.xy),vec2(-sin(phase),cos(phase)))*l/.017;
 float shade=clamp(1.-k*k*.77,.04,1.);
 float occlusion=.34+.66*smoothstep(.69,1.14,l);
 float glow=light(n,vec3(-.5,-.65,.57),.24)+.52*light(n,vec3(.76,.36,.54),.11);
 float hot=light(n,vec3(-.84,.32,.44),.035)+light(n,vec3(.34,.87,.34),.05)+light(n,vec3(.68,-.71,.17),.04);
 float enamel=light(n,vec3(-.53,-.68,.52),.012)+.6*light(n,vec3(.28,-.33,.90),.009)+.46*light(n,vec3(.83,.31,.46),.018);
 float sweep=pow(max(0.,cos(phase-clock*1.55)),17.);
 float intensity=(.27+.45*shade+glow*1.3+hot*1.35+.68*sweep)*occlusion*shade;
 intensity*=.68+.13*cos(phase*8.)+.18*sin(phase*4.+.6);
 intensity*=smoothstep(-.06,.2,n.z);
 vec3 copper=vec3(.041,.017,.009)+vec3(.99,.422,.186)*pow(vec3(max(intensity,0.)),vec3(1.,1.26,1.47));
 copper+=enamel*vec3(1.22,1.,.8)+vec3(1.,.36,.069)*exp(-abs(phase-first)*33.)*.87;
 outColor=vec4(copper,1.);
}`

function center(j){
 const t=1.72+tau*j/(steps*turns),p=tau*j/steps+.19*Math.sin(t*11)-.52
 const r=1+.289*Math.cos(p)
 return [r*Math.cos(t),r*Math.sin(t),.289*Math.sin(p),t,p]
}
function project(j,a,b){
 const [x,y,z]=center(j),v=Math.cos(b)*y-Math.sin(b)*z
 return [(x*Math.cos(a)+v*Math.sin(a))/2.68,(v*Math.cos(a)-x*Math.sin(a))/2.68]
}
export function makeWinding(canvas,flat=false){
 if(flat)return fallback(canvas)
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl)return fallback(canvas)
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program);gl.useProgram(program)
 const total=turns*steps, vertices=new Float32Array((total+1)*sides*7),indices=new Uint32Array(total*sides*6)
 for(let j=0;j<=total;j++){
  const [x,y,z,t,p]=center(j)
  for(let i=0;i<sides;i++){
   const a=tau*i/sides, u=Math.cos(a), v=Math.sin(a)
   const dx=u*Math.cos(t)*Math.cos(p)-v*Math.sin(t),dy=u*Math.sin(t)*Math.cos(p)+v*Math.cos(t),dz=u*Math.sin(p)
   const q=j*sides+i,next=j*sides+(i+1)%sides
   vertices.set([x+.0175*dx,y+.0175*dy,z+.0175*dz,dx,dy,dz,t],q*7)
   if(j<total)indices.set([q,next,q+sides,next,next+sides,q+sides],q*6)
  }
 }
 const vbo=gl.createBuffer(),ibo=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
 for(const [name,size,offset] of [['point',3,0],['normal',3,12],['along',1,24]]){
  const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.FLOAT,false,28,offset)
 }
 const [rotation,clock,first]=['rotation','clock','first'].map(n=>gl.getUniformLocation(program,n))
 gl.enable(gl.DEPTH_TEST)
 return {
  draw(a,b,time,amount){
   const j=Math.min(total,Math.floor(amount*turns)*steps)
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform2f(rotation,a,b);gl.uniform1f(clock,time);gl.uniform1f(first,center(j)[3])
   gl.drawElements(gl.TRIANGLES,(total-j)*sides*6,gl.UNSIGNED_INT,j*sides*24)
   return project(j,a,b)
  },
  dispose(){gl.deleteBuffer(vbo);gl.deleteBuffer(ibo);gl.deleteProgram(program)}
 }
}
function fallback(canvas){
 const ctx=canvas.getContext('2d')
 return {draw(a,b,time,amount){
  const n=canvas.width,begin=Math.floor(turns*amount)
  ctx.setTransform(n,0,0,n,n/2,n/2);ctx.clearRect(-.5,-.5,1,1)
  const order=Array.from({length:turns-begin},(_,i)=>i+begin).sort((i,j)=>center(i*steps)[1]-center(j*steps)[1])
  for(const i of order){
   ctx.beginPath()
   for(let j=0;j<=steps;j++)ctx.lineTo(...project(i*steps+j,a,b))
   ctx.strokeStyle='#311407';ctx.lineWidth=.014;ctx.stroke()
   ctx.strokeStyle=`hsl(22 85% ${41+17*Math.sin(i*.19+time)}%)`;ctx.lineWidth=.007;ctx.stroke()
  }
  return project(begin*steps,a,b)
 },dispose(){}}
}
