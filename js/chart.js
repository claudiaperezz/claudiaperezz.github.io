/* Daily ADA price with the indicators of the gold table. */
for(const box of document.querySelectorAll('.chart')){
const cv=box.querySelector('canvas'),out=box.querySelector('output'),x=cv.getContext('2d');
const rsi=box.dataset.rsi!==undefined,dark=box.dataset.dark!==undefined,[ink,grey,blue,warm,line,area,raw]=dark?['#fff','#a5afc2','#7f95ff','#ff8a66','#2a3145','#1b2232','#76829a']:['#10131a','#6a7280','#1f3fe0','#e2552f','#dfe3ea','#eef1f6','#8e97a6'];
let D,from=0,to=0,at=null;
const day=i=>new Date(Date.UTC(2022,0,1+i)),f=(v,n=3)=>v==null?'n/a':v.toFixed(n);
function say(i){const d=day(i).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 out.replaceChildren(...[[d,ink],['Close '+f(D.close[i]),grey],['EMA 50 '+f(D.ema[i]),blue],['SMA 200 '+f(D.sma[i]),warm],...(rsi?[['RSI '+f(D.rsi[i],1),ink]]:[])].map(([t,c])=>{const s=document.createElement('span');s.textContent=t;s.style.color=c;return s}))}
function draw(){if(!D)return;const r=Math.min(devicePixelRatio||1,2),W=cv.clientWidth,H=cv.clientHeight;cv.width=W*r;cv.height=H*r;x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
 const L=34,R=6,B=24,gap=26,lo=rsi?H-B-H*.22:H-B,n=to-from,X=i=>L+(i-from)/(n-1)*(W-L-R);
 const seg=D.close.slice(from,to).concat(D.sma.slice(from,to),D.ema.slice(from,to)),max=Math.max(...seg)*1.04,min=Math.min(...seg)*.9,pb=rsi?lo-gap:lo,Y=v=>10+(max-v)/(max-min)*(pb-10);
 x.font='12px Geist,system-ui,sans-serif';x.lineWidth=1;x.fillStyle=grey;
 const st=max-min>.6?.25:.1;for(let v=Math.ceil(min/st)*st;v<max;v+=st){x.strokeStyle=line;x.beginPath();x.moveTo(L,Y(v));x.lineTo(W-R,Y(v));x.stroke();x.fillText(v.toFixed(2),0,Y(v)+4)}
 x.textAlign='center';for(let i=from;i<to;i++){const d=day(i),m=d.getUTCMonth();if(d.getUTCDate()===1&&(n>500?m===0:m%3===0)){const s=n>500?String(d.getUTCFullYear()):d.toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'});x.fillText(s,Math.max(X(i),L+14),H-6)}}x.textAlign='start';
 const curve=(a,c,w,Yy)=>{x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.beginPath();let on=false;for(let i=from;i<to;i++){if(a[i]==null)continue;on?x.lineTo(X(i),Yy(a[i])):x.moveTo(X(i),Yy(a[i]));on=true}x.stroke()};
 x.beginPath();x.moveTo(X(from),pb);for(let i=from;i<to;i++)x.lineTo(X(i),Y(D.close[i]));x.lineTo(X(to-1),pb);x.fillStyle=area;x.fill();
 curve(D.close,raw,1.1,Y);curve(D.sma,warm,2,Y);curve(D.ema,blue,2,Y);
 if(rsi){const q=v=>lo+(100-v)/100*(H-B-lo);x.strokeStyle=line;for(const v of[30,70]){x.lineWidth=1;x.beginPath();x.moveTo(L,q(v));x.lineTo(W-R,q(v));x.stroke();x.fillStyle=grey;x.fillText(v,8,q(v)+4)}curve(D.rsi,ink,1,q)}
 if(at!=null){x.strokeStyle=ink;x.lineWidth=1;x.beginPath();x.moveTo(X(at),6);x.lineTo(X(at),H-B);x.stroke();for(const[a,c]of[[D.sma,warm],[D.ema,blue],[D.close,ink]]){x.fillStyle=c;x.beginPath();x.arc(X(at),Y(a[at]),3.5,0,7);x.fill()}}
 say(at??to-1)}
cv.addEventListener('pointermove',e=>{if(!D)return;const b=cv.getBoundingClientRect(),i=from+Math.round((e.clientX-b.left-34)/(b.width-40)*(to-from-1));at=Math.max(from,Math.min(to-1,i));draw()});
cv.addEventListener('pointerleave',()=>{at=null;draw()});
for(const b of box.querySelectorAll('button'))b.addEventListener('click',()=>{for(const o of box.querySelectorAll('button'))o.setAttribute('aria-pressed',o===b);const y=+b.dataset.y;at=null;
 if(!y){from=0;to=D.close.length}else{from=Math.round((Date.UTC(y,0,1)-Date.UTC(2022,0,1))/864e5);to=Math.round((Date.UTC(y+1,0,1)-Date.UTC(2022,0,1))/864e5)}draw()});
fetch(box.dataset.src).then(r=>r.json()).then(d=>{D=d;from=0;to=d.close.length;draw();document.fonts?.ready.then(draw);const watch=new ResizeObserver(draw);watch.observe(cv)}).catch(()=>{out.textContent='The data could not be loaded.'});
}
