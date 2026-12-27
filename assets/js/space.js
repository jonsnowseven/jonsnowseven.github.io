/* The star map on the homepage. If anything here fails, the page falls back to plain text. */
try{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const el=(q,r=document)=>r.querySelector(q),els=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---- Read the content. Everything shown comes from content/_index.md, already on the page in #text. ---- */
const txt=n=>{if(!n)return'';const c=n.cloneNode(true);els('.exp-arrow,.cv-skip',c).forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),today=new Date,NOW=today.getFullYear()*12+today.getMonth();
const month=s=>{const m=s.trim().toLowerCase().match(/^([a-z]{3})[a-z]* (\d{4})$/);return m&&MON.includes(m[1])?+m[2]*12+MON.indexOf(m[1]):NOW};
const span=m=>{const y=Math.floor(m/12),r=m%12;return[y&&y+' yr',r&&r+' mo'].filter(Boolean).join(' ')||'just landed'};
const range=n=>txt(n).split(/\s*[\u2013\u2014]\s*/);
const T0=el('#text');$('role').textContent=txt(el('.portfolio-role',T0));
const jobs=els('#experience .exp-card',T0).reverse().map(c=>{
  const [a,b='Present']=range(el('.exp-date',c)),h=el('.exp-title',c),[title,at]=txt(h).split(/\s+@\s+/);
  return{a:month(a),b:month(b),now:/present/i.test(b),when:a+' to '+(/present/i.test(b)?'today':b),title,at:at||title,url:el('a',h)?.href,
    line:txt(el('.exp-body > p',c)),did:els('.exp-body > ul > li',c).map(txt),tools:els('.pill',c).map(txt)}});
jobs.forEach((j,i)=>{const n=jobs[i+1];j.to=j.now?NOW:n&&n.a-j.b<=1?n.a:j.b+1});
const study=els('#education .education-item',T0).reverse().map(c=>{const [a,b]=range(el('.education-date',c));return{y:[+a,+b],when:a+' to '+b,title:txt(el('.education-title',c)),at:txt(el('.education-org',c)).split(',')[0]}});
const talks=els('#speaking .speaking-item',T0).map(c=>{const a=el('.speaking-title',c),d=txt(el('.speaking-date',c));return{t:month(d),d,title:txt(a),url:a.href,venue:txt(el('.speaking-venue',c))}});

/* How each planet looks: colour, surface, ring. A company that isn't listed gets a surface of its own from SPARE. */
const LOOK={'Técnico':['#ffe27a','chalk'],'SISCOG':['#f5c400','rails','rail'],'Marionete':['#ffa3b5','swirl'],'Siemens':['#ff9a7f','lights'],'Farfetch':['#ffc0cb','bands','thin'],'Feedzai':['#a8efff','ice'],'Home':['#ffd2a0','earth']};
const SPARE=['#9be3b0','#c9b3ff','#ffcf70','#8fd3ff'];
const P=[];
if(study.length)P.push({n:study[0].at,study,a:study[0].y[0]*12+8,b:jobs[0]?.a??study.at(-1).y[1]*12+8,years:study[0].y[0]+' to '+study.at(-1).y[1],tools:['Mathematics','Probability','Statistics']});
for(const j of jobs){let o=P.at(-1);if(!o||o.n!==j.at){o={n:j.at,jobs:[],a:j.a,tools:[]};P.push(o)}
  o.jobs.push(j);o.b=j.to;o.years=Math.floor(o.a/12)+' to '+(j.now?'now':Math.floor(j.b/12));o.tools=[...new Set([...o.tools,...j.tools])]}
P.push({n:'Home',home:1,years:'Always',tools:els('#interests .pill',T0).map(n=>txt(n).replace(/^[^\p{L}]+/u,'')),r:62});
P.forEach((o,i)=>{const L=LOOK[o.n]||[SPARE[i%4],'rock'];o.c=L[0];o.skin=L[1];o.ring=L[2];o.r??=40+Math.sqrt(Math.max(1,o.b-o.a))*8.2;o.rot=Math.random()*512;if(P.length>7)o.r*=6.5/P.length;o.talks=o.home?[]:talks.filter(t=>t.t>=o.a&&t.t<Math.max(o.b,o.a+1));
  o.id=o.n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')});
/* Where they sit: p in portrait, l in landscape. Placed by hand for seven, zigzagged for any other number. */
const SEVEN=[[[215,1290],[190,650]],[[690,1120],[450,300]],[[235,900],[700,650]],[[665,730],[960,290]],[[215,560],[1200,630]],[[640,365],[1460,340]],[[210,265],[1610,690]]];
P.forEach((o,i)=>{const n=P.length,k=i/(n-1);[o.p,o.l]=n===7?SEVEN[i]:[[i%2?680:220,1290-k*1025],[190+k*1420,i%2?310:650]]});

/* Surfaces: value noise on the sphere, painted into a 512 by 256 texture (twice that on wide screens). Alpha holds city lights. */
let s0=42;const rn=()=>(s0=s0*16807%2147483647)/2147483647,H=Float32Array.from({length:4096},rn);
const h3=(x,y,z)=>H[(x*127+y*311+z*733)&4095],sm=t=>t*t*(3-2*t);
const ns=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z),L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),u),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u),v),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u),v),w)};
const fb=(x,y,z)=>ns(x,y,z)*.53+ns(x*2.1,y*2.1,z*2.1)*.27+ns(x*4.3,y*4.3,z*4.3)*.13+ns(x*8.7,y*8.7,z*8.7)*.07;
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mx=(a,b,t)=>{t=t<0?0:t>1?1:t;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const K=Object.fromEntries(Object.entries({gd:'#163830',gl:'#3f8a70',ch:'#f4f1e4',yl:'#ffe27a',sy:'#f7c814',so:'#c47f00',ink:'#241a05',pd:'#4a1f58',pl:'#a75aa6',pk:'#ffa3b5',td:'#06343a',tl:'#1c6f70',fp:'#f7c9d1',fr:'#b3123c',fw:'#fff3f1',bd:'#0a3fb4',bl:'#3b8cf0',ic:'#f4fbff',se:'#1e6f9f',ln:'#6da552',sa:'#e3c07a'}).map(([k,v])=>[k,hx(v)]));
const names=['chalk','rails','swirl','lights','bands','ice','earth','rock'];
const PAINT={
chalk:(lo,la,n)=>{const c=mx(K.gd,K.gl,(n-.42)*5),gr=Math.min(Math.abs((lo/TAU*24)%1-.5),Math.abs((la/Math.PI*12+20)%1-.5));const w=Math.abs(la-.42*Math.sin(lo*3));return w<.03?K.yl:gr>.47?mx(c,K.ch,.45):c},
rails:(lo,la,n)=>{const c=mx(K.so,K.sy,(n-.3)*3),a=(lo/TAU*9+la*1.1+40)%1,b=(lo/TAU*9-la*1.1+40)%1;return a<.07||b<.07||Math.abs(la)<.03||Math.abs(Math.abs(la)-.62)<.022?mx(K.ink,c,.12):c},
swirl:(lo,la,n,x,y,z)=>{const w=fb(x*2+n*3,y*5+n*2,z*2+n*3);return mx(mx(K.pd,K.pl,(w-.3)*2.6),K.pk,(w-.6)*7)},
lights:(lo,la,n,x,y,z)=>{const land=n>.5,c=land?mx(K.tl,K.td,(n-.5)*3):K.td,gx=(lo/TAU*64)%1,gy=(la/Math.PI*32+40)%1,q=ns(Math.floor(lo/TAU*64)*3.7,Math.floor(la/Math.PI*32+40)*5.1,1.5);return land&&gx>.25&&gx<.75&&gy>.25&&gy<.75&&q>.52?[255,138,100,1]:c},
bands:(lo,la,n,x,y,z)=>{const b=Math.sin((la+(fb(x*3,y*3,z*3)-.5)*.5)*13+n*2);return b>0?mx(K.fp,K.fw,b*b):mx(K.fp,K.fr,-b*.9*(.35+n))},
ice:(lo,la,n)=>{const i=n+Math.max(0,Math.abs(la)-.85)*.9;return i>.56?mx(K.ic,[190,222,245],(.62-i)*9):mx(K.bd,K.bl,(i-.3)*4.2)},
earth:(lo,la,n,x,y,z)=>{if(Math.abs(la)>1.25)return K.ic;const q=ns(x*26,y*26,z*26);return n>.52?(q>.8?[255,206,120,1]:mx(K.sa,K.ln,(n-.52)*22)):mx(K.bd,K.se,(n-.25)*4)},
rock:(lo,la,n,x,y,z,o)=>mx(mx(hx(o.c),[30,20,40],.72),hx(o.c),(n-.3)*2.4),
};
const fine=innerWidth>820,TW=fine?1024:512,TH=TW/2;
const paint=(i,from,rows)=>{const o=P[i],t=o.raw??=new Uint8ClampedArray(TW*TH*4),q0=names.indexOf(o.skin)*9.7+3,f=PAINT[o.skin];for(let j=from;j<Math.min(TH,from+rows);j++){const la=(j/TH-.5)*Math.PI,cl=Math.cos(la),y=Math.sin(la);for(let k=0;k<TW;k++){const lo=k/TW*TAU,x=Math.cos(lo)*cl,z=Math.sin(lo)*cl,n=fb(x*2.2+q0,y*2.2+q0,z*2.2+q0),c=f(lo,la,n,x,y,z,o),q=(j*TW+k)*4;t[q]=c[0];t[q+1]=c[1];t[q+2]=c[2];t[q+3]=c[3]?255:0}}if(from+rows>=TH)o.tex=t};
/* One shared sphere: which texel each pixel sees, and how the light falls on it. */
const N=fine?520:340,R=N/2-1,px=[];
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i-N/2+.5)/R,y=(j-N/2+.5)/R,d=x*x+y*y;if(d>1.012)continue;const z=Math.sqrt(Math.max(0,1-d)),tx=x*.94+y*.34,ty=y*.94-x*.34,lit=-.58*x-.5*y+.64*z;
  px.push([(j*N+i)*4,Math.min(TH-1,Math.floor((Math.asin(Math.max(-1,Math.min(1,ty)))/Math.PI+.5)*TH)),(Math.atan2(tx,z)/TAU*TW+TW)%TW,Math.max(0,Math.min(1.12,lit*1.3+.12)),(1-z)**3*Math.max(0,lit+.35)*.8,Math.max(0,Math.min(255,(1.006-Math.sqrt(d))*R*255))])}
