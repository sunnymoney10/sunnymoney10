(()=>{'use strict';
const demo=document.querySelector('.demo');
if(demo){
 const buttons=[...demo.querySelectorAll('button[data-demo-night]')], output=demo.querySelector('.demo-output');
 const stages=[...document.querySelectorAll('.chain li')];let chainTimer=0;
 demo.hidden=false;
 for(const btn of buttons)btn.addEventListener('click',()=>{
  for(const other of buttons) other.setAttribute('aria-pressed',String(other===btn));
  clearTimeout(chainTimer);
  stages[1]?.classList.add('is-on');stages[2]?.classList.remove('is-on');
  const complete=()=>{stages[2]?.classList.add('is-on');output.textContent='Sample invite: Late skate, '+btn.dataset.demoNight+'. You in?';};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)complete();
  else {output.textContent='Two friends are interested.';chainTimer=setTimeout(complete,220);}

 });
}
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
uniform float magnify;
uniform vec4 finger;
uniform float signal;

float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float blend(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float mem(vec3 p,vec3 center,float radius,float seed){
 vec3 q=p-center;
 q.x*=.92;q.y*=1.06;q.z*=1.10;
 float folds=sin(q.x*4.2+q.y*5.5+seed)*sin(q.y*4.6-q.z*4.+seed)*sin(q.z*5.6+q.x*3.);
 float ridges=sin(q.y*19.+q.x*3.5+2.1*sin(q.z*4.4+q.x*3.5));
 return length(q)-radius+.048*folds+.031*ridges+.012*sin(q.z*24.+q.x*6.+seed);
}
float spores(vec3 p){
 vec3 a=p-vec3(-1.12,.59,.12), b=p-vec3(.99,.54,-.11), c=p-vec3(.82,-.72,.17);
 float lantern=abs(length(a*vec3(.86,1.5,1.04))-.29)-.057;
 lantern=max(lantern,-a.y-.16);
 float beads=min(length(b)-.154,min(length(b-vec3(.23,.08,-.08))-.085,length(b+vec3(.02,.21,.055))-.073));
 float bud=length(c*vec3(1.05,1.45,.9))-(.19+.029*sin(atan(c.y,c.x)*5.));
 return min(lantern,min(beads,bud));
}
float form(vec3 p){
 float secondary=spores(p);
 p.xz=turn(tilt.x*.64+.32+time*.12)*p.xz;
 p.yz=turn(tilt.y*.52-.27)*p.yz;
 p.xy=turn(-.38+phase*.45)*p.xy;
 float s=smoothstep(.13,.83,phase);
 vec3 axis=vec3(.93,-.28,.23);
 vec3 c0=-s*.71*axis,c1=s*.95*axis;
 float f0=mem(p,c0,mix(.88,.63,s),.16);
 float f1=mem(p,c1,mix(.48,.56,s),1.37);
 return min(secondary,blend(f0,f1,mix(.46,.07,s)));
}
vec3 grad(vec3 p){
 vec2 h=vec2(.004,0.);
 return normalize(vec3(form(p+h.xyy)-form(p-h.xyy),form(p+h.yxy)-form(p-h.yxy),form(p+h.yyx)-form(p-h.yyx)));
}
float filament(vec2 q,vec2 origin,vec2 tip,float bend,float reach,float key){
 vec2 axis=tip-origin; float t=clamp(dot(q-origin,axis)/dot(axis,axis),0.,1.);
 vec2 crossAxis=normalize(vec2(-axis.y,axis.x));
 float arch=sin(3.14159*t);
 vec2 locus=mix(origin,tip,t)+crossAxis*(arch*bend+sin(17.*t+key)*arch*.019);
 float d=length(q-locus);
 float grown=1.-smoothstep(reach-.055,reach,t);
 float thread=exp(-d*d/.000075)*grown;
 float wave=exp(-d*d/.00038)*exp(-pow((t-reach+.10)*9.,2.))*grown;
 return (thread*.65+wave*.38)*smoothstep(.0,.15,reach);
}
vec4 growthField(vec2 q){
 float close=smoothstep(1.05,1.46,magnify);
 float reach=smoothstep(.10,.98,phase);
 float activeStep=smoothstep(.015,.10,signal)*(1.-smoothstep(.79,1.,signal));
 float fast=min(1.,signal*1.52);
 float mid=clamp((signal-.09)*1.24,0.,1.);
 float slow=clamp((signal-.22)*1.08,0.,1.);
 vec2 hub=vec2(.08,.19);
 float a=filament(q,hub,vec2(-1.22,.68),.29,max(reach*.88,slow),.3);
 float b=filament(q,hub,vec2(1.17,.66),-.26,max(reach*.91,fast),1.3);
 float c=filament(q,hub,vec2(.89,-.86),.24,max(reach*.88,mid),2.1);
 float d=filament(q,vec2(-.77,.43),vec2(-1.35,-.20),.24,reach*.84,.8);
 float e=filament(q,vec2(.74,.43),vec2(1.47,.69),.15,reach*.80,1.7);
 // A finer cross-connection becomes legible when the observer moves closer.
 float bridge=close*filament(q,vec2(-.98,.55),vec2(.94,.52),.59,max(.1,close),3.);
 float joined=close*filament(q,vec2(.94,.52),vec2(.76,-.65),.53,max(.1,close),4.);
 float discharge=exp(-pow((phase-.54)*8.,2.));
 vec2 seam=q-hub;
 float core=exp(-dot(seam*vec2(1.3,1.6),seam*vec2(1.3,1.6))*44.)*(discharge*.19+activeStep*.12);
 vec3 photons=(a*vec3(.38,.28,.066)+b*vec3(.11,.37,.43)+c*vec3(.21,.38,.15))*(.56+.40*activeStep)+
  vec3(.14,.29,.20)*(d+e)+vec3(.24,.39,.22)*(bridge+joined)+vec3(.65,.79,.37)*core;
 float strength=clamp(max(photons.r,max(photons.g,photons.b)),0.,.76);
 return vec4(photons/max(.0001,strength),strength);
}
void main(){
 vec2 px=(2.*gl_FragCoord.xy-size)/size.y;
 px-=vec2(.015,.01+phase*.035);
 vec2 probe=((finger.xy*2.-1.)*size)/size.y-vec2(.015,.01+phase*.035);
 float z=magnify>0.?magnify:1.;
 float distanceToProbe=length(px-probe);
 float ring=exp(-pow((distanceToProbe-finger.z*.63)*13.,2.))*(1.-smoothstep(.15,1.,finger.z));
 float press=exp(-distanceToProbe*distanceToProbe*7.)*finger.w;
 px+=normalize(px-probe+vec2(.0001))*(.032*ring+.105*press);
 px*=mix(1.28,1.35,mobile)/z;
 if(dot(px,px)>5.2){gl_FragColor=vec4(0.);return;}
 vec3 ro=vec3(0.,0.,4.45), rd=normalize(vec3(px,-2.95));
 float d=0.,ray=.0;
 for(int i=0;i<52;i++){vec3 pos=ro+rd*ray;d=form(pos);if(d<.002||ray>7.)break;ray+=d*.79;}
 if(ray>7.||d>.006){gl_FragColor=growthField(px);return;}
 vec3 p=ro+rd*ray,n=grad(p),v=-rd;
 float satellite=1.-smoothstep(.004,.017,abs(spores(p)));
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
 vec3 ruby=vec3(.28,.79,.55),violet=vec3(.11,.48,.66),apricot=vec3(.84,.95,.48);
 vec3 hue=mix(violet,ruby,tint);
 hue=mix(hue,apricot,smoothstep(.27,.96,light)*.48);
 float core=exp(-6.0*dot(q.xy*vec2(1.,.76),q.xy*vec2(1.,.76)));
 float lacquer=pow(max(dot(n,normalize(vec3(-.1,.3,.91))),0.),2.);
 vec3 inner=vec3(.021,.08,.09)+hue*(.21+light*.27+core*.16+rayStripe*.12);
 inner*=.76+lacquer*.24;
 vec3 col=inner+vec3(.63,.96,.89)*soft*.28+vec3(.94,1.,.83)*key*.83+vec3(.36,.87,.94)*fill*.24;
 col+=rim*mix(vec3(.23,.57,.72),vec3(.61,.91,.55),tint)+pow(rim,3.)*vec3(.13,.27,.26);
 vec3 sideLight=mix(vec3(.89,.63,.34),vec3(.47,.89,.91),smoothstep(-.72,.69,p.x));
 col=mix(col,sideLight*(.24+.32*light)+col*.38+vec3(.93,1.,.91)*(.41*rim+.72*key),satellite*.91);
 float dualRim=pow(max(0.,1.-f),7.);
 col+=dualRim*vec3(.22,.51,.44)+pow(max(0.,1.-f),12.)*vec3(.24,.13,.07);
 float tension=exp(-pow((phase-.53)*8.,2.))*exp(-pow((p.x-.07)*8.,2.));
 col+=tension*vec3(.12,.22,.10);
 // The membrane and the channels inside it share light, but only magnification
 // reveals the inner transport layer. No additional canvas or background loop.
 float expose=smoothstep(1.09,1.47,magnify);
 if(expose>.005){
  vec3 interior=p+bend*(.36+.31*f);
  interior.xy=turn(-.48+interior.z*.74)*interior.xy;
  float flow=clamp((signal-.04)/.89,0.,1.);
  float centerline=.11*sin(interior.x*7.+interior.z*2.9)+.042*sin(interior.x*19.);
  float thickness=.035+.023*(.5+.5*sin(interior.x*4.+interior.z));
  float channel=exp(-pow((interior.y-centerline)/thickness,2.))*exp(-interior.x*interior.x*1.06);
  float threadA=exp(-pow((interior.y-centerline-.18*sin(interior.x*5.+1.9))/.019,2.));
  float threadB=exp(-pow((interior.y-centerline+.16*sin(interior.x*6.+.4))/.018,2.));
  float field=exp(-(interior.x*interior.x*.64+interior.y*interior.y*1.8));
  float dots=pow(max(0.,sin(interior.x*20.+interior.z*5.)),9.);
  float passing=exp(-pow((interior.x+1.30-2.60*flow)*5.,2.))*smoothstep(.03,.16,signal)*(1.-smoothstep(.84,1.,signal));
  vec3 dye=mix(vec3(.32,.71,.58),vec3(.84,.94,.57),satellite);
  float windowMask=expose*field*smoothstep(.28,.80,f);
  col*=1.-windowMask*.33;
  col+=dye*windowMask*(channel*(.26+.47*passing+.19*dots)+(.16*threadA+.18*threadB));
 }
 col+=(hash(gl_FragCoord.xy)-.5)*.033;
 gl_FragColor=vec4(clamp(col,0.,1.),clamp((.87+rim*.11)*smoothstep(0.,.24,f),0.,1.));
}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('Living mark:',gl.getShaderInfoLog(s));return null}return s;}
const vertexShader=shader(gl.VERTEX_SHADER,vertex),fragmentShader=shader(gl.FRAGMENT_SHADER,fragment);
if(!vertexShader||!fragmentShader)return;
const pr=gl.createProgram();gl.attachShader(pr,vertexShader);gl.attachShader(pr,fragmentShader);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const a=gl.getAttribLocation(pr,'corner');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const u=Object.fromEntries(['size','tilt','phase','time','mobile','magnify','finger','signal'].map(k=>[k,gl.getUniformLocation(pr,k)]));
const control=document.querySelector('.specimen-control');
let manualPhase=null;
const rm=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width: 750px)');let visible=true, frameId=0,last=0,start=performance.now(),until=start+4800, phase=0,scrollPhase=0,yaw=0,pitch=0,currentX=0,currentY=0,pointer=null,available=true;
let zoom=1,currentZoom=1, pinch=null, probe=[.5,.5], rippleAt=0, pressAt=0, signalAt=0;
const active=new Map();
const clampZoom=n=>Math.max(.82,Math.min(1.52,n));
const unit=x=>Math.min(1,Math.max(0,x));
function resize(){if(!available)return;const r=plate.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,1.15,910/r.width,720/r.height);cv.width=Math.max(1,Math.floor(r.width*q));cv.height=Math.max(1,Math.floor(r.height*q));gl.viewport(0,0,cv.width,cv.height);draw(performance.now());}
function draw(t){if(!available)return;const time=rm.matches?0:Math.min(9,(t-start)/2200);
 phase=rm.matches?scrollPhase:phase+(scrollPhase-phase)*.20;
 currentX=rm.matches?yaw:currentX+(yaw-currentX)*.15;
 currentY=rm.matches?pitch:currentY+(pitch-currentY)*.15;
 const charge=rm.matches||!pressAt?0:unit((t-pressAt-100)/550);
 const age=rm.matches||!rippleAt?1:unit((t-rippleAt)/680);
 const target=clampZoom(zoom+charge*.16);
 currentZoom=rm.matches?target:currentZoom+(target-currentZoom)*.20;
 const energy=rm.matches||!signalAt?0:unit((t-signalAt)/1390);
 gl.uniform1f(u.signal,energy);
 const detail=document.getElementById('culture-detail');
 if(detail){const line=currentZoom>1.115?'Inside the membrane, the same signal runs through different channels.':'Different forms, one signal.';if(detail.textContent!==line)detail.textContent=line;}
 cv.dataset.signal=energy.toFixed(3);
 gl.uniform1f(u.magnify,currentZoom);gl.uniform4f(u.finger,probe[0],probe[1],age,charge);
 cv.dataset.zoom=currentZoom.toFixed(3);cv.dataset.ripple=age.toFixed(3);cv.dataset.pressure=charge.toFixed(3);
 gl.uniform2f(u.size,cv.width,cv.height);gl.uniform2f(u.tilt,currentX,currentY);
 gl.uniform1f(u.phase,phase);gl.uniform1f(u.time,time);gl.uniform1f(u.mobile,narrow.matches?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
 cv.dataset.phase=phase.toFixed(3);cv.dataset.yaw=currentX.toFixed(3);plate.classList.add('webgl');
}
function loop(t){frameId=0;if(t-last>=33||rm.matches){draw(t);last=t;}if(!rm.matches&&visible&&!document.hidden&&(t<until||Math.abs(scrollPhase-phase)>.003||Math.abs(yaw-currentX)>.01||Math.abs(zoom-currentZoom)>.009||pointer))frameId=requestAnimationFrame(loop);}
function wake(ms=480){if(!available||!visible)return;until=Math.max(until,performance.now()+ms);if(!frameId)frameId=requestAnimationFrame(loop);}
function scroll(){
 const limit=Math.max(1,Math.min(hero.clientHeight*.58,document.documentElement.scrollHeight-innerHeight));
 scrollPhase=manualPhase===null?unit(scrollY/limit):manualPhase;
 if(rm.matches)draw(performance.now());else wake();
}
function divide(){
 const divided=manualPhase!==1;manualPhase=divided?1:0;
 if(divided&&!rm.matches){signalAt=performance.now();wake(1410);}
 if(control)control.textContent=divided?'Reform specimen':'Divide specimen';
 scroll();
}
if(control){control.hidden=false;control.addEventListener('click',divide);}
plate.tabIndex=0;
plate.setAttribute('aria-describedby','culture-hint culture-keys');
const hint=document.getElementById('culture-hint');if(hint)hint.hidden=false;
plate.addEventListener('keydown',e=>{
 if(![' ','Enter','+','=','-','_','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 if(e.key===' '||e.key==='Enter'){divide();return;}
 if(e.key==='+'||e.key==='=')zoom=clampZoom(zoom+.16);
 else if(e.key==='-'||e.key==='_')zoom=clampZoom(zoom-.16);
 else if(e.key==='ArrowLeft')yaw-=.33;
 else if(e.key==='ArrowRight')yaw+=.33;
 else if(e.key==='ArrowUp')pitch=Math.min(1.1,pitch+.2);
 else if(e.key==='ArrowDown')pitch=Math.max(-1.1,pitch-.2);
 else {zoom=1;yaw=0;pitch=0;manualPhase=0;if(control)control.textContent='Divide specimen';scroll();}
 if(rm.matches)draw(performance.now());else wake(620);
});
new ResizeObserver(resize).observe(plate);new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake(300);}).observe(hero);
addEventListener('scroll',scroll,{passive:true});rm.addEventListener('change',()=>{resize();wake(200)});document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
const point=e=>[e.clientX,e.clientY];
function target(e){
 const r=plate.getBoundingClientRect();
 probe=[unit((e.clientX-r.left)/r.width),1-unit((e.clientY-r.top)/r.height)];
}
function span(){const [a,b]=[...active.values()];return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0;}
plate.addEventListener('pointerdown',e=>{
 if(e.button!==0||active.size>=2)return;
 active.set(e.pointerId,point(e));
 if(active.size===2){
  pinch={span:Math.max(18,span()),zoom};pointer=null;pressAt=0;
  for(const id of active.keys())try{plate.setPointerCapture(id);}catch{}
  wake(500);return;
 }
 target(e);const started=performance.now();
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,i:yaw,j:pitch,started,drag:false};
 pressAt=started;
 if(e.pointerType==='mouse')try{plate.setPointerCapture(e.pointerId);}catch{}
 if(!rm.matches)wake(700);
});
plate.addEventListener('pointermove',e=>{
 if(!active.has(e.pointerId))return;
 active.set(e.pointerId,point(e));
 if(pinch){if(active.size===2){zoom=clampZoom(pinch.zoom*span()/pinch.span);if(rm.matches)draw(performance.now());else wake(400);}return;}
 if(!pointer||e.pointerId!==pointer.id)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
 if(!pointer.drag){
  if(Math.hypot(dx,dy)<8)return;
  if(e.pointerType==='touch'&&Math.abs(dx)<Math.abs(dy)*1.2){pressAt=0;return;}
  pointer.drag=true;pressAt=0;
  try{plate.setPointerCapture(e.pointerId);}catch{}
 }
 yaw=pointer.i+dx*.014;pitch=Math.min(1.1,Math.max(-1.1,pointer.j+dy*.009));
 if(rm.matches)draw(performance.now());else wake();
});
function release(e){
 if(!active.has(e.pointerId))return;
 active.delete(e.pointerId);
 if(pinch){if(active.size===0)pinch=null;return;}
 const prior=pointer;pointer=null;const charged=pressAt&&performance.now()-pressAt>=520;pressAt=0;
 if(!prior||prior.id!==e.pointerId||e.type!=='pointerup')return;
 if(!prior.drag&&charged){divide();return;}
 if(!prior.drag&&!rm.matches){target(e);rippleAt=performance.now();signalAt=rippleAt;wake(1410);}
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])plate.addEventListener(ev,release);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();available=false;if(control)control.hidden=true;if(hint)hint.hidden=true;plate.removeAttribute('tabindex');plate.classList.remove('webgl');if(frameId){cancelAnimationFrame(frameId);frameId=0;}});
scroll();resize();wake(2600);
})();