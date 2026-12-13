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
function label(s,x,y){text(s,x,y,10,'#545a51',600)}
function fieldUI(x,y,l,v){label(l,x,y-9);rect(x,y,186,35,8,'#f7f8f5','#e1e4de');text(v,x+11,y+22,11,'#71766d');}
function form(x,reg){heading(reg?'Create account':'Welcome back.',x,86,23,800);text(reg?'Let’s get you started.':'Sign in to your workspace.',x,109,11,'#73796e');fieldUI(x,143,'EMAIL ADDRESS','hello@example.com');fieldUI(x,204,'PASSWORD','••••••••••');if(reg)text('8 characters minimum',x,255,9,'#73796e');rect(x,277,186,40,9,'#171b15');text(reg?'Create account':'Sign in',x+93,301,12,'#fff',700,'center');text('→',x+167,301,14,'#fff',500,'center');text(reg?'Already a member?':'New to Meldroo?',x+93,343,10,'#797e75',400,'center');text(reg?'Sign in':'Create an account',x+93,360,11,'#20251b',700,'center');}
function promo(x,reg,alpha){ctx.save();ctx.globalAlpha=alpha;logo(x,30,110);heading(reg?'Hello,':'Good to',x,150,34);heading(reg?'friend.':'see you.',x,184,34);text(reg?'Your ideas start here.':'Great work starts here.',x,210,11,'#3c5416',600);line(x,259,x+165,259,'rgba(33,55,4,.28)');ctx.restore();}
function card(){ctx.save();ctx.translate(C.x,C.y);ctx.scale(SCALE,SCALE);ctx.beginPath();ctx.roundRect(0,0,W,H,20);ctx.clip();ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);form(24,true);form(266,false);surface();let p=age/D;let leave=1-smooth(.02,.30,p),arrive=smooth(.66,.95,p);if(age>D){promo(to?265:24,to,1)}else{promo(from?265:24,from,leave);promo(to?265:24,to,arrive)}ctx.restore();rect(C.x,C.y,W*SCALE,H*SCALE,18,null,'#D8DDD2');}
const code=[['// Damped spring surface · 120Hz','#78816e'],['function relax(node, left, right, forcing) {','#dce6d6'],[' const laplacian = left + right - 2 * node.x;','#dce6d6'],[' const force = forcing - 70 * node.x','#dce6d6'],['             + 210 * laplacian;','#dce6d6'],[' node.v += (force - 10.5 * node.v) * dt;','#ccff00'],[' node.x += node.v * dt;','#ccff00'],['}','#dce6d6']];
function cursor(x,y,a){ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,19);ctx.lineTo(5,14);ctx.lineTo(11,22);ctx.lineTo(14,20);ctx.lineTo(9,11);ctx.lineTo(17,10);ctx.closePath();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();ctx.fillStyle='#141813';ctx.fill();ctx.restore();}
function draw(){
 ctx.fillStyle='#FAFBF8';ctx.fillRect(0,0,540,960);if(BG.complete&&BG.naturalWidth){ctx.drawImage(BG,0,0,540,960);ctx.fillStyle='rgba(255,255,255,.36)';ctx.fillRect(0,0,540,960)}
 // Screen-fixed brand header: no experiment number or series title.
 logo(48,116,111);rect(342,110,118,28,14,'rgba(255,255,255,.92)','#E0E4DA');text('@meldroo.hq',401,128,11,'#141613',600,'center');
 heading('Liquid sign-in.',48,184,41);text('A little motion changes everything.',49,207,13,'#6B7068',500);
 // Dimensional preview shell, fixed while its contents move.
 ctx.save();ctx.shadowColor='rgba(20,22,19,.13)';ctx.shadowBlur=22;ctx.shadowOffsetY=10;rect(48,229,412,351,18,'#fff');ctx.restore();rect(48,235,412,350,18,'#D9DED3');card();
 let click=time<.50?time:time>=3.35&&time<3.85?time-3.35:-1;
 if(!manual&&click>=0){let x=C.x+(time<.5?359:117)*SCALE,y=C.y+360*SCALE;cursor(x+34*(1-ease(click/.42)),y+17*(1-ease(click/.42)),smooth(0,.13,click));}
 let flash=age<.24?1-ease(age/.24):0;if(flash){let x=C.x+(from?117:359)*SCALE,y=C.y+356*SCALE;ctx.beginPath();ctx.arc(x,y,7+17*(1-flash),0,Math.PI*2);ctx.strokeStyle=`rgba(68,100,15,${flash*.8})`;ctx.lineWidth=1.5;ctx.stroke();}
 // One clean editor, attached visually to the preview by shared width.
 text('Behind the motion',48,612,13,'#141613',600);circle(383,608,3.5,'#496800');text('JavaScript',460,612,11,'#496800',600,'right');
 ctx.save();ctx.shadowColor='rgba(20,22,19,.12)';ctx.shadowBlur=18;ctx.shadowOffsetY=7;rect(48,625,412,165,13,'#141613');ctx.restore();
 rect(62,635,20,19,5,'#CCFF00');text('JS',72,648,9,'#141613',800,'center');text('tide.js',90,648,11,'#F0F3EA',600);text('120 Hz',445,648,10,'#A7B0A0',400,'right','monospace');line(48,660,460,660,'#30362E');
 let active=age<D?Math.min(7,Math.floor(age/D*8)):-1;code.forEach(([s,col],i)=>{let yy=675+i*15;if(i===active)rect(54,yy-11,400,14,3,'#303D20');text(String(i+1).padStart(2,'0'),62,yy,9,'#899382',400,'left','monospace');text(s,87,yy,10.5,col,400,'left','monospace')});
 // No footer slogans or extra labels; the motion and the source are the focus.
}
function renderAt(t){if(t<time-.00001)reset();while(time+dt<=t+1e-7){if(time>=.50&&time<3.85)trigger(1);if(time>=3.85)trigger(0);advance()}draw();}
window.renderAt=renderAt;window.setExport=()=>{exporting=true;reset()};reset();let start=performance.now(),last=start,acc=0;function tick(now){requestAnimationFrame(tick);if(exporting)return;if(!manual)renderAt((now-start)/1000%PERIOD);else{acc+=Math.min(.05,(now-last)/1000);while(acc>=dt){advance();acc-=dt;}draw()}last=now;}requestAnimationFrame(tick);stage.onclick=()=>{manual=true;if(age>D)trigger(1-to);resume.textContent='Resume loop'};stage.onpointermove=e=>{let r=stage.getBoundingClientRect();mouse=manual?{x:((e.clientX-r.left)*540/r.width-C.x)/SCALE,y:((e.clientY-r.top)*960/r.height-C.y)/SCALE}:null;};stage.onpointerleave=()=>mouse=null;resume.onclick=()=>{manual=false;reset();start=performance.now();resume.textContent='Loop / interactive';};draw();

window.brandReady=async()=>{await Promise.allSettled([BG.decode(),MARK.decode(),document.fonts.load('800 40px "Cabinet Grotesk"'),document.fonts.load('700 23px "Cabinet Grotesk"'),document.fonts.load('400 13px "General Sans"'),document.fonts.load('500 13px "General Sans"'),document.fonts.load('600 13px "General Sans"')]);draw();return [...document.fonts].map(f=>({family:f.family,status:f.status,weight:f.weight}))};window.brandReady();
