// Trình chiếu web 3D - ThaiBinh Seed 55 năm · Phương án và báo giá (Hoa Lư Media)
import * as THREE from './lib/three.module.min.js';
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'), slides=$$('#stage > .s'), N=slides.length, body=document.body;
const CH=['Mở đầu','Ý tưởng','Bộ phim','Ý nghĩa','Triển khai','Giá gói','Kết'];
let cur=-1, started=false, t0=0;
const PRES=/[?&]presenter\b/.test(location.search), HASN=slides.some(s=>s.dataset.notes);
if(PRES)body.classList.add('pres');
/* ---------- bản lãnh đạo (phím L): 8 slide chính, phụ lục vẫn mở được ---------- */
const LDI=['cover','big-idea','muc-tieu','mach-cam-xuc','mau-phuc-dung','vi-sao-phuc-dung'].map(id=>slides.findIndex(s=>s.id===id)).filter(i=>i>=0);
const isLd=()=>body.classList.contains('ld'), chiLd=j=>slides[j]&&slides[j].classList.contains('chiLd');
if(/[?&]ld\b/.test(location.search))body.classList.add('ld');
function nb(d){if(isLd()){const i=d>0?LDI.find(x=>x>cur):[...LDI].reverse().find(x=>x<cur);return i===undefined?cur:i;}let j=cur+d;while(j>=0&&j<N&&chiLd(j))j+=d;return j;}
const NF=slides.filter((_,j)=>!chiLd(j)).length;
function soTrang(){if(isLd()&&LDI.includes(cur))return `<b>${String(LDI.indexOf(cur)+1).padStart(2,'0')}</b> / ${String(LDI.length).padStart(2,'0')} · bản lãnh đạo`;
  if(chiLd(cur))return '<b>·</b> bản lãnh đạo';return `<b>${String(slides.slice(0,cur+1).filter((_,j)=>!chiLd(j)).length).padStart(2,'0')}</b> / ${NF}`;}
function toggleLd(){body.classList.toggle('ld');if(started&&cur>=0){updRail();updNotes();send();}}

