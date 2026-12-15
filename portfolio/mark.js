(()=>{'use strict';
const plate=document.querySelector('.plate'),cv=plate.querySelector('canvas'),hero=document.querySelector('.hero');
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
if(!gl)return;
const vertex='attribute vec2 corner;void main(){gl_Position=vec4(corner,0.,1.);}';
const fragment=`
precision highp float;
uniform vec2 size;
uniform vec2 tilt;
uniform float phase;
uniform float time;
uniform float mobile;

float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float blend(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float mem(vec3 p,vec3 center,float radius,float seed){
 vec3 q=p-center;
 q.x*=.92;q.y*=1.06;q.z*=1.10;
 float folds=sin(q.x*4.2+q.y*5.5+seed)*sin(q.y*4.6-q.z*4.+seed)*sin(q.z*5.6+q.x*3.);
 return length(q)-radius+.053*folds+.024*sin(q.y*9.+q.x*5.+time*.68+seed);
}
float form(vec3 p){
 p.xz=turn(tilt.x*.64+.32+time*.12)*p.xz;
 p.yz=turn(tilt.y*.52-.27)*p.yz;
 p.xy=turn(-.38+phase*.45)*p.xy;
 float s=smoothstep(.13,.83,phase);
 vec3 axis=vec3(.93,-.28,.23);
 vec3 c0=-s*.63*axis,c1=s*.89*axis;
 float f0=mem(p,c0,mix(.88,.63,s),.16);
 float f1=mem(p,c1,mix(.48,.56,s),1.37);
 return blend(f0,f1,mix(.46,.07,s));
}
vec3 grad(vec3 p){
 vec2 h=vec2(.004,0.);
 return normalize(vec3(form(p+h.xyy)-form(p-h.xyy),form(p+h.yxy)-form(p-h.yxy),form(p+h.yyx)-form(p-h.yyx)));
}
void main(){
 vec2 px=(2.*gl_FragCoord.xy-size)/size.y;
 px-=vec2(.015,.01+phase*.035);
 px*=mix(1.28,1.35,mobile);
 if(dot(px,px)>5.2){gl_FragColor=vec4(0.);return;}
 vec3 ro=vec3(0.,0.,4.45), rd=normalize(vec3(px,-2.95));
 float d=0.,ray=.0;
 for(int i=0;i<52;i++){vec3 pos=ro+rd*ray;d=form(pos);if(d<.002||ray>7.)break;ray+=d*.79;}
 if(ray>7.||d>.006){gl_FragColor=vec4(0.);return;}
 vec3 p=ro+rd*ray,n=grad(p),v=-rd;
 float f=max(dot(n,v),0.);
 float rim=pow(max(0.,1.-f),2.25);
 vec3 ref=reflect(rd,n);
 float soft=pow(max(dot(ref,normalize(vec3(-.74,.60,.48))),0.),6.);
 float key=pow(max(dot(ref,normalize(vec3(-.48,.66,.58))),0.),43.);
 float fill=pow(max(dot(ref,normalize(vec3(.68,-.32,.42))),0.),13.);
 float light=clamp(dot(n,normalize(vec3(-.34,.83,.21)))*.64+.27,0.,1.);
 vec3 bend=refract(rd,n,.74);
 vec3 q=p+bend*(.45+f*.42);
 q.xy=turn(q.z*1.10+time*.16)*q.xy;
 float vein=sin(q.y*10.+sin(q.x*5.2-q.z*2.9)*2.7+q.z*3.8+time*.36);
 float rayStripe=pow(max(0.,.5+.5*vein),7.);
 float tint=.50+.50*sin(q.x*3.3+q.y*2.4+time*.24+phase*1.6+tilt.x*.82);
 vec3 ruby=vec3(.78,.21,.28),violet=vec3(.31,.20,.58),apricot=vec3(1.,.50,.37);
 vec3 hue=mix(violet,ruby,tint);
 hue=mix(hue,apricot,smoothstep(.27,.96,light)*.48);
 float core=exp(-6.0*dot(q.xy*vec2(1.,.76),q.xy*vec2(1.,.76)));
 float lacquer=pow(max(dot(n,normalize(vec3(-.1,.3,.91))),0.),2.);
 vec3 inner=vec3(.135,.073,.125)+hue*(.21+light*.27+core*.16+rayStripe*.12);
 inner*=.76+lacquer*.24;
 vec3 col=inner+vec3(1.,.72,.63)*soft*.28+vec3(1.,.92,.82)*key*.83+vec3(.58,.52,1.)*fill*.24;
 col+=rim*mix(vec3(.46,.23,.50),vec3(.87,.38,.30),tint)+pow(rim,3.)*vec3(.24,.18,.40);
 col+=(hash(gl_FragCoord.xy)-.5)*.047;
 gl_FragColor=vec4(clamp(col,0.,1.),clamp((.87+rim*.11)*smoothstep(0.,.24,f),0.,1.));
}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('Living mark:',gl.getShaderInfoLog(s));return null}return s;}
const vertexShader=shader(gl.VERTEX_SHADER,vertex),fragmentShader=shader(gl.FRAGMENT_SHADER,fragment);
if(!vertexShader||!fragmentShader)return;
const pr=gl.createProgram();gl.attachShader(pr,vertexShader);gl.attachShader(pr,fragmentShader);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const a=gl.getAttribLocation(pr,'corner');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const u=Object.fromEntries(['size','tilt','phase','time','mobile'].map(k=>[k,gl.getUniformLocation(pr,k)]));
const control=document.querySelector('.specimen-control');
let manualPhase=null;
const rm=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width: 750px)');let visible=true, frameId=0,last=0,start=performance.now(),until=start+4800, phase=0,scrollPhase=0,yaw=0,pitch=0,currentX=0,currentY=0,pointer=null,available=true;
const unit=x=>Math.min(1,Math.max(0,x));
function resize(){if(!available)return;const r=plate.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,1.15,910/r.width,720/r.height);cv.width=Math.max(1,Math.floor(r.width*q));cv.height=Math.max(1,Math.floor(r.height*q));gl.viewport(0,0,cv.width,cv.height);draw(performance.now());}
function draw(t){if(!available)return;const time=rm.matches?0:Math.min(9,(t-start)/2200);
 phase=rm.matches?scrollPhase:phase+(scrollPhase-phase)*.20;
 currentX+= (yaw-currentX)*.15;currentY+=(pitch-currentY)*.15;
 gl.uniform2f(u.size,cv.width,cv.height);gl.uniform2f(u.tilt,currentX,currentY);
 gl.uniform1f(u.phase,phase);gl.uniform1f(u.time,time);gl.uniform1f(u.mobile,narrow.matches?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
 cv.dataset.phase=phase.toFixed(3);cv.dataset.yaw=currentX.toFixed(3);plate.classList.add('webgl');
}
function loop(t){frameId=0;if(t-last>=33||rm.matches){draw(t);last=t;}if(!rm.matches&&visible&&!document.hidden&&(t<until||Math.abs(scrollPhase-phase)>.003||Math.abs(yaw-currentX)>.01||pointer))frameId=requestAnimationFrame(loop);}
function wake(ms=480){if(!available||!visible)return;until=Math.max(until,performance.now()+ms);if(!frameId)frameId=requestAnimationFrame(loop);}
function scroll(){
 const limit=Math.max(1,Math.min(hero.clientHeight*.58,document.documentElement.scrollHeight-innerHeight));
 scrollPhase=manualPhase===null?unit(scrollY/limit):manualPhase;
 if(rm.matches)draw(performance.now());else wake();
}
if(control){
 control.hidden=false;
 control.addEventListener('click',()=>{
   const divided=manualPhase!==1;
   manualPhase=divided?1:0;
   control.textContent=divided?'Reform specimen':'Divide specimen';
   scroll();
 });
}
new ResizeObserver(resize).observe(plate);new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake(300);}).observe(hero);
addEventListener('scroll',scroll,{passive:true});rm.addEventListener('change',()=>{resize();wake(200)});document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
plate.addEventListener('pointerdown',e=>{if(rm.matches||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,i:yaw,j:pitch,drag:e.pointerType==='mouse'};if(pointer.drag)plate.setPointerCapture(e.pointerId);});
plate.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id||rm.matches)return;let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(!pointer.drag){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.3)return;pointer.drag=true;plate.setPointerCapture(e.pointerId);}yaw=Math.min(4,Math.max(-4,pointer.i+dx*.014));pitch=Math.min(1.1,Math.max(-1.1,pointer.j+dy*.009));wake();});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])plate.addEventListener(ev,()=>{pointer=null});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();available=false;if(control)control.hidden=true;plate.classList.remove('webgl');if(frameId){cancelAnimationFrame(frameId);frameId=0;}});
scroll();resize();wake(2600);
})();