const M=px.length,PO=Int32Array.from(px,p=>p[0]),PV=Int32Array.from(px,p=>p[1]*TW),PU=Float32Array.from(px,p=>p[2]),PL=Float32Array.from(px,p=>p[3]),PR=Float32Array.from(px,p=>p[4]),PA=Uint8Array.from(px,p=>p[5]);
for(const o of P){o.cv=document.createElement('canvas');o.cv.width=o.cv.height=N;o.g=o.cv.getContext('2d');o.im=o.g.createImageData(N,N);o.rgb=hx(o.c)}
const spin=o=>{const D=o.im.data,t=o.tex,[r,gg,b]=o.rgb,s=o.rot*TW/512;for(let i=0;i<M;i++){const q=(PV[i]+((PU[i]+s)&(TW-1)))*4,l=t[q+3]?Math.max(PL[i]*.6,.95-PL[i]*.4):PL[i]+.035,m=PR[i],k=PO[i];D[k]=t[q]*l+r*m;D[k+1]=t[q+1]*l+gg*m;D[k+2]=t[q+2]*l+b*m;D[k+3]=PA[i]}o.g.putImageData(o.im,0,0)};

let reading=false,W=0,V=0,land=false,cam={x:0,y:0,z:1},fly=null,at=-1,ship=P.length-2,stars=Array.from({length:260},()=>[rn(),rn(),.15+rn()*.5,rn()]);
const pos=i=>land?P[i].l:P[i].p;
const free=()=>at<0?[W/2,V/2,W,V]:W>=820?[(W-Math.min(420,W*.42))/2,V/2,W-Math.min(420,W*.42),V]:[W/2,V*.31,W,V*.44];
let fx=0,fy=0;
const home=()=>{const b=land?[60,120,1730,860]:[40,150,880,1470],top=land?90:128,bot=land?74:98,z=Math.min(W/(b[2]-b[0]),(V-top-bot)/(b[3]-b[1]));return{x:(b[0]+b[2])/2,y:(b[1]+b[3])/2-(top-bot)/2/z,z}};
const near=i=>{const [,,w,h]=free(),[x,y]=pos(i);return{x,y,z:Math.min(w*.225,h*.3)/P[i].r}};
const size=()=>{const d=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight;if(!w||!h)return;W=w;V=h;cv.width=W*d;cv.height=V*d;g.setTransform(d,0,0,d,0,0);land=W>V*1.05;[fx,fy]=free();fly=null;Object.assign(cam,at<0?home():near(at))};
const ro=new ResizeObserver(size);ro.observe(document.body);
/* The lane between two planets, as a soft curve. */
const lane=(a,b)=>{const A=pos(a),B=pos(b),dx=B[0]-A[0],dy=B[1]-A[1],k=a<b?.16:-.16;return[A,[(A[0]+B[0])/2-dy*k,(A[1]+B[1])/2+dx*k],B]};
const bez=(c,t)=>[0,1].map(i=>(1-t)**2*c[0][i]+2*t*(1-t)*c[1][i]+t*t*c[2][i]);
const goTo=i=>{const f={...cam},was=at,fr=ship;at=i;document.body.classList.toggle('at',i>=0);const T=free();
  const to=i<0?home():near(i),dist=Math.hypot(to.x-f.x,to.y-f.y);
  fly={t:0,f,to,ox:fx,oy:fy,tx:T[0],ty:T[1],d:still?1:i<0||was===i?900:1100+dist*.9,dip:i>=0&&was>=0&&was!==i?.5:0,lane:i>=0&&fr!==i?lane(fr,i):null};
  if(i>=0){ship=i;write(i)}};