/* ---------- khung 1920x1080 co giãn ---------- */
let SC=1;
function fit(){if(PRES){const W=Math.min(innerWidth*.6,(innerHeight-110)*16/9);SC=W/1920;stage.style.transform=`scale(${SC})`;document.documentElement.style.setProperty('--pw',W+'px');pvFit&&pvFit();return;}const port=innerHeight>innerWidth;body.classList.toggle('port',port);if(port){SC=innerWidth/1920;stage.style.transform=`scale(${SC})`;return;}SC=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${-960*SC}px,${-540*SC}px) scale(${SC})`;}
addEventListener('resize',fit);fit();
slides.forEach(s=>[...s.children].forEach((c,k)=>c.style.setProperty('--k',k)));

/* ---------- thanh chương ---------- */
const rail=$('#rail'), counts=CH.map((_,c)=>slides.filter(s=>+s.dataset.ch===c).length);
rail.innerHTML=CH.map((n,c)=>`<button style="--n:${counts[c]}" data-c="${c}" aria-label="Tới phần ${n}"><span><i></i></span><em>${n}</em></button>`).join('');
rail.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();go(slides.findIndex(s=>+s.dataset.ch===+b.dataset.c));});
function updRail(){const ch=+slides[cur].dataset.ch;[...rail.children].forEach((b,c)=>{const idx=slides.map((s,i)=>+s.dataset.ch===c?i:-1).filter(i=>i>=0);const done=idx.filter(i=>i<=cur).length;b.querySelector('i').style.setProperty('--p',done/idx.length);b.classList.toggle('cur',c===ch);});
  $('#pg').innerHTML=soTrang();}

/* ---------- ghi chú ---------- */
var pvFit=null;function updNotes(){if(PRES&&window.__pres)window.__pres.upd();}

/* ---------- chuyển slide ---------- */
const outTimers=new Map();let lastGo=0;
function go(n,instant){
  n=Math.max(0,Math.min(N-1,n));if(n===cur||!started)return;
  const now=performance.now(),quick=now-lastGo<900;lastGo=now;
  const back=n<cur, prev=slides[cur], next=slides[n];
  const pan=(back?prev:next)?.dataset.tr==='pan';
  // magic move: phần tử chung bay từ chỗ cũ sang chỗ mới
  const mg=[];if(prev)prev.querySelectorAll('[data-magic]').forEach(a=>{const b=next.querySelector(`[data-magic="${a.dataset.magic}"]`);if(b)mg.push([a.getBoundingClientRect(),b,a]);});
  // slide cũ: giữ nguyên hoạt ảnh đang chạy của từng phần tử (không giật về đầu), chỉ cả khối lùi/mờ ra
  if(prev){clearTimeout(outTimers.get(prev));prev.classList.remove('out','ob','op','q');prev.classList.add('out');back&&prev.classList.add('ob');pan&&prev.classList.add('op');quick&&prev.classList.add('q');
    prev.querySelectorAll('video').forEach(v=>v.pause());
    outTimers.set(prev,setTimeout(()=>prev.classList.remove('on','back','pan','out','ob','op','q'),quick?560:920));}
  clearTimeout(outTimers.get(next));
  if(next.classList.contains('on')||next.classList.contains('out')){next.classList.remove('out','ob','op','q','on','back','pan');void next.offsetWidth;}
  next.style.setProperty('--d0',!prev?'200ms':instant?'0ms':quick?'110ms':'460ms');
  next.classList.add('on');back&&next.classList.add('back');pan&&next.classList.add('pan');
  next.querySelectorAll('video').forEach(v=>{if(!window.__NOAUTO)v.play().catch(()=>{});});
  mg.forEach(([r0,b,a])=>{a.style.opacity=0;b.classList.add('mg');const r1=b.getBoundingClientRect();
    const dx=(r0.left-r1.left)/SC, dy=(r0.top-r1.top)/SC, sx=r0.width/r1.width, sy=r0.height/r1.height;
    b.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,opacity:1,filter:'blur(0)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:1500,easing:'cubic-bezier(.65,0,.2,1)',fill:'both'});
    setTimeout(()=>{a.style.opacity='';},1400);});
  body.classList.toggle('isdark',next.classList.contains('dark'));body.classList.toggle('ispl',next.classList.contains('pl'));
  cur=n;closePz();setB(back?NB[n]:0,true);cam.go(n,back,pan);updRail();updNotes();lcSet(next.id);updVe();
  try{history.replaceState(null,'','#s'+(n+1));}catch(e){}
  $$('#ov .c').forEach((c,i)=>c.classList.toggle('cur',i===n));
}
const next=()=>{if(introT>=0){skipIntro();return;}if(closePz())return;if(cur>=0&&bk<NB[cur]){setB(bk+1);return;}go(nb(1));}, prev=()=>{if(introT>=0){skipIntro();return;}if(closePz())return;if(cur>=0&&bk>0){setB(bk-1);return;}go(nb(-1));};
/* ---------- nhịp bấm trong slide: bấm → hiện tiếp một phần, ← lùi lại, hết nhịp mới sang slide ---------- */
const NB=slides.map(s=>Math.max(0,+(s.dataset.nhip||0),...[...s.querySelectorAll('[data-b]')].map(e=>+e.dataset.b||0)));
let bk=0;const HOOK={};
function apB(s,k,id){s.dataset.b=k;for(let j=1;j<=9;j++)s.classList.toggle('b'+j,j<=k);s.querySelectorAll('[data-b]').forEach(e=>e.classList.toggle('hien',+e.dataset.b<=k));const h=HOOK[id||s.id];h&&h(s,k);}
function setB(k,instant){const s=slides[cur];if(!s)return;k=Math.max(0,Math.min(NB[cur],k));bk=k;
  if(instant){s.classList.add('notr');apB(s,k);void s.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('notr')));}else apB(s,k);
  updNotes();send();}
/* mạch cảm xúc: mỗi nhịp vẽ tiếp một chặng */
const CXC={};
HOOK['mach-cam-xuc']=(s,k)=>{const p=s.querySelector('.cx2 .duong');if(!p)return;
  if(!CXC.L){const q=slides.find(x=>x.id==='mach-cam-xuc').querySelector('.cx2 .duong');CXC.L=q.getTotalLength();
    CXC.cut=(q.dataset.x||'').split(',').map(Number).map(x=>{let a=0,b=CXC.L;for(let i=0;i<26;i++){const m=(a+b)/2;q.getPointAtLength(m).x<x?a=m:b=m;}return x>=1663?CXC.L:(a+b)/2;});}
  const L=CXC.L,c=k?CXC.cut[k-1]:0;p.style.strokeDasharray=L+' '+L;p.style.strokeDashoffset=L-c;
  s.querySelectorAll('.cx2 .o2').forEach((o,j)=>o.classList.toggle('dang',j===k-1));};
/* đồng bộ với cửa sổ người nói */
let bc=null,rx=false;try{bc=new BroadcastChannel('tbs55-bao-gia-v3');}catch(e){}
function send(){if(!bc||rx||cur<0)return;bc.postMessage({t:'st',cur,b:bk,ld:isLd()});}
bc&&(bc.onmessage=e=>{const d=e.data||{};if(d.t==='hoi'){if(!PRES&&started)send();return;}
  if(d.t==='st'&&started){rx=true;try{if(d.ld!==undefined)body.classList.toggle('ld',!!d.ld);const ch=d.cur!==cur;if(ch)go(d.cur,true);setB(d.b,ch);}finally{rx=false;}}});
function moNguoiNoi(){if(!HASN||PRES)return;const w=open(location.pathname+'?presenter#s'+(Math.max(cur,0)+1),'tbs55-nguoi-noi','width=1500,height=900');w&&w.focus();}
/* ---------- bấm để phóng to (bảng chữ nhỏ, khối số) ---------- */
let pzEl=null;
function closePz(){if(!pzEl)return false;const p=pzEl;pzEl=null;p.classList.remove('mo');setTimeout(()=>p.remove(),420);return true;}
function openPz(title,node,z){closePz();const s=slides[cur];const p=document.createElement('div');p.className='phong';
  p.innerHTML='<div class="hop"><div class="pz-dau"><h3></h3><span>Bấm để đóng</span></div><div class="nd"></div></div>';
  p.querySelector('h3').textContent=title;const nd=p.querySelector('.nd');nd.style.zoom=z||1.3;nd.appendChild(node);
  p.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('video'))return;closePz();});s.appendChild(p);void p.offsetWidth;p.classList.add('mo');pzEl=p;}
document.addEventListener('click',e=>{if(!started||!e.target.closest)return;if(e.target.closest('.phong,button,a'))return;
  const tr=e.target.closest('.s.on .dt2 tbody tr');
  if(tr&&!tr.classList.contains('tong')){e.stopPropagation();e.preventDefault();const tb=tr.closest('table'),rows=[...tb.tBodies[0].rows];let i=rows.indexOf(tr);
    let a=i;while(a>0&&!rows[a].classList.contains('nhom'))a--;if(!rows[a].classList.contains('nhom'))a=i;
    let b=a+1;while(b<rows.length&&!rows[b].classList.contains('nhom')&&!rows[b].classList.contains('tong'))b++;
    const t=document.createElement('table');t.className='dt2 to';if(tb.tHead)t.appendChild(tb.tHead.cloneNode(true));const bd=document.createElement('tbody');
    rows.slice(a,Math.max(b,a+1)).forEach(r=>{const c=r.cloneNode(true);c.classList.remove('nhon');const mt=c.querySelector('.mt');if(mt&&r.title)mt.textContent=r.title;bd.appendChild(c);});t.appendChild(bd);
    const h=slides[cur].querySelector('h2');openPz((h?h.innerText.replace(/\s+/g,' '):'')+(rows[a].classList.contains('nhom')?' · '+rows[a].cells[1].innerText:''),t,1.25);return;}
  const pz=e.target.closest('.s.on .pz');
  if(pz){e.stopPropagation();e.preventDefault();const src=pz.querySelector('.ct')||pz;const c=src.cloneNode(true);c.classList.remove('pz','rise','fade','ct');c.classList.add('ct-to');let w=c;if(pz.dataset.bao){w=document.createElement('div');w.className=pz.dataset.bao;w.appendChild(c);}
    openPz(pz.dataset.ten||'',w,+(pz.dataset.z||1.3));}},true);window.__deck={get cur(){return cur},go};(()=>{let hvT=0;document.addEventListener('mouseover',e=>{const c=e.target.closest&&e.target.closest('.s.on .cx2 .o2.pz');if(c){clearTimeout(hvT);if(pzEl&&pzEl.dataset.hv===c.dataset.ten)return;hvT=setTimeout(()=>{c.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));if(pzEl){pzEl.classList.add('hv');pzEl.dataset.hv=c.dataset.ten;const sp=pzEl.querySelector('.pz-dau span');if(sp)sp.textContent='Rê chuột ra ngoài để đóng';}},160);return;}if(e.target.closest&&e.target.closest('.phong.hv .hop')){clearTimeout(hvT);return;}clearTimeout(hvT);if(pzEl&&pzEl.classList.contains('hv'))hvT=setTimeout(()=>{if(pzEl&&pzEl.classList.contains('hv'))closePz();},380);});})();


/* ---------- nút "Xem chi tiết" nhảy tới phụ lục, nút "Quay lại" về chỗ cũ ---------- */
const veStack=[], veBtn=$('#ve');
function updVe(){if(!veBtn)return;while(veStack.length&&veStack[veStack.length-1]===cur)veStack.pop();
  const t=veStack[veStack.length-1];veBtn.classList.toggle('on',t!==undefined);
  if(t!==undefined){const h=slides[t].querySelector('h1,h2');veBtn.querySelector('span').textContent='Quay lại: '+(h?h.innerText.replace(/\s+/g,' ').trim().slice(0,38):'slide '+(t+1));}}
function veBack(){const t=veStack.pop();if(t!==undefined){go(t);}updVe();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-go]');if(!b||!started)return;
  e.preventDefault();e.stopPropagation();const j=slides.findIndex(s=>s.id===b.dataset.go);if(j<0||j===cur)return;
  const tg=slides[j];if(b.dataset.hl)tg.dataset.hl=b.dataset.hl;else delete tg.dataset.hl;
  const ng=(b.dataset.nhom||'').split(',').filter(Boolean);if(ng.length)tg.dataset.nhom=ng.join(',');else delete tg.dataset.nhom;tg.querySelectorAll('tr[data-g]').forEach(r=>r.classList.toggle('nhon',ng.includes(r.dataset.g)));
  if(veStack[veStack.length-1]!==cur)veStack.push(cur);go(j);updVe();},true);
veBtn&&veBtn.addEventListener('click',e=>{e.stopPropagation();veBack();});
/* ---------- điều khiển ---------- */
addEventListener('keydown',e=>{
  if(e.target.closest&&e.target.closest('input,textarea'))return;
  const k=e.key;
  if(body.classList.contains('showov')){if(k==='Escape'||k==='o'||k==='O')toggleOv();return;}
  if(!started){if(k==='Enter'||k===' ')start();return;}
  if(k==='Backspace'&&veStack.length){e.preventDefault();veBack();return;}
  if(['ArrowRight','PageDown',' ','Enter'].includes(k)){e.preventDefault();next();}
  else if(['ArrowLeft','PageUp','Backspace'].includes(k)){e.preventDefault();prev();}
  else if(k==='Home')go(0);else if(k==='End')go(N-1);
  else if((k==='n'||k==='N')&&HASN)moNguoiNoi();
  else if(k==='l'||k==='L')toggleLd();
  else if(k==='Escape'&&closePz()){}
  else if(k==='o'||k==='O'||k==='Escape')toggleOv();
  else if(k==='f'||k==='F')fs();
});
$('#gl').addEventListener('click',clickNav);stage.addEventListener('click',clickNav);
function clickNav(e){if(!started||e.target.closest('.xn,button,a,.phong,.pz,.dt2'))return;(e.clientX<innerWidth*.3)?prev():next();}
let wheelT=0;addEventListener('wheel',e=>{if(!started||body.classList.contains('showov')||body.classList.contains('shownotes')||pzEl)return;const t=performance.now();if(t-wheelT<900||Math.abs(e.deltaY)<20)return;wheelT=t;e.deltaY>0?next():prev();},{passive:true});
let tx=null;addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});
addEventListener('touchend',e=>{if(tx===null||!started)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50){dx<0?next():prev();}},{passive:true});
function fs(){const d=document;try{if(!d.fullscreenElement)d.documentElement.requestFullscreen?.().catch(()=>{});else d.exitFullscreen?.();}catch(e){}}
$('#dock').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();({prev,next,notes:moNguoiNoi,ov:toggleOv,fs,ld:toggleLd})[b.dataset.a]();});
$('#notes')?.addEventListener('click',e=>e.stopPropagation());

/* chuột: hiện thanh điều khiển, quầng sáng, thẻ nghiêng */
let mvT, mx=.5, my=.5;const glow=$('#glow');let tiltEl=null;
addEventListener('pointermove',e=>{body.classList.add('moving');clearTimeout(mvT);mvT=setTimeout(()=>body.classList.remove('moving'),2200);
  glow.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;mx=e.clientX/innerWidth;my=e.clientY/innerHeight;
  const t=e.target.closest&&e.target.closest('.tilt');if(tiltEl&&tiltEl!==t)tiltEl.style.rotate='';tiltEl=t;
  if(t){const r=t.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5;t.style.rotate=`${-v} ${u} 0 ${Math.hypot(u,v)*14}deg`;}});

/* kéo xưa – nay */
$$('.xn').forEach(x=>{let on=false;const set=e=>{const r=x.getBoundingClientRect();x.style.setProperty('--x',Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))+'%');x.style.animation='none';};
  x.addEventListener('pointerdown',e=>{on=true;x.setPointerCapture(e.pointerId);set(e);e.stopPropagation();});x.addEventListener('pointermove',e=>on&&set(e));x.addEventListener('pointerup',()=>on=false);x.addEventListener('click',e=>e.stopPropagation());});

/* ---------- tổng quan ---------- */
const ov=$('#ov');
ov.innerHTML=slides.map((s,i)=>`<button class="c${s.classList.contains('dark')?' dk':''}" style="--k:${i}" data-i="${i}" aria-label="Slide ${i+1}"><div class="m"></div><b>${String(i+1).padStart(2,'0')}</b></button>`).join('');
let ovBuilt=false;
function toggleOv(){
  if(!ovBuilt){ovBuilt=true;$$('#ov .c').forEach((c,i)=>{const cl=slides[i].cloneNode(true);cl.removeAttribute('id');cl.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));cl.classList.remove('on','out','back','pan','notr');apB(cl,NB[i],slides[i].id);cl.querySelectorAll('video').forEach(v=>{v.removeAttribute('autoplay');v.pause();});c.querySelector('.m').appendChild(cl);});}
  body.classList.toggle('showov');const w=$('#ov .c').clientWidth;$$('#ov .m').forEach(m=>m.style.transform=`scale(${w/1920})`);
  if(body.classList.contains('showov'))$('#ov .c.cur')?.focus({preventScroll:false});
}
ov.addEventListener('click',e=>{const c=e.target.closest('.c');if(c){toggleOv();go(+c.dataset.i);}else toggleOv();});
addEventListener('resize',()=>{if(ovBuilt){const w=$('#ov .c').clientWidth;$$('#ov .m').forEach(m=>m.style.transform=`scale(${w/1920})`);}});

/* =====================================================================
   KHÔNG GIAN 3D: máy quay bay qua hạt lúa và bụi vàng
   ===================================================================== */
const COL={cream:new THREE.Color('#F6EEDC'),green:new THREE.Color('#22361A'),org:new THREE.Color('#B8661A'),gold:new THREE.Color('#E0A040'),orgD:new THREE.Color('#A85A12'),paper:new THREE.Color('#FBF6EA'),rice:new THREE.Color('#FBF6EA'),riceShade:new THREE.Color('#EADBB9')};
const cv=$('#gl');
let renderer;if(!PRES)try{renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});}catch(e){renderer=null;}
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.05,160);
scene.fog=new THREE.Fog(COL.cream.clone(),6,46);
const hemi=new THREE.HemisphereLight(0xffffff,0x8a7a63,1.2);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.6);sun.position.set(6,9,8);scene.add(sun);
const rim=new THREE.DirectionalLight(0xe0a040,1.2);rim.position.set(-8,-3,-6);scene.add(rim);
const MOB=innerWidth<900||matchMedia('(pointer:coarse)').matches;
let PR=Math.min(devicePixelRatio||1,MOB?1.25:1.5);
let dof=null;
function size(){if(!renderer)return;renderer.setPixelRatio(PR);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  const w=Math.max(1,Math.floor(innerWidth*PR)),h=Math.max(1,Math.floor(innerHeight*PR));
  if(dof){if(!dof.rt){dof.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:MOB?0:4});dof.rt.depthTexture=new THREE.DepthTexture(w,h);}else dof.rt.setSize(w,h);
    const u=dof.q.material.uniforms;u.res.value.set(w,h);u.tC.value=dof.rt.texture;u.tD.value=dof.rt.depthTexture;}}
addEventListener('resize',()=>size());

/* độ sâu trường ảnh (DOF): hạt gần/xa nhòe mềm, vùng lấy nét sắc */
if(false&&renderer&&renderer.capabilities.isWebGL2){try{
  const mat=new THREE.ShaderMaterial({defines:{TAPS:MOB?12:20},
    uniforms:{tC:{value:null},tD:{value:null},res:{value:new THREE.Vector2(1,1)},near:{value:camera.near},far:{value:camera.far},focus:{value:10},nearR:{value:4.5},farR:{value:15},maxR:{value:8}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`#include <packing>
