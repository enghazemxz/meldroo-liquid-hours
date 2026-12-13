// Adapted from Meldroo's original TIDE reel. Only the fluid effect is drawn on canvas.
(() => {
const canvas = document.querySelector('#liquid');
const ctx = canvas.getContext('2d');
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x*x*(3-2*x); };
const lerp = (a,b,t) => a+(b-a)*t;
// TIDE: coupled damped spring free surfaces, deterministic fixed step.
// Not a Navier-Stokes solver: two moving fronts + ballistic spray.
const W=476,H=406,N=48,dt=1/120,D=1.76,PERIOD=7.2;
const smooth=(a,b,t)=>ease((t-a)/(b-a));const mix=lerp;
const front=Array.from({length:N},()=>({x:0,v:0})),back=Array.from({length:N},()=>({x:0,v:0}));
let time=0,age=4,dir=1,from=0,to=0,manual=false,exporting=false,mouse=null;
const reset=()=>{time=0;age=4;dir=1;from=to=0;for(const a of [front,back])for(const p of a)p.x=p.v=0;};
function trigger(n){if(n===to)return;from=to;to=n;dir=to?1:-1;age=0;for(const a of [front,back])for(const p of a)p.x=p.v=0;}
function relax(node, left, right, forcing){
 const laplacian = left + right - 2 * node.x;
 const force = forcing - 70 * node.x + 210 * laplacian;
 node.v += (force - 10.5 * node.v) * dt;
 node.x += node.v * dt;
}
function advance(){time+=dt;age+=dt;const p=age/D;const amp=Math.sin(Math.PI*clamp(p));
 for(const [j,a] of [front,back].entries()){let old=a.map(p=>p.x);for(let i=0;i<N;i++){let y=i/(N-1),l=old[Math.max(i-1,0)],r=old[Math.min(i+1,N-1)];let pulse= Math.exp(-((p-.32-j*.16-(y-.5)*.20)**2)/.025);let rebound=Math.exp(-((p-.69-j*.08+(y-.5)*.18)**2)/.018);let forcing=(j?1:-1)*amp*1300*Math.sin(y*9.5-p*7+j*1.4)+pulse*2600*Math.sin(y*5.7+1.5)+rebound*2200*Math.sin(y*12-p*5);if(mouse&&age<D){let yy=mouse.y/H;forcing+=1200*Math.exp(-((y-yy)**2)/.016)*amp;}let node=a[i];relax(node,l,r,forcing);}}
}
function edge(y,which){const p=clamp(age/D),a=which?back:front,i=clamp(y)*(N-1),k=Math.floor(i),v=mix(a[k].x,a[Math.min(N-1,k+1)].x,i-k);let base=which?mix(-38,234,smooth(.29,.93,p)):mix(W-234,W+38,smooth(.02,.62,p));let end=which?1:0;let rest=which?smooth(.65,1,p):1-smooth(0,.28,p);let restCurve=(which?1:-1)*rest*(19*Math.cos(y*Math.PI*2+.35)+9*Math.sin(y*5.8));let wave=Math.sin(Math.PI*p);let curl=(which?-1:1)*wave*(24*Math.sin(y*7.5-p*7+which*2)+12*Math.sin(y*15+p*5));let result=base+restCurve+v+curl;if(age> D){if(which)result=234+19*Math.cos(y*Math.PI*2+.35)+9*Math.sin(y*5.8)+v;else result=W+38;}return result;}
function pathSurface(){let pts=[];for(let i=0;i<=N;i++){let y=i/N;pts.push([edge(y,0),y*H]);}for(let i=N;i>=0;i--){let y=i/N;pts.push([Math.min(edge(y,1),edge(y,0)-6),y*H]);}ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++){let a=pts[i],b=pts[i+1];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.lineTo(...pts[pts.length-1]);ctx.closePath();}
function gradient(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#D1FA49');g.addColorStop(.30,'#CCFF00');g.addColorStop(.72,'#CCFF00');g.addColorStop(1,'#A8D700');return g;}
function droplet(x,y,rx,ry,angle,alpha=1){if(rx<.3||ry<.3)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(-rx*.32,-ry*.38,0,0,0,Math.max(rx,ry)*1.22);g.addColorStop(0,'#f0ffab');g.addColorStop(.22,'#dbff48');g.addColorStop(.65,'#b8eb00');g.addColorStop(1,'#86b400');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.restore();}
function spray(){let p=age/D;if(p<=0||p>=1)return;for(let i=0;i<14;i++){let t0=.12+(i%7)*.052,t=(p-t0)/.43;if(t<=0||t>=1)continue;let y=H*(.13+((i*37)%75)/100),lead=edge(y/H,0),jump=Math.sin(Math.PI*t),x=lead+(12+((i*17)%41))*jump,yy=y+Math.sin(i*7.3)*jump*43+18*t*t;let r=(3+(i%4)*2.1)*Math.pow(jump,.7);droplet(x,yy,r*(1+.85*jump),r*.8,Math.sin(i)*.8,Math.min(1,jump*3));}for(let i=0;i<7;i++){let t=(p-.48-i*.027)/.36;if(t<=0||t>=1)continue;let y=H*(.15+i*.115),j=Math.sin(t*Math.PI),x=edge(y/H,1)-j*(17+i*3);droplet(x,y+j*19*Math.sin(i),j*(4+i%3*2),j*3.5,.35,Math.min(1,j*3));}}
function surface(){ctx.save();if(dir<0){ctx.translate(W,0);ctx.scale(-1,1)}if(age> D&&to===0&&dir===1){ctx.translate(W,0);ctx.scale(-1,1);} // initial left state; canonical finished surface is right
 pathSurface();ctx.fillStyle=gradient();ctx.fill();ctx.save();ctx.clip();let p=clamp(age/D),wave=Math.sin(Math.PI*p); // internal translucent fluid bands follow the moving boundary
 for(let k=0;k<5;k++){ctx.beginPath();for(let i=0;i<=60;i++){let y=i/60,lo=Math.max(0,edge(y,1)),hi=Math.min(W,edge(y,0)),x=mix(lo,hi,(k+1)/6)+Math.sin(y*7+k+p*5)*(8+wave*9);if(!i)ctx.moveTo(x,y*H);else ctx.lineTo(x,y*H)}ctx.strokeStyle=k%2?'rgba(68,105,0,.07)':'rgba(255,255,230,.18)';ctx.lineWidth=1.4;ctx.stroke();}
 let bx=mix(112,W-112,smooth(0,1,p)),by=H*.84;droplet(bx,by,64,64,0,.70);droplet(bx-75,by+52,32,32,0,.60);droplet(bx+75,by+52,32,32,0,.60);ctx.restore();
 for(let which=0;which<2;which++){ctx.beginPath();for(let i=0;i<=90;i++){let y=i/90,x=edge(y,which)+(which?1.4:-1.4);if(!i)ctx.moveTo(x,y*H);else ctx.lineTo(x,y*H)}ctx.strokeStyle=which?'rgba(255,255,225,.85)':'rgba(245,255,185,.75)';ctx.lineWidth=2.0;ctx.stroke();}spray();ctx.restore();}

const root = document.querySelector('.auth-card');
const forms = [document.querySelector('#signin'),document.querySelector('#signup')];
const promos = [document.querySelector('#promo-left'),document.querySelector('#promo-right')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 650px)');
let active=0, busy=false, last=performance.now(), accumulator=0;
function resize(){const dpr=Math.min(3,window.devicePixelRatio||1); const r=canvas.getBoundingClientRect(); if(!r.width||!r.height)return; canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);paint();}
function paint(){ctx.clearRect(0,0,W,H);surface();let p=clamp(age/D);for(let i=0;i<2;i++){promos[i].style.opacity=age>=D?(i===to?1:0):i===from?1-smooth(.02,.30,p):i===to?smooth(.66,.95,p):0;}}
function activate(n,focus=false){active=n;root.dataset.mode=n?'signup':'signin';forms.forEach((f,i)=>{f.inert=i!==n;f.setAttribute('aria-hidden',String(i!==n));}); if(focus)forms[n].querySelector('input').focus({preventScroll:true});}
function change(n){if(busy||n===active)return;document.activeElement?.blur();trigger(n);activate(n);if(reduced.matches||compact.matches){age=D+.01;paint();activate(n,true);return;}busy=true;root.dataset.transition='true';forms.forEach(f=>f.inert=true);}
function tick(now){const elapsed=Math.min(.05,(now-last)/1000);last=now;if(busy){accumulator+=elapsed;while(accumulator>=dt){advance();accumulator-=dt;}paint();if(age>=D){busy=false;accumulator=0;delete root.dataset.transition;activate(active,true);}}requestAnimationFrame(tick);}
for(const b of document.querySelectorAll('[data-switch]'))b.addEventListener('click',()=>change(Number(b.dataset.switch)));
for(const form of forms)form.addEventListener('submit',e=>{e.preventDefault();form.querySelector('.status').textContent='Demo only — connect your authentication provider to continue.';});
for(const b of document.querySelectorAll('[data-password]'))b.addEventListener('click',()=>{const input=b.parentElement.querySelector('input');const show=input.type==='password';input.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-pressed',String(show));});
reset();activate(0);new ResizeObserver(resize).observe(root);resize();requestAnimationFrame(tick);
})();
