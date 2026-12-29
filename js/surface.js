/* A loss surface in WebGL and three optimisers running on it, all computed in the page. */
{
const box=document.getElementById('surface'),cv=box.querySelector('canvas');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:location.hash==='#shot'});
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bumps=[[.42,-.3,-.95,.3],[-.52,.42,-.6,.26],[-.08,.1,.55,.24],[.68,.52,.5,.27],[-.68,-.5,.55,.3],[.05,-.85,.3,.22],[-1.05,.15,.25,.25],[1.1,-.2,.3,.28],[.1,1.0,.35,.3]];
const loss=(x,y)=>{let v=.38*(x*x+y*y)+.05*Math.sin(6*x+1)*Math.cos(5*y)+1.02;for(const[a,b,h,s]of bumps)v+=h*Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));return v};
const grad=(x,y)=>{const e=1e-3;return[(loss(x+e,y)-loss(x-e,y))/(2*e),(loss(x,y+e)-loss(x,y-e))/(2*e)]};
const H=.52,Z=(x,y)=>loss(x,y)*H;
const rules={
 sgd:{c:[1,1,1],step(s,g){s.x-=.022*g[0];s.y-=.022*g[1]}},
 mom:{c:[1,.47,.32],step(s,g){s.a=.9*s.a-.0052*g[0];s.b=.9*s.b-.0052*g[1];s.x+=s.a;s.y+=s.b}},
 adam:{c:[1,.82,.4],step(s,g){s.t++;const u=.9,w=.999;s.a=u*s.a+(1-u)*g[0];s.b=u*s.b+(1-u)*g[1];s.p=w*s.p+(1-w)*g[0]**2;s.q=w*s.q+(1-w)*g[1]**2;
  const k=1-u**s.t,l=1-w**s.t;s.x-=.028*(s.a/k)/(Math.sqrt(s.p/l)+1e-8);s.y-=.028*(s.b/k)/(Math.sqrt(s.q/l)+1e-8)}}};
const starts=[[-.62,-.62],[.72,.62],[-.12,.16],[-.95,.55],[.1,.95]];
const MAX=170;let runs=[],turn=0,n=0,hold=0;
function begin(x,y){n=0;hold=0;runs=Object.entries(rules).map(([id,r])=>({id,r,x,y,a:0,b:0,p:0,q:0,t:0,path:[[x,y]]}))}
function advance(){if(n>=MAX){if(++hold>90){turn=(turn+1)%starts.length;begin(...starts[turn])}return}
 n++;for(const s of runs){s.r.step(s,grad(s.x,s.y));s.x=Math.max(-1.35,Math.min(1.35,s.x));s.y=Math.max(-1.35,Math.min(1.35,s.y));s.path.push([s.x,s.y])}report()}