uniform sampler2D tC,tD;uniform vec2 res;uniform float near,far,focus,nearR,farR,maxR;varying vec2 vUv;
float VZ(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,near,far);}
float CoC(float z){return (z<focus?clamp((focus-z)/nearR,0.,1.):clamp((z-focus)/farR,0.,1.))*maxR;}
void main(){vec4 acc=texture2D(tC,vUv);float z0=VZ(vUv),r0=CoC(z0),ws=1.;
  for(int i=1;i<TAPS;i++){float fi=float(i),rr=sqrt(fi/float(TAPS))*maxR,a=fi*2.39996;vec2 uv=vUv+vec2(cos(a),sin(a))*rr/res;
    float zs=VZ(uv),rs=CoC(zs),m=zs>z0?min(rs,r0):rs,w=clamp(m-rr+1.,0.,1.);acc+=texture2D(tC,uv)*w;ws+=w;}
  gl_FragColor=acc/ws;
  #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false,blending:THREE.NoBlending});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;const qs=new THREE.Scene();qs.add(q);
  dof={q,qs,qc:new THREE.OrthographicCamera(-1,1,1,-1,0,1),rt:null};
}catch(e){dof=null;}}
size();
const fx=new THREE.Scene();
const STEP=14;
const station=i=>new THREE.Vector3(Math.sin(i*1.1)*2.4,Math.cos(i*.8)*1.1,-i*STEP);
const pathAt=z=>{const f=-z/STEP;return new THREE.Vector3(Math.sin(f*1.1)*2.4,Math.cos(f*.8)*1.1,z);};
const ZMIN=-(N*STEP+40), ZMAX=18;

// hạt gạo thật: thon dài, hai đầu tròn, hơi dẹt, có vết phôi, trắng ngà trong, vân dọc
function riceTex(){const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
  g.fillStyle='#FBF6EA';g.fillRect(0,0,256,512);for(let i=0;i<4;i++){const x=Math.random()*256,y=Math.random()*512,gr=g.createRadialGradient(x,y,0,x,y,90);gr.addColorStop(0,'rgba(234,219,185,.35)');gr.addColorStop(1,'rgba(234,219,185,0)');g.fillStyle=gr;g.fillRect(0,0,256,512);}
  for(let i=0;i<5;i++){const x=Math.random()*256,y=120+Math.random()*280,gr=g.createRadialGradient(x,y,0,x,y,60+Math.random()*70);gr.addColorStop(0,'rgba(251,246,234,.95)');gr.addColorStop(1,'rgba(251,246,234,0)');g.fillStyle=gr;g.fillRect(0,0,256,512);} // vệt đục
  for(let i=0;i<70;i++){const x=Math.random()*256;g.strokeStyle=`rgba(234,219,185,${.15+Math.random()*.35})`;g.lineWidth=.6+Math.random()*1.6;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+Math.random()*6-3,170,x+Math.random()*6-3,340,x+Math.random()*4-2,512);g.stroke();} // vân dọc
  for(let i=0;i<260;i++){g.fillStyle=`rgba(251,246,234,${Math.random()*.6})`;g.fillRect(Math.random()*256,Math.random()*512,1.4,1.4);} // ánh bột
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const RT=riceTex();
function riceGeo(ws,hs){const g=new THREE.SphereGeometry(1,ws,hs);const p=g.attributes.position,v=new THREE.Vector3(),P=2.15;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const y=v.y,r0=Math.sqrt(Math.max(1e-6,1-y*y)),r1=Math.pow(Math.max(0,1-Math.pow(Math.abs(y),P)),1/P);
    const k=r1/r0;let x=v.x*k,z=v.z*k;
    x*=.088*(1+.06*Math.cos(y*1.6));z*=.066;x+=.007*(1-y*y);// bụng phình nhẹ, cong một cạnh
    let Y=y*.25;
    if(y>.82&&x>.02){const t=Math.min(1,(y-.82)/.16)*Math.min(1,(x-.02)/.05);x-=.022*t;Y-=.008*t;}// vết phôi
    p.setXYZ(i,x,Y,z);}
  g.computeVertexNormals();return g;}
const grainGeo=riceGeo(14,18);
const prof=null;
const grainMat=new THREE.MeshPhysicalMaterial({color:new THREE.Color('#FBF6EA'),map:RT,bumpMap:RT,bumpScale:1.4,roughness:.96,metalness:0,clearcoat:0,specularIntensity:.15,sheen:.45,sheenColor:new THREE.Color('#F6EEDC'),sheenRoughness:.95,emissive:new THREE.Color('#EADBB9'),emissiveIntensity:.1});
const GN=MOB?50:90,DRIFT=.75;
const HN=Math.ceil(GN/2);
const huskMat=new THREE.MeshStandardMaterial({color:new THREE.Color('#E0A040'),map:RT,roughness:.8,metalness:0});
const grains=new THREE.InstancedMesh(grainGeo,grainMat,HN),husks=new THREE.InstancedMesh(grainGeo,huskMat,HN);
[grains,husks].forEach(m=>{m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;scene.add(m);});
const G=[];const rnd=Math.random;
function place(g,z){const a=rnd()*Math.PI*2,r=3.8+Math.pow(rnd(),.8)*9,c=pathAt(z);g.p.set(c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.75,z);}
for(let i=0;i<GN;i++){const g={p:new THREE.Vector3(),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*6,rnd()*6,rnd()*6)),ax:new THREE.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),sp:(rnd()-.5)*.9,ph:rnd()*6,s:.9+rnd()*1.0,v:DRIFT*(.65+rnd()*.7),t:i&1};place(g,14-rnd()*54);G.push(g);}
const dQ=new THREE.Quaternion(),M=new THREE.Matrix4(),V=new THREE.Vector3(),S=new THREE.Vector3();