const link=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const pdf=`<a class="pdf go" href="/cv/?print=1" target="_blank" rel="noopener">Save as PDF</a>`;
const write=i=>{const o=P[i],L=$('log');L.style.setProperty('--c',o.c);L.scrollTop=0;let h=`<h2>${esc(o.n)}</h2>`;
  if(o.jobs)h+=o.jobs.slice().reverse().map(j=>`<h3>${esc(j.title)}</h3><small>${esc(j.when)}, ${span(j.to-j.a)}</small><p>${esc(j.line)}</p>${j.did.length?`<ul>${j.did.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:''}`).join('')+(o.tools.length?`<h3>${o.tools.length} moons</h3><p class="m">${o.tools.map(esc).join(', ')}</p>`:'');
  if(o.study){h+=o.study.slice().reverse().map(s=>`<h3>${esc(s.title)}</h3><small>${esc(s.when)}</small>`).join('');const t=el('.education-thesis',T0),a=t&&el('a',t);if(a)h+=`<h3>Master thesis</h3><p>${link(a.href,txt(a))}</p>`}
  if(o.talks.length)h+=`<h3>Signals sent from here</h3>`+o.talks.map(t=>`<p>${link(t.url,t.title)}<br><small>${esc(t.venue)}, ${esc(t.d)}</small></p>`).join('');
  if(o.jobs?.[0].url)h+=`<p>${link(o.jobs.at(-1).url,'Visit '+o.n)}</p>`;
  if(o.home)h+=`<h3>About me</h3>${els('#about > p',T0).map(p=>`<p>${esc(txt(p))}</p>`).join('')}<h3>Skills</h3>${els('#skills .skills-group',T0).map(g=>`<p><b>${esc(txt(el('.skills-group-label',g)))}:</b> ${els('.pill',g).map(x=>esc(txt(x))).join(', ')}</p>`).join('')}<h3>Send a transmission</h3>${els('#soc a').map(a=>`<p>${link(a.href,a.title)}</p>`).join('')}${pdf}`;
  L.innerHTML=h;
  const pv=(i+P.length-1)%P.length,nx=(i+1)%P.length;$('prev').textContent=P[pv].n;$('next').textContent=P[nx].n;$('prev').setAttribute('aria-label','Back to '+P[pv].n);$('next').setAttribute('aria-label','Fly to '+P[nx].n)};
const sx=x=>(x-cam.x)*cam.z+fx,sy=y=>(y-cam.y)*cam.z+fy;
const rocket=(x,y,a,s,burn)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
  if(burn){g.fillStyle='#ffd21f';g.beginPath();g.moveTo(-11,-4);g.lineTo(-22-Math.random()*12,0);g.lineTo(-11,4);g.fill()}
  g.fillStyle='#e2552f';g.beginPath();g.moveTo(-4,-5);g.lineTo(-14,-11);g.lineTo(-11,0);g.lineTo(-14,11);g.lineTo(-4,5);g.fill();
  g.fillStyle='#fff6ef';g.beginPath();g.moveTo(17,0);g.quadraticCurveTo(7,-9,-11,-5);g.lineTo(-11,5);g.quadraticCurveTo(7,9,17,0);g.fill();
  g.fillStyle='#cdb9c4';g.beginPath();g.moveTo(17,0);g.quadraticCurveTo(7,9,-11,5);g.lineTo(-11,1);g.quadraticCurveTo(6,3,17,0);g.fill();
  g.fillStyle='#17566b';g.beginPath();g.arc(4,-1,2.8,0,TAU);g.fill();g.restore()};
const ring=(o,x,y,r,front)=>{if(!o.ring)return;g.save();g.lineCap='butt';g.translate(x,y);g.rotate(-.32);const a=front?0:Math.PI,el=k=>{g.beginPath();g.ellipse(0,0,r*k,r*k*.27,0,a,a+Math.PI);g.stroke()};
  if(o.ring==='rail'){g.strokeStyle='#8a6414';g.lineWidth=r*.15;g.setLineDash([r*.03,r*.055]);el(1.58);g.setLineDash([]);g.strokeStyle='#ffe9a3';g.lineWidth=Math.max(.8,r*.018);el(1.54);el(1.62)}
  else{for(const[k,w,c]of[[1.45,.05,'#ffd9df'],[1.58,.09,'#d98a99'],[1.73,.03,'#fff3f1']]){g.strokeStyle=c;g.lineWidth=r*w;el(k)}}
  g.restore()};
const moons=(o,x,y,r,T,front,lab)=>{const n=o.tools.length;o.tools.forEach((m,i)=>{const k=1.55+(i%3)*.2+(o.ring?.25:0),a=i/n*TAU+T*.13,s=Math.sin(a),c=Math.cos(a);if(s>0!==front)return;
    const mx_=x+c*r*k,my=y+s*r*k*.42+c*r*.18,q=r*(.055+.02*(i*7%3))*(1+.25*s);
    g.fillStyle=o.c;g.beginPath();g.arc(mx_,my,q,0,TAU);g.fill();g.fillStyle='#150d1d88';g.beginPath();g.arc(mx_+q*.35,my+q*.3,q*.86,0,TAU);g.save();g.clip();g.beginPath();g.arc(mx_,my,q,0,TAU);g.fill();g.restore();
    lab?.push([m,mx_,my+q+15,s])})};
const word=(t,x,y,f,c)=>{g.font=f;g.textAlign='center';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#150d1dcc';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
let last=0,turn=0,todo=[P.length-2,...P.keys()].filter((v,i,a)=>a.indexOf(v)===i).flatMap(i=>Array.from({length:8},(_,k)=>[i,k*TH/8])),T=0;
const frame=now=>{requestAnimationFrame(frame);if(!W||reading)return;const dt=Math.min(50,now-last);last=now;if(!still)T+=dt/1000;
  for(let k=fine?1:2;k--&&todo.length;){const[i,r]=todo.shift();paint(i,r,TH/8);if(P[i].tex)spin(P[i])}
  const ox=cam.x,oy=cam.y;let sp=null;
  if(fly){fly.t=Math.min(1,fly.t+dt/fly.d);const t=fly.t,e=t<.5?4*t*t*t:1-(-2*t+2)**3/2,{f,to}=fly;cam.z=Math.exp(Math.log(f.z)+(Math.log(to.z)-Math.log(f.z))*e)*(1-fly.dip*Math.sin(Math.PI*e));
    const p=fly.lane&&fly.dip?bez(fly.lane,e):[f.x+(to.x-f.x)*e,f.y+(to.y-f.y)*e];cam.x=p[0];cam.y=p[1];fx=fly.ox+(fly.tx-fly.ox)*e;fy=fly.oy+(fly.ty-fly.oy)*e;
    if(fly.lane&&t<1){const a=bez(fly.lane,e),b=bez(fly.lane,Math.min(1,e+.01));sp=[a[0],a[1],Math.atan2(b[1]-a[1]+1e-6,b[0]-a[0]),e]}
    if(t>=1)fly=null}
  if(!still){turn++;P.forEach((o,i)=>o.rot=(o.rot+dt*.006)%512);const o=at>=0?P[at]:null;if(o?.tex)spin(o);const k=P[turn%P.length];if(turn%2&&k.tex&&k!==o)spin(k)}
  g.clearRect(0,0,W,V);
  const vx=(cam.x-ox)*cam.z,vy=(cam.y-oy)*cam.z;
  for(const s of stars){const d=s[2],x=((s[0]*W-cam.x*d*.25)%W+W)%W,y=((s[1]*V-cam.y*d*.25)%V+V)%V;g.globalAlpha=.35+.65*Math.abs(Math.sin(T*.5+s[3]*9));g.fillStyle=g.strokeStyle=s[3]>.86?'#ffb185':'#fdeee6';const q=.6+d*2.2;
    if(Math.hypot(vx,vy)>6){g.lineWidth=q*.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+vx*d*2.2,y+vy*d*2.2);g.stroke()}else g.fillRect(x,y,q,q)}
  g.globalAlpha=1;
  g.lineWidth=2;for(let i=0;i<P.length-1;i++){const c=lane(i,i+1);g.setLineDash(i===P.length-2?[2,9]:[9,9]);g.strokeStyle=i===P.length-2?'#ffd2a0':'#cfa9b8';g.globalAlpha=.65;g.beginPath();g.moveTo(sx(c[0][0]),sy(c[0][1]));g.quadraticCurveTo(sx(c[1][0]),sy(c[1][1]),sx(c[2][0]),sy(c[2][1]));g.stroke()}
  g.setLineDash([]);g.globalAlpha=1;
  const orbit=(i,front)=>{if(sp||ship!==i)return;const [a,b]=pos(i),r=P[i].r*cam.z,k=T*.55+1,s=Math.sin(k);if(s>0!==front)return;const X=sx(a)+Math.cos(k)*r*1.34,Y=sy(b)+s*r*.5-Math.cos(k)*r*.3;rocket(X,Y,Math.atan2(Math.cos(k)*.5+s*.3,-s*1.34),Math.max(.62,Math.min(1.25,r/80)),false)};
  P.forEach((o,i)=>{const[a,b]=pos(i),x=sx(a),y=sy(b),r=o.r*cam.z;if(x<-r*3||x>W+r*3||y<-r*3||y>V+r*3)return;const lab=[];
    const gl=g.createRadialGradient(x,y,r*.9,x,y,r*1.28);gl.addColorStop(0,o.c+'55');gl.addColorStop(1,o.c+'00');g.fillStyle=gl;g.beginPath();g.arc(x,y,r*1.28,0,TAU);g.fill();
    ring(o,x,y,r,false);moons(o,x,y,r,T+i*3,false,lab);orbit(i,false);
    if(o.tex)g.drawImage(o.cv,x-r*N/2/R,y-r*N/2/R,r*N/R,r*N/R);else{g.fillStyle=o.c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
    ring(o,x,y,r,true);moons(o,x,y,r,T+i*3,true,lab);orbit(i,true);
    if(at===i&&(!fly||fly.t>.85)){const used=[];lab.sort((p,q)=>q[3]-p[3]);g.font='600 14px Figtree,sans-serif';for(const[m,X,Y,s]of lab){const w=g.measureText(m).width/2+4;if(s<0&&Math.hypot(X-x,Y-y)<r*1.05)continue;const Q=Math.max(w+4,Math.min(fx*2-w-4,X));if(used.some(u=>Math.abs(u[0]-Q)<u[2]+w&&Math.abs(u[1]-Y)<17))continue;used.push([Q,Y,w]);word(m,Q,Y,'600 14px Figtree,sans-serif','#fdeee6')}}
    else if(at<0){const yy=y+r*(o.ring?1.12:1.06)+20;word(o.n,x,yy,'700 15px Unbounded,Figtree,sans-serif','#fff');word(o.years,x,yy+17,'400 14px Figtree,sans-serif','#ecd3da')}});
  if(sp){const tr=bez;g.strokeStyle='#ffb185';g.lineCap='round';for(let k=0;k<14;k++){const a=tr(fly.lane,Math.max(0,sp[3]-k*.012)),b=tr(fly.lane,Math.max(0,sp[3]-(k+1)*.012));g.globalAlpha=(1-k/14)*.8;g.lineWidth=5*(1-k/14);g.beginPath();g.moveTo(sx(a[0]),sy(a[1]));g.lineTo(sx(b[0]),sy(b[1]));g.stroke()}g.globalAlpha=1;rocket(sx(sp[0]),sy(sp[1]),sp[2],1.25,true)}
};
const go=i=>{location.hash=i<0?'map':P[i].id};
/* Drag to pan, wheel or pinch to zoom, tap to travel. */
const F=new Map;let moved=0,gap=0;const zoom=(k,x,y)=>{const h=home().z,z=Math.max(h*.8,Math.min(h*14,cam.z*k));cam.x+=(x-fx)*(1/cam.z-1/z);cam.y+=(y-fy)*(1/cam.z-1/z);cam.z=z};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size===1)moved=0;else moved=99;gap=0};
cv.onpointermove=e=>{const p=F.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);F.set(e.pointerId,[e.clientX,e.clientY]);if(moved<8||fly)return;cam.x-=dx/cam.z/F.size;cam.y-=dy/cam.z/F.size;
  if(F.size===2){const[a,b]=[...F.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=d}};
cv.onpointerup=e=>{const tap=F.size===1&&moved<8;F.delete(e.pointerId);gap=0;if(!tap||fly)return;let b=-1,m=1e9;P.forEach((o,i)=>{const[x,y]=pos(i),d=Math.hypot(sx(x)-e.clientX,sy(y)-e.clientY)-Math.max(o.r*cam.z*1.15,34);if(d<Math.min(m,12)){m=d;b=i}});if(b>=0)go(b)};
cv.onpointercancel=e=>{F.delete(e.pointerId);gap=0};
cv.addEventListener('wheel',e=>{e.preventDefault();if(!fly)zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
const step=d=>go(at<0?(d>0?0:P.length-1):(at+d+P.length)%P.length);
$('tour').onclick=()=>go(0);$('map').onclick=()=>go(-1);$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
addEventListener('keydown',e=>{if(reading||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(e.key==='Escape'&&at>=0)go(-1)});
$('list').innerHTML=P.map((o,i)=>`<button data-i="${i}">Fly to ${esc(o.n)}</button>`).join('');$('list').onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.i);$('log').focus()}};
size();
/* Every stop has an address, so Back works and a planet can be shared: /#siemens, /#text, /#map. */
const route=()=>{const h=decodeURIComponent(location.hash.slice(1)),i=P.findIndex(o=>o.id===h),sec=h&&i<0&&document.getElementById(h);
  reading=h==='text'||!!(sec&&T0.contains(sec));document.documentElement.classList.toggle('reading',reading);
  if(reading){if(h==='text')scrollTo(0,0);else sec.scrollIntoView();return}
  if(i!==at)goTo(i)};
addEventListener('hashchange',route);route();
requestAnimationFrame(frame);
}catch(e){document.documentElement.classList.remove('js');console.error(e)}