const step=document.getElementById('step');
function report(){step.textContent=n;for(const s of runs)document.getElementById('l-'+s.id).textContent=loss(s.x,s.y).toFixed(3)}
begin(...starts[0]);
if(!gl)box.classList.add('nogl');else{
 const shader=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o};
 const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p};
 const land=prog(`#version 300 es
 in vec3 p;in vec3 m;uniform vec3 cam,R,U,F;uniform vec4 v;out vec3 q;out vec3 nn;
 void main(){q=p;nn=m;vec3 d=p-cam;float z=dot(d,F);gl_Position=vec4(dot(d,R)/v.x+v.z*z,dot(d,U)/v.y+v.w*z,((z-.1)/9.9*2.-1.)*z,z);}`,`#version 300 es
 precision highp float;in vec3 q;in vec3 nn;uniform vec3 cam;out vec4 o;
 void main(){float h=clamp((q.z-.13)/.82,0.,1.);
 vec3 c=mix(vec3(.035,.06,.24),vec3(.09,.2,.78),smoothstep(0.,.36,h));c=mix(c,vec3(.36,.55,1.),smoothstep(.36,.66,h));c=mix(c,vec3(.93,.96,1.),smoothstep(.66,1.,h));
 vec3 n=normalize(nn),l=normalize(vec3(-.55,.5,.72)),e=normalize(cam-q);
 float d=max(dot(n,l),0.);c*=.26+.95*d;c+=vec3(.55,.7,1.)*pow(max(dot(n,normalize(l+e)),0.),42.)*.22;
 float s=q.z/.0312,w=fwidth(s),a=abs(fract(s-.5)-.5)/w;c=mix(c,c*1.55+.05,(1.-clamp(a-.15,0.,1.))*.5*clamp(1.4-w*2.2,0.,1.));
 float r=length(q.xy);c=mix(c,vec3(.043,.051,.075),smoothstep(.98,1.5,r));o=vec4(c,1.);}`);
 const ink=prog(`#version 300 es
 in vec4 p;in vec3 c;in vec2 t;out vec3 k;out vec2 u;void main(){gl_Position=p;k=c;u=t;}`,`#version 300 es
 precision highp float;in vec3 k;in vec2 u;out vec4 o;void main(){float r=length(u);if(r>1.)discard;o=vec4(r>.68?vec3(.043,.051,.075):k,1.);}`);
 const N=innerWidth<700?170:260,S=1.5,V=new Float32Array((N+1)**2*6),I=new Uint32Array(N*N*6);let i=0;
 for(let a=0;a<=N;a++)for(let b=0;b<=N;b++){const x=(b/N*2-1)*S,y=(a/N*2-1)*S,g=grad(x,y);V.set([x,y,Z(x,y),-g[0]*H,-g[1]*H,1],i);i+=6}
 i=0;for(let a=0;a<N;a++)for(let b=0;b<N;b++){const k=a*(N+1)+b;I.set([k,k+1,k+N+1,k+1,k+N+2,k+N+1],i);i+=6}
 const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);
 for(const[k,o]of[['p',0],['m',12]]){const l=gl.getAttribLocation(land,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,o)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
 const vb=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(const[k,s,o]of[['p',4,0],['c',3,16],['t',2,28]]){const l=gl.getAttribLocation(ink,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,36,o)}
 const un=k=>gl.getUniformLocation(land,k),L={cam:un('cam'),R:un('R'),U:un('U'),F:un('F'),v:un('v')};
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.043,.051,.075,1);
 let yaw=-.75,pitch=.62,view,W,Hh,dpr;
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
 function look(){const wide=W/Hh>1.15,side=wide&&innerWidth>1240,D=wide?3.45:3.5,T=.4,aim=[0,0,.42],cam=[aim[0]+D*Math.cos(pitch)*Math.cos(yaw),aim[1]+D*Math.cos(pitch)*Math.sin(yaw),aim[2]+D*Math.sin(pitch)];
  const F=unit(aim.map((v,k)=>v-cam[k])),R=unit(cross(F,[0,0,1])),U=cross(R,F);view={cam,R,U,F,v:[wide?T*W/Hh:.46,wide?T:.46*Hh/W,side?.44:0,side?.03:0]}}
 function clip(x,y,up=.014){const p=[x,y,Z(x,y)+up],{cam,R,U,F,v}=view,d=p.map((a,k)=>a-cam[k]),z=dot(d,F);return[dot(d,R)/v[0]+v[2]*z,dot(d,U)/v[1]+v[3]*z,((z-.1)/9.9*2-1)*z-.004*z,z]}
 function trail(){const o=[],put=(p,dx,dy,c,u,w)=>o.push(p[0]+dx/W*2*p[3],p[1]+dy/Hh*2*p[3],p[2],p[3],...c,u,w);
  for(const s of runs){const c=s.r.c,q=s.path.map(p=>clip(...p)),w=1.6*dpr;
   for(let k=1;k<q.length;k++){const a=q[k-1],b=q[k];let x=(b[0]/b[3]-a[0]/a[3])*W,y=(b[1]/b[3]-a[1]/a[3])*Hh;const l=Math.hypot(x,y);if(l<.3)continue;x*=w/l;y*=w/l;
    for(const[p,f,g]of[[a,-1,-1],[b,1,-1],[b,1,1],[a,-1,-1],[b,1,1],[a,-1,1]])put(p,-y*g+x*f*.5,x*g+y*f*.5,c,0,0)}
   const e=q[q.length-1];e[2]-=.01*e[3];const r=7.5*dpr;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])put(e,x*r,y*r,c,x,y)}
  return new Float32Array(o)}
 function draw(){look();gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(land);
  for(const k of['cam','R','U','F'])gl.uniform3fv(L[k],view[k]);gl.uniform4fv(L.v,view.v);gl.bindVertexArray(va);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0);
  const t=trail();gl.useProgram(ink);gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,t,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,t.length/9)}
 function size(){dpr=Math.min(devicePixelRatio||1,2);W=cv.width=Math.max(1,cv.clientWidth*dpr|0);Hh=cv.height=Math.max(1,cv.clientHeight*dpr|0);draw()}
 let on=true,last=0,due=0,held=null;
 function frame(t){if(!on)return;const d=Math.min(t-last,60);last=t;if(!held)yaw+=d*.00005;due+=d;while(due>34){advance();due-=34}draw();requestAnimationFrame(frame)}
 const watch=new ResizeObserver(size);watch.observe(cv);
 if(still||location.hash==='#shot'){while(n<MAX)advance();size()}
 else new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on||v&&!last){on=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)on=false}).observe(cv);
 cv.addEventListener('pointerdown',e=>{held={x:e.clientX,y:e.clientY,yaw,pitch,far:0};if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!held)return;const x=e.clientX-held.x,y=e.clientY-held.y;held.far=Math.max(held.far,Math.hypot(x,y));yaw=held.yaw-x*.006;if(e.pointerType==='mouse')pitch=Math.max(.3,Math.min(1.25,held.pitch+y*.005));if(still)draw()});
 cv.addEventListener('pointercancel',()=>held=null);
 cv.addEventListener('pointerup',e=>{const h=held;held=null;if(!h||h.far>6)return;const b=cv.getBoundingClientRect(),{cam,R,U,F,v}=view,
  X=((e.clientX-b.left)/b.width*2-1-v[2])*v[0],Y=(1-(e.clientY-b.top)/b.height*2-v[3])*v[1],d=F.map((f,k)=>f+R[k]*X+U[k]*Y);
  for(let s=1;s<8;s+=.01){const p=cam.map((c,k)=>c+d[k]*s);if(p[2]<Z(p[0],p[1])){if(Math.hypot(p[0],p[1])<1.3){begin(p[0],p[1]);if(still){while(n<MAX)advance();draw()}}return}}});
}
}