// bụi vàng: điểm sáng mềm
const dotC=document.createElement('canvas');dotC.width=dotC.height=64;{const g=dotC.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);}
const dotTex=new THREE.CanvasTexture(dotC);
const DN=MOB?130:270, dpos=new Float32Array(DN*3);
for(let i=0;i<DN;i++){const z=ZMAX+(ZMIN-ZMAX)*rnd(),a=rnd()*Math.PI*2,r=3.5+Math.pow(rnd(),.7)*11,c=pathAt(z);dpos.set([c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.7,z],i*3);}
const dgeo=new THREE.BufferGeometry();dgeo.setAttribute('position',new THREE.BufferAttribute(dpos,3));
const dmat=new THREE.ShaderMaterial({uniforms:{camZ:{value:10},off:{value:0},map:{value:dotTex},color:{value:COL.orgD.clone()},opacity:{value:.6},size:{value:.085},scale:{value:innerHeight*PR/2},focus:{value:10},fogN:{value:6},fogF:{value:46}},
  vertexShader:`uniform float size,scale,focus,camZ,off;varying float vB,vZ;void main(){vec3 P=position;P.z=mod(P.z+off-(camZ-54.),66.)+camZ-54.;vec4 mv=modelViewMatrix*vec4(P,1.);float z=max(-mv.z,.01);
    vB=0.;vZ=z;gl_PointSize=size*scale/z*(1.+vB*2.2);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 color;uniform float opacity,fogN,fogF;varying float vB,vZ;
    void main(){float d=length(gl_PointCoord-.5)*2.;float sharp=texture2D(map,gl_PointCoord).a;float disc=(1.-smoothstep(.74,1.,d))*(.6+.4*smoothstep(.45,.95,d));
    float a=mix(sharp,disc*.55,vB)/(1.+vB*2.5)*opacity*(1.-smoothstep(fogN,fogF,vZ));if(a<.003)discard;gl_FragColor=vec4(color,a);
    #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false,depthTest:false});
const dust=new THREE.Points(dgeo,dmat);dust.frustumCulled=false;fx.add(dust);

/* --- cảnh riêng 1: hạt giống nảy mầm (mở đầu) --- */
const hero=new THREE.Group();scene.add(hero);
const tiltG=new THREE.Group();tiltG.rotation.z=.32;hero.add(tiltG);
const bigGrain=new THREE.Mesh(riceGeo(48,64),grainMat.clone());bigGrain.material.transparent=true;
bigGrain.scale.setScalar(4.6);tiltG.add(bigGrain);
const leafMat=new THREE.MeshStandardMaterial({color:COL.green.clone(),roughness:.55,side:THREE.DoubleSide,transparent:true});
const sprout=new THREE.Group();sprout.position.set(-.04,1.05,0);tiltG.add(sprout);
const stemCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.05,.6,.05),new THREE.Vector3(-.1,1.3,0),new THREE.Vector3(.05,2,0)]);
const stem=new THREE.Mesh(new THREE.TubeGeometry(stemCurve,48,.045,8,false),leafMat);sprout.add(stem);
function leaf(dir,mat=leafMat){const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.35*dir,.25,.9*dir,.55,1.35*dir,1.15);sh.bezierCurveTo(.75*dir,.75,.25*dir,.45,0,0);const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),mat);return m;}
const L1=leaf(1),L2=leaf(-1);L1.position.set(0,.9,0);L2.position.set(-.05,1.35,0);L1.rotation.y=.4;L2.rotation.y=-.5;sprout.add(L1,L2);
hero.visible=false;

/* =====================================================================
   NỀN THEO TỪNG SLIDE: hạt → thời chiến → mạ → lúa → đồng chín
   (thiết kế slide giữ nguyên; chỉ lớp 3D phía sau đổi theo câu chuyện)
   ===================================================================== */
const IDX=id=>slides.findIndex(s=>s.id===id);
const P0={rice:1,husk:0,fall:0,ground:0,wave:0,grow:0,pan:0,droop:0,ripe:0,sun:0,gold:0,gcol:0,road:0,split:0,sweep:0};
const PEACE={rice:.35,husk:.35,ground:.26,grow:1,pan:1,droop:.8,ripe:1,gold:1,gcol:2,wave:.6};
const PL={rice:.4,husk:.2,ground:.16};
const SP={
  'lang-nghe':{rice:.8,husk:.3,ground:.16},
  'big-idea':{rice:.5,husk:.7,fall:.5,ground:.26,sun:.35},
  'muc-tieu':{rice:.35,husk:.2,ground:.22,grow:.32,gcol:1,wave:.4},
  'mach-cam-xuc':{rice:.3,husk:.15,ground:.24,grow:.7,pan:.3,gcol:1,wave:.6},
  'phuc-dung':{rice:.25,husk:.3,ground:.24,grow:1,pan:1,droop:1,ripe:.35,gcol:1,wave:.5},
  'hai-cach-ke':{rice:.3,husk:.2,ground:.22,grow:1,pan:.8,droop:.5,gcol:1,wave:.5,split:1},
  'tien-di-dau':{rice:.4,husk:.35,ground:.2,sun:.2},
  'b1-tien-ky':{rice:.35,husk:.3,ground:.2},'b2-quay':{rice:.35,husk:.3,ground:.2,grow:.3,gcol:1},
  'b3-phuc-dung':{rice:.3,husk:.4,fall:.2,ground:.22,sun:.2},'b4-hau-ky':{rice:.3,husk:.4,fall:.1,ground:.22,sun:.15},
  'b5-van-hanh':{rice:.35,husk:.3,ground:.2},
  'su-kien':{rice:.3,husk:.5,ground:.26,grow:1,pan:1,droop:.6,ripe:.6,gcol:1.4,wave:.5},
  'su-kien-goi':{rice:.3,husk:.3,ground:.2},
  'so-sanh':{rice:.3,husk:.3,ground:.22,grow:1,pan:1,droop:.8,ripe:1,gold:.6,gcol:2,wave:.5},
  'pa-1':{rice:.35,husk:.3,ground:.22,grow:.6,gcol:1,wave:.4},'pa-2':{rice:.3,husk:.3,ground:.22,grow:1,pan:1,droop:.8,ripe:.8,gold:.5,gcol:2,wave:.5},
  'pa-3':{rice:.3,husk:.3,ground:.22,grow:1,pan:1,droop:.8,ripe:1,gold:.8,gcol:2,wave:.5},
  'vi-sao':{rice:.4,husk:.3,ground:.24,gcol:.6},
  'lo-trinh':PEACE,'tien-do':PEACE,
  'ket':{rice:.5,husk:.3,ground:.2,grow:.9,pan:1,droop:1,ripe:.85,gold:.7,gcol:2,sun:.25,wave:.4},
  'pl-pa1':PL,'pl-pa2':PL,'pl-pa3':PL,'pl-phim-1':PL,'pl-phim-2':PL,'pl-sk-1':PL,'pl-sk-2':PL,'pl-ps':PL,'pl-nguon':PL};
const TGT=slides.map(s=>Object.assign({},P0,SP[s.id]||{}));
const ST=Object.assign({},P0);
const i4=IDX('lo-trinh');
const pX=z=>Math.sin(-z/STEP*1.1)*2.4, pY=z=>Math.cos(-z/STEP*.8)*1.1, GY=-3.9;
const C_BROWN=new THREE.Color('#6B5A43'),C_LINE=new THREE.Color('#E2C98F'),C_PAPER=new THREE.Color('#FBF6EA'),tc=new THREE.Color(),tc2=new THREE.Color();

/* --- mặt ruộng nét mảnh: đi theo máy quay, uốn theo đường bay --- */
const FX=MOB?32:46,FZ=MOB?40:54,fg=new THREE.PlaneGeometry(36,56,FX,FZ);fg.rotateX(-Math.PI/2);
const fgl=(()=>{const P=fg.attributes.position.array,out=[],W=FX+1;for(let r=0;r<=FZ;r++)for(let c=0;c<FX;c++){const i=(r*W+c)*3,j=i+3;out.push(P[i],P[i+1],P[i+2],P[j],P[j+1],P[j+2]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(out,3));return g;})();
const field=new THREE.LineSegments(fgl,new THREE.LineBasicMaterial({color:C_BROWN.clone(),transparent:true,opacity:0,depthWrite:false}));
field.frustumCulled=false;scene.add(field);
const fbase=field.geometry.attributes.position.array.slice();

/* --- cây lúa nét mảnh (khóm lá + bông), xếp thành hàng ruộng --- */
const PH=1.15;
function plantGeo(){const pos=[];
  const blade=(ang,h,bend,w)=>{const N=5,P=[];const nx=-Math.sin(ang),nz=Math.cos(ang);
    for(let j=0;j<=N;j++){const t=j/N,o=bend*t*t;P.push([Math.cos(ang)*o,h*t,Math.sin(ang)*o,w*(1-t*.92)]);}
    for(let j=0;j<N;j++){const[a,b,c,d]=P[j],[e,f,g,k]=P[j+1];
      pos.push(a-nx*d,b,c-nz*d, a+nx*d,b,c+nz*d, e-nx*k,f,g-nz*k, a+nx*d,b,c+nz*d, e+nx*k,f,g+nz*k, e-nx*k,f,g-nz*k);}};
  for(let i=0;i<6;i++){const r=Math.sin(i*91.7)*.5+.5;blade(i*1.05+r*.6,PH*(.72+r*.26),.22+r*.26,.024);}
  blade(0,PH,.04,.012);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g;}
function panGeo(){const pos=[],op=new THREE.OctahedronGeometry(1,0).attributes.position.array;
  const cv=t=>new THREE.Vector3(.34*t,PH+.3*t-.34*t*t,0),mm=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),w=new THREE.Vector3();
  for(let j=0;j<6;j++){const a=cv(j/6),b=cv((j+1)/6),e=.007;pos.push(a.x,a.y-e,0, a.x,a.y+e,0, b.x,b.y-e,0, a.x,a.y+e,0, b.x,b.y+e,0, b.x,b.y-e,0);}
  for(let j=0;j<10;j++){const t=.12+j*.088,p=cv(t),d=cv(t+.01).sub(p).normalize();q.setFromUnitVectors(Y,d);
    mm.compose(new THREE.Vector3(p.x,p.y+(j%2?.012:-.012),(j%2?1:-1)*.018),q,new THREE.Vector3(.018,.042,.018));
    for(let i=0;i<op.length;i+=3){w.set(op[i],op[i+1],op[i+2]).applyMatrix4(mm);pos.push(w.x,w.y,w.z);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g;}
const PU={uT:{value:0},uGrow:{value:0},uPan:{value:0},uDroop:{value:0},uCol:{value:new THREE.Color()},uColP:{value:new THREE.Color()},uCol2:{value:C_BROWN.clone()},uSplit:{value:0},uSplitAmt:{value:0},uSweep:{value:0},uSweepAmt:{value:0}};
function plantMat(isPan){const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,transparent:true,opacity:.62});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,PU);
    sh.vertexShader='uniform float uT,uGrow,uPan,uDroop;varying float vWX,vH;\n'+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
      ${isPan?`vec3 o=transformed-vec3(0.,${PH},0.);float ca=cos(-uDroop*.9),sa=sin(-uDroop*.9);o.xy=mat2(ca,sa,-sa,ca)*o.xy;transformed=vec3(0.,${PH},0.)+o*uPan;`:''}
      vH=clamp(transformed.y/${PH},0.,1.);
      transformed.y*=uGrow;transformed.xz*=mix(.55,1.,uGrow);
      vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);vWX=wp.x;float h2=vH*vH;
      transformed.x+=sin(uT*1.3+wp.x*.35+wp.z*.27)*.12*h2;transformed.z+=cos(uT*1.1+wp.x*.2+wp.z*.31)*.07*h2;`);
    sh.fragmentShader='uniform vec3 uCol,uColP,uCol2;uniform float uSplit,uSplitAmt,uSweep,uSweepAmt;varying float vWX,vH;\n'+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );',
      `vec3 cc=${isPan?'uColP':'uCol'};cc=mix(cc,uCol2,uSplitAmt*smoothstep(uSplit+.4,uSplit-.4,vWX));
      float sw=uSweepAmt*exp(-pow((vWX-uSweep)*.55,2.));cc=mix(cc,vec3(.984,.965,.918),sw*.5);
      vec4 diffuseColor=vec4(cc*(.8+.2*vH),opacity);`);};
  return m;}
const NXc=MOB?18:26,SPX=1.15,SPZ=1.75,NZr=Math.ceil((MOB?380:760)/NXc),NP=NXc*NZr;
const pBl=new THREE.InstancedMesh(plantGeo(),plantMat(false),NP),pPn=new THREE.InstancedMesh(panGeo(),plantMat(true),NP);
[pBl,pPn].forEach(m=>{m.frustumCulled=false;m.visible=false;scene.add(m);});
const hsh=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
const PQ=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),PV=new THREE.Vector3(),PS=new THREE.Vector3(),PM=new THREE.Matrix4();let rowBase=null;
function placePlants(rb){let n=0;for(let r=0;r<NZr;r++){const gr=rb-r-2,wz=gr*SPZ,px=pX(wz),py=pY(wz);
  for(let c=0;c<NXc;c++){const h1=hsh(gr,c),h2=hsh(c,gr+.5);PV.set(px+(c-(NXc-1)/2)*SPX+(h1-.5)*.5,py+GY,wz+(h2-.5)*.6);PQ.setFromAxisAngle(UPV,h1*6.28);PS.setScalar(.6+h2*.3);PM.compose(PV,PQ,PS);pBl.setMatrixAt(n,PM);pPn.setMatrixAt(n,PM);n++;}}
  pBl.instanceMatrix.needsUpdate=pPn.instanceMatrix.needsUpdate=true;}

/* --- mặt trời thấp (thời chiến, kết) & đốm sáng dùng chung --- */
const glowC=document.createElement('canvas');glowC.width=glowC.height=128;{const g=glowC.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.42,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}
const glowTex=new THREE.CanvasTexture(glowC);
const sunM=new THREE.SpriteMaterial({map:glowTex,color:COL.orgD.clone(),transparent:true,opacity:0,depthWrite:false,fog:false});const sunS=new THREE.Sprite(sunM);sunS.scale.set(9,9,1);scene.add(sunS);

/* --- "hạt gạo chia ba" (chương 02) --- */
const iC2=IDX('big-idea'),sC2=station(Math.max(iC2,0));
const pelGeo=riceGeo(20,14);pelGeo.scale(1,.34,1);
const split3=new THREE.Group();split3.position.set(sC2.x+1.2,sC2.y+2.3,sC2.z-3);split3.rotation.z=.85;scene.add(split3);
const DIR3=[new THREE.Vector3(-1.3,-1.2,.3),new THREE.Vector3(1.5,.15,-.2),new THREE.Vector3(-.3,1.5,.2)];
const pieces=[-1,0,1].map(k=>{const m=new THREE.Mesh(pelGeo,grainMat);m.scale.setScalar(3.2);m.position.y=k*.56;split3.add(m);return m;});
let splitT=-1;

/* --- con đường giống (xương sống): dòng hạt thóc chạy về các làng --- */
const iRd=IDX('khong-dung'),sR=station(Math.max(iRd,0));
const road=new THREE.CatmullRomCurve3([...Array(9)].map((_,j)=>{const z=sR.z+6-j*5;return new THREE.Vector3(pX(z)+Math.sin(j*.9)*3.2-1,pY(z)+GY+.06,z);}));
const RN=MOB?40:70,roadMesh=new THREE.InstancedMesh(grainGeo,huskMat,RN);roadMesh.frustumCulled=false;roadMesh.visible=false;scene.add(roadMesh);
const ru=[...Array(RN)].map((_,j)=>j/RN),RT2=new THREE.Vector3();
const rings=[.14,.4,.66,.9].map(u=>{const m=new THREE.Mesh(new THREE.RingGeometry(.3,.4,40),new THREE.MeshBasicMaterial({color:COL.gold.clone(),transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(road.getPointAt(u));m.position.y+=.02;scene.add(m);return m;});

/* --- hạt nảy mầm dùng lại (hình tượng, kết) --- */
function mkSprout(s){const g=new THREE.Group();const gm=new THREE.MeshStandardMaterial({color:'#FBF6EA',map:RT,roughness:.5});
  const grain=new THREE.Mesh(riceGeo(32,40),gm);grain.scale.setScalar(2.2*s);g.add(grain);
  const lm=new THREE.MeshBasicMaterial({color:COL.green.clone(),side:THREE.DoubleSide});
  const spg=new THREE.Group();spg.position.set(0,.5*s,0);spg.scale.setScalar(.001);g.add(spg);
  const stm=new THREE.Mesh(new THREE.TubeGeometry(stemCurve,32,.04,6,false),lm);spg.add(stm);
  const l1=leaf(1,lm),l2=leaf(-1,lm);l1.position.set(0,.9,0);l2.position.set(-.05,1.35,0);l1.rotation.y=.4;l2.rotation.y=-.5;spg.add(l1,l2);
  g.visible=false;scene.add(g);
  return{g,grain,lm,set(k){const e=ease(Math.max(0,Math.min(1,k)));spg.scale.setScalar(.001+e*.75*s);l1.scale.setScalar(Math.max(.001,ease(Math.max(0,Math.min(1,k*1.6-.5)))));l2.scale.setScalar(Math.max(.001,ease(Math.max(0,Math.min(1,k*1.6-.7)))));stm.geometry.setDrawRange(0,Math.floor(stm.geometry.index.count*e/3)*3);}};}
const iHT=IDX('khong-dung'),sHT=station(Math.max(iHT,0)),spA=mkSprout(.8);spA.g.position.set(sHT.x+5.2,sHT.y+1.6,sHT.z-2);spA.g.rotation.z=.3;let spAT=0;
const iK=IDX('ket'),sK=station(Math.max(iK,0)),spB=mkSprout(.55);let spBT=0;
const spBX=sK.x+3.4,spBZ=sK.z-1,spBG=pY(sK.z-1)+GY+.25;

/* --- 8 bông lúa sáng lần lượt (phạm vi) --- */
const iPV=IDX('khong-dung'),sPV=station(Math.max(iPV,0));
const glows=[...Array(8)].map((_,j)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:COL.gold.clone(),transparent:true,opacity:0,depthWrite:false,fog:false}));m.position.set(sPV.x-7.4+j*2.12,sPV.y-2.7,sPV.z-3.5);m.scale.set(.9,.9,1);scene.add(m);return m;});
let pvT=0;

function stageUpdate(dt,T,cz){
  const k=theme.k,tg=TGT[Math.max(cur,0)],a=Math.min(1,dt*1.1);for(const key in ST)ST[key]+=(tg[key]-ST[key])*a;
  // hạt: gạo / thóc, trôi về phía người xem; thời chiến thì rơi chậm xuống ruộng
  const fall=ST.fall;
  for(let i=0;i<GN;i++){const g=G[i];g.p.z+=g.v*dt*(1-fall*.75);g.p.y-=g.v*dt*fall*.9;
    if(g.p.z>cz+4)place(g,cz-40-rnd()*14);else if(g.p.z<cz-54)place(g,cz+3-rnd()*2);
    const cy=pY(g.p.z);if(g.p.y<cy-8.5)g.p.y+=17;
    dQ.setFromAxisAngle(g.ax,g.sp*dt*(1+fall));g.q.premultiply(dQ);
    const vis=Math.max(.0001,g.t?ST.husk:ST.rice);V.set(g.p.x+Math.sin(T*.4+g.ph)*.12,g.p.y+Math.cos(T*.33+g.ph)*.15,g.p.z);
    if(g.t)S.set(.85*g.s*vis,1.12*g.s*vis,.85*g.s*vis);else S.setScalar(g.s*vis);M.compose(V,g.q,S);(g.t?husks:grains).setMatrixAt(i>>1,M);}
  grains.instanceMatrix.needsUpdate=husks.instanceMatrix.needsUpdate=true;dust.rotation.z=Math.sin(T*.05)*.02;
  // mặt ruộng
  tc.copy(C_BROWN).lerp(COL.green,Math.min(1,ST.gcol));if(ST.gcol>1)tc.lerp(COL.org,ST.gcol-1);tc.lerp(COL.gold,k*.75);
  field.material.color.copy(tc);field.material.opacity=ST.ground*1.15*(1+k*.35);field.visible=field.material.opacity>.01;
  if(field.visible){const A=field.geometry.attributes.position.array,zc=Math.round(cz)-26,w=.45+ST.wave;
    for(let i=0;i<A.length;i+=3){const wz=fbase[i+2]+zc,x=fbase[i]+pX(wz);A[i]=x;A[i+2]=wz;A[i+1]=pY(wz)+GY+w*(Math.sin(x*.45+T*1.1)*.18+Math.cos(wz*.35+T*.8)*.22)*.5;}
    field.geometry.attributes.position.needsUpdate=true;}
  // lúa
  const show=ST.grow>.01;pBl.visible=pPn.visible=show;
  if(show){const rb=Math.floor(cz/SPZ);if(rb!==rowBase){rowBase=rb;placePlants(rb);}
    PU.uT.value=T;PU.uGrow.value=ST.grow;PU.uPan.value=Math.max(.001,ST.pan);PU.uDroop.value=ST.droop;pPn.visible=ST.pan>.02;
    tc.copy(COL.green).lerp(tc2.copy(COL.org).lerp(COL.gold,.5),ST.ripe*.9);tc2.copy(C_LINE).lerp(COL.gold,ST.ripe);PU.uCol.value.copy(tc).lerp(tc2,k);
    tc.copy(COL.green).lerp(COL.orgD,.3+.7*ST.ripe);tc2.copy(COL.gold);PU.uColP.value.copy(tc).lerp(tc2,k);
    PU.uCol2.value.copy(C_BROWN).lerp(C_LINE,k);
    PU.uSplitAmt.value=ST.split;PU.uSplit.value=camera.position.x+Math.sin(T*.35)*2.5;
    PU.uSweepAmt.value=ST.sweep;PU.uSweep.value=camera.position.x+((T*.18)%1*2-1)*13;}
  // mặt trời thấp
  sunM.opacity=ST.sun*.5;sunS.visible=sunM.opacity>.005;if(sunS.visible){const zz=cz-44;sunS.position.set(pX(zz)+4,pY(zz)+GY+1.6,zz);sunM.color.copy(COL.orgD).lerp(COL.gold,k*.6);}
  // hạt gạo chia ba
  const nearC2=Math.abs(cz-(sC2.z+10))<26;split3.visible=nearC2;
  if(cur===iC2&&splitT<0)splitT=0;if(!nearC2)splitT=-1;
  if(nearC2){const e=splitT<0?0:ease(Math.max(0,Math.min(1,(splitT-1.1)/2.4)));if(splitT>=0)splitT+=dt;split3.rotation.y=T*.25;
    pieces.forEach((m,j)=>{m.position.set(DIR3[j].x*e*1.5,(j-1)*.56+DIR3[j].y*e*1.5,DIR3[j].z*e);m.rotation.x+=dt*.4*e;m.rotation.z=Math.sin(T*.5+j)*.2*e;});}
  // con đường giống
  roadMesh.visible=ST.road>.01;rings.forEach((m,j)=>{m.material.opacity=ST.road*(.5+.2*Math.sin(T*2+j));m.visible=ST.road>.01;});
  if(roadMesh.visible){for(let j=0;j<RN;j++){ru[j]=(ru[j]+dt*.02)%1;road.getPointAt(ru[j],V);road.getTangentAt(ru[j],RT2);PQ.setFromUnitVectors(UPV,RT2);V.y+=.06+Math.abs(Math.sin(T*3+j))*.04;S.setScalar(1.1*ST.road);M.compose(V,PQ,S);roadMesh.setMatrixAt(j,M);}roadMesh.instanceMatrix.needsUpdate=true;}
  // hạt nảy mầm ở slide hình tượng
  const nearHT=Math.abs(cz-(sHT.z+10))<26;spA.g.visible=nearHT;if(cur===iHT)spAT+=dt;else if(!nearHT)spAT=0;
  if(nearHT){spA.set((spAT-.6)/2.2);spA.grain.rotation.y=T*.5;spA.lm.color.copy(COL.green).lerp(COL.gold,k);}
  // kết: một hạt rơi xuống đất rồi nhú mầm
  const nearK=Math.abs(cz-(sK.z+10))<26;spB.g.visible=nearK;if(cur===iK)spBT+=dt;else if(!nearK)spBT=0;
  if(nearK){const f=ease(Math.max(0,Math.min(1,spBT/1.6)));spB.g.position.set(spBX,spBG+3.2*(1-f),spBZ);spB.grain.rotation.y=T*.4;spB.g.rotation.z=.25*(1-f)+.15;
    spB.set((spBT-1.9)/2.2);spB.lm.color.copy(COL.green).lerp(COL.gold,k);}
  // phạm vi: 8 bông lúa sáng lần lượt
  if(cur===iPV)pvT+=dt;else pvT=Math.max(0,pvT-dt*2);
  glows.forEach((m,j)=>{const o=Math.max(0,Math.min(1,(pvT-.7-j*.32)/.5));m.material.opacity=o*(.42+.08*Math.sin(T*2+j));m.visible=o>.005;});
}

/* --- cảnh riêng 3: đường lộ trình 5 mốc (chương 04) --- */
const st4=station(Math.max(i4,0));
const tl=new THREE.Group();tl.position.set(st4.x,st4.y-2.55,st4.z);scene.add(tl);
const tlPts=[-5.9,-2.95,0,2.95,5.9].map((x,k)=>new THREE.Vector3(x,Math.sin(k*1.3)*.18,-Math.cos(k*.9)*.5));
const tlCurve=new THREE.CatmullRomCurve3(tlPts);const tube=new THREE.Mesh(new THREE.TubeGeometry(tlCurve,160,.05,8,false),new THREE.MeshBasicMaterial({color:COL.org.clone(),depthTest:false}));tube.renderOrder=10;tl.add(tube);
const nodes=tlPts.map((p,k)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.2,24,16),new THREE.MeshStandardMaterial({color:k===4?COL.green.clone():COL.gold.clone(),emissive:COL.gold.clone(),emissiveIntensity:.35,roughness:.3,depthTest:false}));m.renderOrder=11;m.position.copy(p);m.scale.setScalar(0);tl.add(m);return m;});
tube.geometry.setDrawRange(0,0);const tubeMax=tube.geometry.index.count;
let tlGrow=0;

/* --- máy quay --- */
const cam={mid:new THREE.Vector3(),mv:new THREE.Vector3(),lmid:new THREE.Vector3(),lmv:new THREE.Vector3(),to:new THREE.Vector3(),lookT:new THREE.Vector3(),pos:new THREE.Vector3(),vel:new THREE.Vector3(),look:new THREE.Vector3(),lvel:new THREE.Vector3(),panK:0,panT:0,roll:0,
  go(n,back,pan){const s=station(n);this.to.set(s.x+(pan?(back?-1.2:1.2):0),s.y+.25,s.z+10);this.lookT.copy(s);this.panT=pan?1:0;},
  snap(){G.forEach(g=>place(g,camera.position.z+4-rnd()*58));this.pos.copy(camera.position);this.mid.copy(camera.position);this.lmid.copy(this.look);this.vel.set(0,0,0);this.mv.set(0,0,0);this.lvel.set(0,0,0);this.lmv.set(0,0,0);}};
camera.position.copy(station(0)).add(new THREE.Vector3(0,.25,10));cam.look.copy(station(0));cam.snap();
function spring(p,v,t,w,dt){const k=w*w,c=2*w;v.x+=(k*(t.x-p.x)-c*v.x)*dt;v.y+=(k*(t.y-p.y)-c*v.y)*dt;v.z+=(k*(t.z-p.z)-c*v.z)*dt;p.addScaledVector(v,dt);}
const tP=new THREE.Vector3(),tL=new THREE.Vector3(),H0=new THREE.Vector3(),H1=new THREE.Vector3(),UP13=new THREE.Vector3(0,1.3,0);let focusS=10,slowAcc=0;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* màu theo nền sáng / tối */
const theme={k:0};
function applyTheme(dt){const tk=body.classList.contains('isdark')?1:0;theme.k+=(tk-theme.k)*Math.min(1,dt*2.2);const k=theme.k;
  scene.fog.color.copy(COL.cream).lerp(COL.green,k);grainMat.emissiveIntensity=.1+k*.18;
  dmat.uniforms.color.value.copy(COL.orgD).lerp(COL.gold,Math.max(k,ST.gold));dmat.uniforms.opacity.value=.32+k*.28+ST.gold*.12;dmat.uniforms.size.value=.07+k*.02;}

/* mở đầu: hạt nảy mầm, máy lùi ra, bìa hiện */
let introT=-1,introS=0;const INTRO=4.6;
function playIntro(){introT=0;introS=performance.now();hero.visible=true;const s0=station(0);hero.position.set(s0.x+1.2,s0.y+.2,s0.z+1.5);camera.position.set(s0.x+1.2,s0.y+.6,s0.z+7.2);cam.look.copy(hero.position);}

window.__introAt=t=>{introT=0;hero.visible=true;introS=performance.now()-t*1000;};
function skipIntro(){introS=performance.now()-INTRO*1000+600;if(cur<0)go(0);}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;const T=now/1000;
  if(!renderer)return;applyTheme(dt);
  // tự hạ độ phân giải nếu máy yếu (giữ khung hình đều)
  if(raw<.2){if(raw>.024)slowAcc+=raw;else slowAcc=Math.max(0,slowAcc-raw*.5);if(slowAcc>1.2&&PR>.75){PR=Math.max(.75,PR-.2);size();slowAcc=0;}}
  // máy quay
  if(introT>=0){introT=(now-introS)/1000;const u=Math.min(introT/INTRO,1);const s0=station(0);
    bigGrain.rotation.y=T*.9;sprout.rotation.y=Math.sin(T*.8)*.4;const grow=Math.max(0,Math.min(1,(introT-.9)/1.7));sprout.scale.setScalar(.001+ease(grow)*.9);L1.scale.setScalar(Math.max(.001,ease(Math.max(0,grow*1.6-.5))));L2.scale.setScalar(Math.max(.001,ease(Math.max(0,grow*1.6-.7))));stem.geometry.setDrawRange(0,Math.floor(stem.geometry.index.count*ease(grow)));
    const pull=ease(Math.max(0,Math.min(1,(introT-2.4)/2.2)));
    camera.position.set(s0.x+1.2*(1-pull),s0.y+1.6-1.35*pull,s0.z+9.6+.4*pull);
    hero.scale.setScalar(1-pull*.82);hero.position.lerpVectors(H0.set(s0.x+1.2,s0.y+.2,s0.z+1.5),H1.set(s0.x-5.5,s0.y+3.6,s0.z-6),pull);
    bigGrain.material.opacity=leafMat.opacity=Math.max(0,1-Math.max(0,(introT-2.5)/.6));
    cam.look.lerpVectors(tL.copy(hero.position).add(UP13),s0,pull);camera.lookAt(cam.look);
    if(introT>=3.1&&cur<0){cur=-1;go(0);} if(introT>3.2)hero.visible=false;if(u>=1){introT=-1;hero.visible=false;cam.snap();}
  }else{tP.copy(cam.to);tL.copy(cam.lookT);
    if(started){tP.x+=Math.sin(T*.23)*.28+(mx-.5)*.5;tP.y+=Math.cos(T*.19)*.16-(my-.5)*.3;tL.x+=(mx-.5)*.4;tL.y-=(my-.5)*.25;}
    spring(cam.mid,cam.mv,tP,4.2,dt);spring(cam.pos,cam.vel,cam.mid,4.2,dt);spring(cam.lmid,cam.lmv,tL,4.6,dt);spring(cam.look,cam.lvel,cam.lmid,4.6,dt);
    cam.panK+=(cam.panT-cam.panK)*Math.min(1,dt*3);
    const vz=Math.max(-1,Math.min(1,cam.vel.z/15)),sp=Math.min(1,cam.vel.length()/15);
    camera.position.copy(cam.pos);camera.position.x+=-vz*(1.3+cam.panK*2)*.9;camera.position.y+=sp*(.65-cam.panK*.45);
    camera.lookAt(cam.look);cam.roll+=((vz*(.045+cam.panK*.045))-cam.roll)*Math.min(1,dt*6);camera.rotateZ(cam.roll);}
  // lấy nét theo điểm nhìn; khi bay thì nét trôi xa, tiền cảnh nhòe mạnh hơn
  const fd=camera.position.distanceTo(cam.look);focusS+=(fd-focusS)*Math.min(1,dt*5);const spd=Math.min(1,cam.vel.length()/15);
  dmat.uniforms.focus.value=focusS;dmat.uniforms.camZ.value=camera.position.z;dmat.uniforms.off.value+=dt*DRIFT*.8;dmat.uniforms.scale.value=innerHeight*PR/2;
  if(dof){const u=dof.q.material.uniforms;u.focus.value=focusS;u.maxR.value=(MOB?5:7.5)*PR*(1+spd*.7);u.farR.value=15+spd*6;}
  const cz=camera.position.z;
  stageUpdate(dt,T,cz);
  // lộ trình mọc dần khi tới chương 04
  const want=0;tlGrow+=(want-tlGrow)*Math.min(1,dt*(want?.9:2.5));
  tube.geometry.setDrawRange(0,Math.floor(tubeMax*Math.min(1,tlGrow*1.05)/3)*3);nodes.forEach((m,k)=>{const s=Math.max(0,Math.min(1,(tlGrow-k*.18)*3));m.scale.setScalar(s*(1+Math.sin(T*2.4+k)*.08));});
  if(dof&&dof.rt){renderer.setRenderTarget(dof.rt);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.clear();renderer.render(dof.qs,dof.qc);}
  else{renderer.clear();renderer.render(scene,camera);}
  renderer.render(fx,camera);
}
if(renderer){renderer.autoClear=false;renderer.setClearColor(0x000000,0);}
requestAnimationFrame(frame);

/* ---------- tải ảnh rồi bắt đầu ---------- */
const urls=[...new Set($$('#stage img').map(i=>i.getAttribute('src')))];let got=0;
const bar=$('#intro .bar i');
const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
Promise.all(urls.map(u=>new Promise(r=>{const im=new Image();im.onload=im.onerror=()=>{got++;bar.style.width=(got/urls.length*100)+'%';r();};im.src=u;})))
  .then(()=>Promise.all($$('#stage img').map(i=>i.decode?i.decode().catch(()=>{}):0)))
  .then(async()=>{for(const s of slides){if(started)break;if(s.classList.contains('on'))continue;s.classList.add('warm');await raf();s.classList.remove('warm');}})
  .then(()=>$('#intro').classList.add('ready'));
setTimeout(()=>$('#intro').classList.add('ready'),6000);
function start(){if(started)return;started=true;t0=performance.now();$('#intro').classList.add('gone');
  const h=+(location.hash.match(/^#s(\d+)$/)||[])[1];
  if(h&&h>1){cur=-1;go(h-1,true);camera.position.copy(cam.to);cam.look.copy(cam.lookT);cam.snap();}
  else if(renderer)playIntro();else go(0);}
$('#intro button').addEventListener('click',e=>{e.stopPropagation();fs();start();});
addEventListener('hashchange',()=>{const h=+(location.hash.match(/^#s(\d+)$/)||[])[1];if(started&&h&&!PRES)go(h-1);});
/* ---------- cửa sổ người nói (?presenter): slide hiện tại, nhịp/slide kế, ghi chú, đồng hồ ---------- */
if(PRES){
  const P=document.createElement('div');P.id='pres';
  P.innerHTML='<div class="top"><b class="tm" title="Bấm để đặt lại">00:00</b><span class="gio"></span><span class="vt"></span></div><p class="lb"></p><div class="kc"><div class="m"></div></div><div class="nb"></div><div class="n"></div><div class="nut"><button data-a="p">◀ Lùi</button><button data-a="n">Tiếp ▶</button></div>';
  document.body.appendChild(P);
  const hd=document.createElement('div');hd.id='pres-hd';hd.innerHTML='<b>Cửa sổ người nói</b><span>Màn chính đi theo cửa sổ này · <kbd>←</kbd> <kbd>→</kbd> chuyển · bấm số giờ để đặt lại</span>';document.body.appendChild(hd);
  const tt=s=>(s.querySelector('h1,h2')?.innerText||'').replace(/\s+/g,' ').trim();
  pvFit=()=>{const box=P.querySelector('.kc');const m=box.querySelector('.m');m.style.transform=`scale(${box.clientWidth/1920})`;};
  const pad=x=>String(x).padStart(2,'0');
  window.__pres={upd(){if(cur<0)return;const s=slides[cur],bn=(s.dataset.bn||'').split('|');
    P.querySelector('.vt').innerHTML=soTrang()+(NB[cur]?` · nhịp ${bk}/${NB[cur]}`:'');
    P.querySelector('.nb').innerHTML=NB[cur]?[...Array(NB[cur]+1)].map((_,j)=>`<i class="${j<=bk?'x':''}${j===bk?' c':''}">${j?(bn[j-1]||'Nhịp '+j):'Vào slide'}</i>`).join(''):'';
    P.querySelector('.n').textContent=s.dataset.notes||'';
    const box=P.querySelector('.kc .m');box.innerHTML='';let src=null,k=0,lab='';
    if(bk<NB[cur]){src=s;k=bk+1;lab='Bấm tiếp: nhịp '+k+'/'+NB[cur]+(bn[k-1]?' · '+bn[k-1]:'');}
    else if(nb(1)!==cur&&nb(1)<N){src=slides[nb(1)];k=0;lab='Slide tiếp: '+tt(src);}else lab='Hết bài';
    P.querySelector('.lb').textContent=lab;
    if(src){const cl=src.cloneNode(true);cl.removeAttribute('id');cl.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));cl.classList.remove('on','out','back','pan','ob','op','q','notr');cl.querySelectorAll('.phong').forEach(x=>x.remove());box.appendChild(cl);apB(cl,k,src.id);}
    pvFit();}};
  P.querySelector('.tm').addEventListener('click',()=>{t0=performance.now();});
  P.querySelector('.nut').addEventListener('click',e=>{const b=e.target.closest('button');if(b)(b.dataset.a==='n'?next:prev)();});
  setInterval(()=>{const s=Math.floor((performance.now()-t0)/1000);P.querySelector('.tm').textContent=`${pad(Math.floor(s/60))}:${pad(s%60)}`;const d=new Date();P.querySelector('.gio').textContent=`${pad(d.getHours())}:${pad(d.getMinutes())}`;},500);
  started=true;t0=performance.now();$('#intro').classList.add('gone');fit();
  setTimeout(()=>{const h=+(location.hash.match(/^#s(\d+)$/)||[])[1]||1;go(h-1,true);bc&&bc.postMessage({t:'hoi'});},0);
}
}

/* ---------- cảnh 3D lúa chín (slide lua-chin): mặt trời lên, lúa trổ bông xanh -> vàng ----------
   màu lấy từ palette (#22361A #E0A040 #B8661A #F6EEDC #2E2114 #E2C98F), xanh lá = #22361A làm sáng */
const LC=(()=>{const wrap=document.getElementById('lc');if(!wrap)return null;
  const cv=wrap.querySelector('canvas'),g=cv.getContext('2d'),W=1920,H=1080,K=.75;cv.width=W*K;cv.height=H*K;
  const spr=document.createElement('canvas');spr.width=spr.height=32;{const q=spr.getContext('2d'),r=q.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(246,238,220,1)');r.addColorStop(.4,'rgba(246,238,220,.5)');r.addColorStop(1,'rgba(224,160,64,0)');q.fillStyle=r;q.fillRect(0,0,32,32);}
  const DG=[34,54,26],GR=[34*2.1,54*2.1,26*2.1],GO=[224,160,64],OR=[184,102,26],CR=[246,238,220],IN=[46,33,20],LN=[226,201,143];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
  const sm=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
  const hs=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
  const HY=H*.46,F=1150,CH=1.0,DZ=.46,ZMIN=1.5,ZMAX=15;
  const P=[];for(let i=0;i<80;i++)P.push({x:Math.random()*W,y:HY+Math.random()*(H-HY)*1.1,v:.15+Math.random()*.45,r:1+Math.random()*2.6,p:Math.random()*6.28});
  let raf=0,T0=0,stopT=0;
  const bgc=document.createElement('canvas');bgc.width=W/4;bgc.height=H/4;const b=bgc.getContext('2d');b.setTransform(.25,0,0,.25,0,0);
  const vg=document.createElement('canvas');vg.width=W/4;vg.height=H/4;{const q=vg.getContext('2d');q.setTransform(.25,0,0,.25,0,0);const r=q.createRadialGradient(W/2,H*.55,H*.35,W/2,H*.55,H*1.05);r.addColorStop(0,'rgba(46,33,20,0)');r.addColorStop(1,'rgba(46,33,20,.45)');q.fillStyle=r;q.fillRect(0,0,W,H);}
  function frame(now){const t=(now-T0)/1000;g.setTransform(K,0,0,K,0,0);
    const L=1-sm(.5,2.6,t),up=sm(.7,4.2,t),grow=.38+.62*sm(1,5,t),ripe=sm(4.3,8.6,t),head=sm(4.8,8.8,t),haze=sm(8.5,12,t)*.6,fx=sm(5.5,9,t);
    // lớp nền độ phân giải thấp: trời, quầng nắng, đất
    const top=mix(DG,mix(IN,OR,.22),up),hor=mix(mix(DG,GO,up),CR,haze*.45);
    let gr=b.createLinearGradient(0,0,0,HY);gr.addColorStop(0,rgb(top));gr.addColorStop(1,rgb(hor));b.fillStyle=gr;b.fillRect(0,0,W,HY+2);
    const sx=W*.62,sy=HY-(18+up*150),R=46+up*30;
    const gTop=mix(mix(DG,GO,.35*up),OR,ripe*.5),gBot=mix(DG,mix(IN,OR,.35),ripe*.8);
    gr=b.createLinearGradient(0,HY,0,H);gr.addColorStop(0,rgb(mix(gTop,hor,.45)));gr.addColorStop(1,rgb(gBot));b.fillStyle=gr;b.fillRect(0,HY,W,H-HY);
    if(up>0){gr=b.createRadialGradient(sx,sy,0,sx,sy,720*up+60);gr.addColorStop(0,rgb(mix(GO,CR,.6),.75*up));gr.addColorStop(.25,rgb(GO,.32*up));gr.addColorStop(1,rgb(GO,0));b.fillStyle=gr;b.fillRect(0,0,W,H);
      gr=b.createRadialGradient(sx,sy,0,sx,sy,W*.9);gr.addColorStop(0,rgb(CR,.14*up+.12*haze));gr.addColorStop(1,rgb(GO,0));b.globalCompositeOperation='lighter';b.fillStyle=gr;b.fillRect(0,0,W,H);b.globalCompositeOperation='source-over';}
    g.drawImage(bgc,0,0,W,H);
    // mặt trời
    g.save();g.beginPath();g.rect(0,0,W,HY);g.clip();g.translate(sx,sy);g.rotate(t*.02);
    for(let i=0;i<18;i++){const a=i/18*6.283,l=R+90+(i%3)*30+up*120;g.strokeStyle=rgb(GO,.55*L+.18*up);g.lineWidth=1.4+up*1.2;g.beginPath();g.moveTo(Math.cos(a)*(R+10),Math.sin(a)*(R+10));g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.stroke();}
    g.restore();
    g.save();g.beginPath();g.rect(0,0,W,HY);g.clip();g.fillStyle=rgb(mix(GO,CR,up*.55));g.beginPath();g.arc(sx,sy,R,0,6.283);g.fill();g.restore();
    g.strokeStyle=rgb(GO,.9*L+.2);g.lineWidth=2;g.beginPath();g.moveTo(0,HY);g.lineTo(W,HY);g.stroke();
    // luống xa
    const leafC=mix(mix(GR,mix(GO,OR,.2),ripe),GO,L);
    for(let z=ZMAX;z<70;z*=1.06){const y=HY+CH/z*F,f=sm(ZMAX,70,z);g.strokeStyle=rgb(mix(leafC,hor,.35+.6*f),.9);g.lineWidth=Math.max(1,.5/z*F*.12);g.beginPath();for(let x=0;x<=W;x+=48){const yy=y-Math.abs(Math.sin(x*.05+z+t*1.4))*(.25/z*F)*grow;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();}
    // cây lúa gần (vẽ xa -> gần)
    const cam=t*.32,r0=Math.floor(cam/DZ);g.lineCap='round';
    for(let k=Math.ceil((ZMAX-ZMIN)/DZ)+1;k>=0;k--){const Rr=r0+k,z=ZMIN+Rr*DZ-cam;if(z<.9||z>ZMAX)continue;
      const fog=sm(5,ZMAX,z)*.6,xm=z*.95,y0=HY+CH/z*F,ap=Math.min(1,(ZMAX-z)/1.2)*Math.min(1,(z-.9)/.5);
      for(let x=-xm,i=0;x<=xm;x+=.5,i++){const h1=hs(Rr,i),h2=hs(i,Rr+7),xx=x+(h1-.5)*.3,px=W/2+xx/z*F,py=y0+(h2-.5)*.08/z*F;
        const hh=(.5+.22*h1)*grow/z*F,sw=Math.sin(t*1.5+xx*.55+z*.7)*hh*(.05+.07*ripe),c=mix(mix(mix(GR,mix(GO,OR,.15+.2*h2),Math.min(1,ripe*(.85+.3*h1))),GO,L),hor,fog);
        g.strokeStyle=rgb(c,ap);g.lineWidth=Math.max(.8,.011/z*F*(1-.6*L));g.beginPath();
        for(let q=0;q<4;q++){const ln=(q-1.5)*.26+(h2-.5)*.2,top=hh*(.72+.28*hs(Rr+q,i));g.moveTo(px,py);g.quadraticCurveTo(px+ln*hh*.25+sw*.4,py-top*.6,px+ln*hh*.6+sw,py-top);}
        g.stroke();
        if(head>.02){const tx=px+sw*1.1,ty=py-hh*1.02,d=(h1<.5?-1:1),pl=hh*.32*head,c2=mix(mix(GR,mix(GO,CR,.25),ripe),GO,L);
          g.strokeStyle=rgb(mix(c2,hor,fog),ap);g.lineWidth=Math.max(.8,.014/z*F);g.beginPath();g.moveTo(px+sw*.8,py-hh*.7);g.quadraticCurveTo(tx,ty-pl*.3,tx+d*pl*.55,ty+pl*.45*ripe);g.stroke();
          if(z<6){g.fillStyle=rgb(mix(c2,CR,.15),ap);const gs=Math.max(1.2,.016/z*F);g.beginPath();for(let s=1;s<=6;s++){const u=s/7,bx=(1-u)*(1-u)*(px+sw*.8)+2*u*(1-u)*tx+u*u*(tx+d*pl*.55),by=(1-u)*(1-u)*(py-hh*.7)+2*u*(1-u)*(ty-pl*.3)+u*u*(ty+pl*.45*ripe);g.moveTo(bx+d*gs*.6+gs*1.3,by);g.ellipse(bx+d*gs*.6,by,gs*1.3,gs*.6,d*.6,0,6.283);}g.fill();}}
      }}
    // hương lúa: hạt sáng bay lên
    if(fx>0){g.globalCompositeOperation='lighter';for(const p of P){p.y-=p.v;p.x+=Math.sin(t+p.p)*.3;if(p.y<HY*.55){p.y=H+10;p.x=Math.random()*W;}
      g.globalAlpha=Math.max(0,fx*(.35+.35*Math.sin(t*2+p.p)));g.drawImage(spr,p.x-p.r*4,p.y-p.r*4,p.r*8,p.r*8);}
      g.globalAlpha=1;g.globalCompositeOperation='source-over';}
    g.drawImage(vg,0,0,W,H);
    raf=requestAnimationFrame(frame);}
  return{start(){clearTimeout(stopT);cancelAnimationFrame(raf);T0=performance.now();raf=requestAnimationFrame(frame);},
    stop(){clearTimeout(stopT);stopT=setTimeout(()=>cancelAnimationFrame(raf),1100);},
    at(s){cancelAnimationFrame(raf);T0=performance.now()-s*1000;frame(performance.now());cancelAnimationFrame(raf);}};})();
function lcSet(id){if(!LC)return;id==='lua-chin'?LC.start():LC.stop();}
window.__lc=LC;

;setInterval(()=>{document.querySelectorAll('.vd3 video').forEach(v=>{const c=v.closest('.vd3').querySelectorAll('.cap');c.forEach(e=>e.classList.toggle('on',v.currentTime>=+e.dataset.t0&&v.currentTime<+e.dataset.t1));});},200);

;(function(){const ua=navigator.userAgent;
window.__NOAUTO=/Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly/i.test(ua);
document.querySelectorAll('.vd3-khung').forEach(k=>{const v=k.querySelector('video'),b=k.querySelector('.vd3-play');if(!v)return;
 const st=()=>k.classList.toggle('dang-phat',!v.paused);['play','playing','pause','ended'].forEach(e=>v.addEventListener(e,st));st();
 v.addEventListener('ended',()=>{try{v.webkitExitFullscreen&&v.webkitDisplayingFullscreen&&v.webkitExitFullscreen()}catch(e){}});
 const tog=e=>{e.preventDefault();e.stopPropagation();if(v.paused){v.play().catch(()=>{})}else v.pause()};
 b&&b.addEventListener('click',tog);v.addEventListener('click',tog);});})();
