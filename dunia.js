'use strict';
// Dunia 3D: kampung, rumah, booth, warga, cahaya. Satuan meter, +z ke arah jalan. Butuh THREE r128 (global).
const T3 = THREE, PI = Math.PI;
const warna = c => new T3.Color(c).convertSRGBToLinear();
const G3 = {
  box:new T3.BoxGeometry(1,1,1), bola:new T3.SphereGeometry(1,20,14), tab:new T3.CylinderGeometry(1,1,1,18), ker:new T3.ConeGeometry(1,1,18),
  kasar:new T3.IcosahedronGeometry(1,1), senyum:new T3.TorusGeometry(.045,.011,6,10,PI),
  // atap pelana: lebar 1 (x), tinggi 1, panjang 1 (z), alas di y=0
  atap:(()=>{ const s=new T3.Shape(); s.moveTo(-.5,0); s.lineTo(.5,0); s.lineTo(0,1); s.closePath(); const g=new T3.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}); g.translate(0,0,-.5); return g })(),
};
function kotakBulat(w,h,d,r=.05){ const s=new T3.Shape(), x=w/2-r, y=h/2-r; s.absarc(x,y,r,0,PI/2); s.absarc(-x,y,r,PI/2,PI); s.absarc(-x,-y,r,PI,PI*1.5); s.absarc(x,-y,r,PI*1.5,PI*2); const g=new T3.ExtrudeGeometry(s,{depth:d-r,bevelEnabled:true,bevelSize:0,bevelThickness:r/2,bevelSegments:1,curveSegments:4}); g.translate(0,0,-(d-r)/2); return g }
const putar = (pts,n=20) => new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),n);

// Pembangun: banyak bentuk digabung jadi satu mesh berwarna supaya ringan di HP
class Bentuk {
  constructor(){ this.p=[]; this.n=[]; this.c=[]; this.o=new T3.Object3D() }
  add(g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){
    const o=this.o; o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.rotation.set(rx,ry,rz); o.updateMatrix();
    const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(o.matrix), P=q.attributes.position.array, N=q.attributes.normal.array, k=warna(c);
    for(let i=0;i<P.length;i++){ this.p.push(P[i]); this.n.push(N[i]) } for(let i=0;i<P.length/3;i++) this.c.push(k.r,k.g,k.b);
    return this;
  }
  mesh(opt={}){
    const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3)); g.setAttribute('color',new T3.Float32BufferAttribute(this.c,3));
    const m=new T3.Mesh(g,opt.mat||MAT); m.castShadow=opt.cast!==false; m.receiveShadow=true; return m;
  }
}
const MAT = new T3.MeshLambertMaterial({vertexColors:true});
const buang = o => { o.parent&&o.parent.remove(o); o.traverse(m=>{ if(m.geometry&&!m.isSprite) m.geometry.dispose(); if(m.material&&m.material.map&&m.material!==MAT) m.material.map.dispose() }) };

let renderer, layar, kam, matahari, langit, hemi, hujanObj, booth, benda, kotak=[], lampu, lampuDapur, IMG={};
const PLAYER = {x:0,z:-3,yaw:PI,pitch:-.12};

// ---------- Tekstur ----------
function kanvas(w,h,f){ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new T3.CanvasTexture(c); t.encoding=T3.sRGBEncoding; t.anisotropy=4; return t }
function lantai(dasar,titik,ulangx,ulangy,garis){
  const t=kanvas(256,256,(x,w,h)=>{ x.fillStyle=dasar; x.fillRect(0,0,w,h); for(let i=0;i<900;i++){ x.fillStyle=titik[i%titik.length]; x.globalAlpha=.35; const s=1+Math.random()*4; x.fillRect(Math.random()*w,Math.random()*h,s,s) } x.globalAlpha=1; garis&&garis(x,w,h) });
  t.wrapS=t.wrapT=T3.RepeatWrapping; t.repeat.set(ulangx,ulangy); return new T3.MeshLambertMaterial({map:t});
}
function bidang(w,d,mat,x,y,z){ const m=new T3.Mesh(new T3.PlaneGeometry(w,d),mat); m.rotation.x=-PI/2; m.position.set(x,y,z); m.receiveShadow=true; layar.add(m); return m }
const muat = src => new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src });
function pola(x,w,h){ x.fillStyle='#ffc928'; x.fillRect(0,0,w,h); x.fillStyle='#f7ab1488'; x.beginPath(); x.moveTo(0,h*.35); x.bezierCurveTo(w*.3,h*.05,w*.6,h*.6,w,h*.2); x.lineTo(w,h*.55); x.bezierCurveTo(w*.6,h*.9,w*.3,h*.35,0,h*.7); x.fill() }
const gambar=(x,i,a,b,c,d)=>{ if(i) x.drawImage(i,a,b,c,d) };
const papanAtas = () => kanvas(1024,200,(x,w,h)=>{ pola(x,w,h); x.fillStyle='#12b3a2'; x.beginPath(); x.moveTo(w*.55,h); x.bezierCurveTo(w*.6,h*.1,w*.75,h*.05,w,0); x.lineTo(w,h); x.fill(); gambar(x,IMG.logo,40,10,357,180); gambar(x,IMG.bubur,690,22,170,157); gambar(x,IMG.tim,840,52,130,120) });
const papanDepan = lv => kanvas(1024,512,(x,w,h)=>{ pola(x,w,h); x.fillStyle='#12b3a2'; x.beginPath(); x.moveTo(0,h*.72); x.quadraticCurveTo(w/2,h*.45,w,h*.72); x.lineTo(w,h); x.lineTo(0,h); x.fill(); gambar(x,IMG.logo,287,10,450,227); const m=Object.keys(MENU).filter(k=>MENU[k].lv<=lv); m.forEach((k,i)=>{ const s=m.length>4?142:170; gambar(x,IMG[k],w/2+(i-(m.length-1)/2)*(s+14)-s/2,h-205+Math.abs(i-(m.length-1)/2)*8,s,s*.925) }) });

// ---------- Balon & label ----------
function label(w,h,skala){ const c=document.createElement('canvas'); c.width=w; c.height=h; const t=new T3.CanvasTexture(c); t.encoding=T3.sRGBEncoding; const s=new T3.Sprite(new T3.SpriteMaterial({map:t,depthTest:false,transparent:true})); s.scale.set(skala,skala*h/w,1); s.renderOrder=5; return {s,gambar(f){ const x=c.getContext('2d'); x.clearRect(0,0,w,h); f(x,w,h); t.needsUpdate=true }} }
function bulat(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,8); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); x.fill() }
function balon(l,isi,sabar,nama){ l.gambar((x,w,h)=>{
  const lb=Math.max(isi.length*84+28,nama?190:0), a=(w-lb)/2; x.fillStyle='#fff'; bulat(x,a,4,lb,h-8,30);
  if(nama){ x.fillStyle='#0a5c54'; x.font='600 25px Fredoka, sans-serif'; x.textAlign='center'; x.fillText(nama,w/2,36) }
  isi.forEach((k,i)=>gambar(x,IMG[k],w/2+(i-(isi.length-1)/2)*84-40,nama?44:26,80,74));
  x.fillStyle='#dfe9e6'; x.fillRect(a+20,h-34,lb-40,13); x.fillStyle=sabar<.25?'#c22f22':sabar<.5?'#f7ab14':'#2f9e37'; x.fillRect(a+20,h-34,(lb-40)*sabar,13);
}) }

// ---------- Orang ----------
const gBadan=putar([[0,.2],[.3,.2],[.29,.3],[.23,.72],[.2,.95],[.12,1.1],[0,1.12]]), gKaos=putar([[0,.55],[.22,.55],[.22,.7],[.21,.95],[.12,1.1],[0,1.12]]), gTudung=putar([[0,.86],[.33,.84],[.3,.98],[.22,1.16],[.1,1.25],[0,1.25]]);
function orang3(o,kecil=1){ // o: t tipe, k kulit, j jilbab, b baju, r rok/celana, a selimut bayi
  const g=new T3.Group(), b=new Bentuk(), jil=o.t==='jilbab', per=jil||o.t==='nenek'||o.t==='anak', hz=.08;
  b.add(per?gBadan:gKaos,o.b); if(per) b.add(G3.tab,o.r||o.b,0,.3,0,.3,.2,.3); else b.add(G3.tab,o.r||'#2f3f63',0,.56,0,.215,.14,.18);
  b.add(G3.bola,o.k,0,1.33,hz,.235,.245,.235);
  if(jil){ b.add(G3.bola,o.j,0,1.355,-.03,.292,.3,.285).add(gTudung,o.j) }
  else { const r=o.t==='nenek'?'#eef1f1':'#2a2220'; b.add(G3.bola,r,0,1.39,-.02,.268,.245,.25).add(G3.tab,o.k,0,1.1,0,.08,.14,.08); if(o.t==='nenek') b.add(G3.bola,'#dfe3e4',0,1.66,-.1,.11); if(o.t==='anak') b.add(G3.bola,r,-.3,1.42,-.03,.12).add(G3.bola,r,.3,1.42,-.03,.12).add(G3.bola,'#ffc928',-.23,1.44,0,.05).add(G3.bola,'#ffc928',.23,1.44,0,.05) }
  for(const s of [-1,1]) b.add(G3.bola,'#241510',s*.085,1.345,.297,.027,.034,.018).add(G3.bola,'#e98a75',s*.14,1.27,.255,.036,.024,.02);
  b.add(G3.senyum,'#7a2b20',0,1.275,.305,1,.8,1,.15,0,PI);
  if(o.a) b.add(G3.bola,o.a,.06,.86,.27,.2,.17,.16).add(G3.bola,o.k,.17,1,.31,.125).add(G3.bola,'#241510',.135,1.01,.43,.014).add(G3.bola,'#241510',.215,1.01,.425,.014).add(G3.bola,'#2a2220',.17,1.115,.29,.05,.03,.05);
  if(o.celemek) b.add(kotakBulat(.34,.5,.05,.04),'#fff',0,.72,.2);
  g.add(b.mesh()); g.tangan=[]; g.kaki=[];
  for(const s of [-1,1]){
    const t=new Bentuk().add(G3.tab,o.t==='jilbab'?o.b:o.b,0,-.16,0,.06,.34,.06).add(G3.bola,o.k,0,-.36,0,.065).mesh(); t.position.set(s*.24,1.02,0); t.rotation.z=s*.16; g.add(t); g.tangan.push(t); if(o.a) t.rotation.x=-1.1;
    const k=new Bentuk().add(G3.tab,per?o.k:o.r||'#2f3f63',0,-.2,0,.08,.42,.08).add(G3.bola,'#5b4636',0,-.4,.05,.09,.06,.14).mesh(); k.position.set(s*.11,.45,0); g.add(k); g.kaki.push(k);
  }
  g.gendong=!!o.a; g.scale.setScalar(kecil); return g;
}
function langkah(g,t,jalan){ const s=jalan?Math.sin(t*9)*.55:0; g.kaki[0].rotation.x=s; g.kaki[1].rotation.x=-s; if(!g.gendong){ g.tangan[0].rotation.x=-s*.8; g.tangan[1].rotation.x=s*.8 } g.children[0].position.y=jalan?Math.abs(Math.sin(t*9))*.03:Math.sin(t*2)*.006 }

// ---------- Kendaraan & hewan ----------
function motor3(c='#2f9e37',kurir){ const g=new T3.Group(), b=new Bentuk(); for(const z of [-.62,.62]) b.add(G3.tab,'#23282a',0,.28,z,.28,.1,.28,0,0,PI/2).add(G3.tab,'#cfd6d8',0,.28,z,.13,.115,.13,0,0,PI/2);
  b.add(kotakBulat(.3,.3,.95,.1),c,0,.55,-.1).add(kotakBulat(.34,.56,.14,.06),c,0,.68,.46,1,1,1,-.25).add(kotakBulat(.28,.12,.68,.05),'#23282a',0,.78,-.22).add(G3.tab,'#23282a',0,1.05,.4,.025,.62,.025,0,0,PI/2).add(G3.bola,'#fff6c8',0,.95,.5,.09); if(kurir) b.add(kotakBulat(.62,.5,.5,.05),'#ee6c0c',0,1.12,-.62).add(G3.box,'#fff',0,1.12,-.88,.36,.2,.01);
  g.add(b.mesh()); const p=orang3({t:'ayah',k:'#e3a878',b:c,r:'#2f3f63'}); p.position.set(0,.2,-.12); p.kaki.forEach(k=>k.rotation.x=-1.1); p.tangan.forEach(k=>k.rotation.x=-1.15); p.add(new Bentuk().add(G3.bola,c,0,1.4,-.01,.29,.27,.28).mesh()); g.add(p); return g }
function ayam3(c){ const b=new Bentuk().add(G3.bola,c,0,.2,0,.13,.12,.18).add(G3.bola,c,0,.36,.13,.075).add(G3.ker,'#ee6c0c',0,.35,.23,.025,.08,.025,PI/2).add(G3.bola,'#c22f22',0,.44,.13,.02,.04,.045).add(G3.ker,c,0,.3,-.2,.08,.2,.06,-.9); for(const s of [-1,1]) b.add(G3.tab,'#ee9a2c',s*.05,.05,0,.012,.12,.012).add(G3.bola,'#241510',s*.055,.38,.18,.013); return b.mesh() }
const LABEL_BOX={};
function kardus3(k){ const m=MENU[k], g=new T3.Group(); g.add(new Bentuk().add(kotakBulat(.5,.36,.4,.02),m.c,0,.18,0).add(G3.box,'#fff',0,.362,0,.1,.006,.41).mesh());
  LABEL_BOX[k]??=kanvas(256,180,(x,w,h)=>{ x.fillStyle='#fff'; x.fillRect(0,0,w,h); gambar(x,IMG.logo,48,2,160,81); x.fillStyle='#12332f'; x.textAlign='center'; x.font='600 38px Fredoka, sans-serif'; x.fillText(m.n,w/2,118,236); x.fillStyle=m.c; x.fillRect(0,136,w,44); x.fillStyle='#fff'; x.font='600 28px Fredoka, sans-serif'; x.fillText(`isi ${PAK} porsi`,w/2,168) });
  for(const s of [1,-1]){ const p=new T3.Mesh(new T3.PlaneGeometry(.41,.288),new T3.MeshLambertMaterial({map:LABEL_BOX[k]})); p.position.set(0,.18,s*.2045); if(s<0) p.rotation.y=PI; g.add(p) } return g }
function panci3(k,isi=true){ const m=MENU[k], b=new Bentuk().add(putar([[0,0],[.15,0],[.17,.03],[.175,.2],[.185,.21],[.16,.21],[.155,.06]]),m.c).add(G3.box,'#23302e',-.2,.15,0,.07,.03,.06).add(G3.box,'#23302e',.2,.15,0,.07,.03,.06); if(isi) b.add(G3.tab,m.isi,0,.175,0,.158,.02,.158).add(G3.bola,m.isi,.03,.18,.02,.09,.025,.07); return b.mesh() }

// ---------- Kampung ----------
const halang=(x1,x2,z1,z2)=>kotak.push([x1,x2,z1,z2]);
function rumah(b,x,z,ry,dinding,atap,w=8,d=6){
  const c=Math.cos(ry), s=Math.sin(ry), A=(g,col,px,py,pz,sx,sy,sz,rx=0,rz=0)=>b.add(g,col,x+px*c+pz*s,py,z-px*s+pz*c,sx,sy,sz,rx,ry,rz), f=d/2;
  A(G3.box,'#b9b2a4',0,.1,0,w+.3,.2,d+.3); A(G3.box,dinding,0,1.5,0,w,2.7,d); A(G3.box,'#fff',0,.45,0,w+.04,.5,d+.04);
  A(G3.atap,atap,0,2.8,0,w+1.5,2,d+1.4); A(G3.box,'#fff',0,2.82,0,w+1.55,.1,d+1.45);
  A(G3.box,'#6d3f22',0,1.2,f+.02,1.1,2.1,.08); A(G3.bola,'#ffc928',.4,1.15,f+.08,.05,.05,.05);
  for(const q of [-1,1]){ A(G3.box,'#fff',q*w*.3,1.6,f+.02,1.6,1.25,.08); A(G3.box,'#7cc9dd',q*w*.3-.37,1.6,f+.05,.64,1.05,.08); A(G3.box,'#a7dfec',q*w*.3+.37,1.6,f+.05,.64,1.05,.08) }
}
function pohon(b,x,z,s,c='#3c9a40'){ b.add(G3.tab,'#8a5a34',x,s*.8,z,.13*s,1.7*s,.13*s); [[0,2.4,0,1],[.6,2,.2,.72],[-.55,2.05,-.2,.76],[.1,2.05,-.6,.68],[-.1,1.95,.6,.66],[.15,3,.05,.62]].forEach(([a,y,d,r],i)=>b.add(G3.kasar,i%2?c:new T3.Color(c).multiplyScalar(i===5?1.25:.88).getStyle(),x+a*s,y*s,z+d*s,r*s,r*s*.9,r*s,i,i*2)) }
function kelapa(b,x,z,s){ for(let i=0;i<8;i++) b.add(G3.tab,i%2?'#9a6b43':'#8b5f3a',x+i*i*.012*s,(i+.5)*.62*s,z,(.15-.007*i)*s,.64*s,(.15-.007*i)*s); const X=x+.75*s,Y=5*s; for(let i=0;i<9;i++){ const a=i*PI*2/9; b.add(G3.bola,i%2?'#3f9a45':'#55b050',X+Math.cos(a)*.95*s,Y-.12*s,z+Math.sin(a)*.95*s,1.1*s,.05*s,.2*s,0,-a,-.35) } for(let i=0;i<4;i++) b.add(G3.bola,'#6f8f35',X+Math.cos(i*1.6)*.2*s,Y-.22*s,z+Math.sin(i*1.6)*.2*s,.14*s) }
function pisang(b,x,z,s){ b.add(G3.tab,'#a9b765',x,.7*s,z,.11*s,1.4*s,.11*s); for(let i=0;i<7;i++){ const a=i*PI*2/7; b.add(G3.bola,i%2?'#5cb84a':'#78c957',x+Math.cos(a)*.6*s,1.7*s,z+Math.sin(a)*.6*s,.8*s,.03*s,.2*s,0,-a,.5) } }
function pot(b,x,z,c='#e5588f'){ b.add(G3.tab,'#b8593a',x,.16,z,.17,.32,.17); for(let i=0;i<6;i++) b.add(G3.kasar,i%2?'#3c9a40':'#55b35a',x+Math.cos(i)*.12,.48+i%3*.09,z+Math.sin(i)*.12,.14); for(let i=0;i<4;i++) b.add(G3.bola,c,x+Math.cos(i*1.6)*.16,.6+i%2*.1,z+Math.sin(i*1.6)*.16,.05) }
function bangunKampung(){
  bidang(260,260,lantai('#7fc25a',['#6bb04a','#93d26c','#5fa342'],60,60),0,-.02,0);
  bidang(15,7.2,lantai('#e2cba6',['#d3b98f','#efdcbd'],5,2.4,(x,w,h)=>{ x.strokeStyle='#c7ad84'; x.lineWidth=3; x.strokeRect(0,0,w,h) }),0,.0,-1);
  bidang(200,2.4,lantai('#cfc7b8',['#bdb4a3','#ddd6c9'],90,1),0,.01,3.7);
  bidang(200,5,lantai('#6b7073',['#5d6265','#7b8184'],70,2),0,.015,7.4);
  const b=new Bentuk();
  for(let i=-24;i<25;i++) b.add(G3.box,'#f4f1e6',i*4,.022,7.4,1.6,.01,.12);
  rumah(b,0,-6.6,0,'#f6b26b','#c1432b',10,6);
  b.add(G3.box,'#a93a25',0,2.75,-2.6,10.6,.1,2.6,.12); for(const x of [-5,5]) b.add(G3.tab,'#fff',x,1.32,-1.5,.09,2.7,.09); halang(-5.2,5.2,-10,-3.5);
  // pagar depan, celah untuk booth dan gerbang
  const pagar=(x1,x2)=>{ for(let x=x1;x<=x2+.01;x+=.28) b.add(G3.box,'#fff',x,.42,1.2,.12,.84,.05).add(G3.ker,'#fff',x,.9,1.2,.075,.12,.04); b.add(G3.box,'#e9ecea',(x1+x2)/2,.28,1.16,x2-x1,.08,.04).add(G3.box,'#e9ecea',(x1+x2)/2,.62,1.16,x2-x1,.08,.04); halang(x1-.1,x2+.1,1.05,1.35) };
  pagar(-7.4,-1.75); pagar(1.75,3); pagar(5,7.4); for(const x of [3.05,4.95]) b.add(G3.box,'#f6b26b',x,.7,1.2,.26,1.4,.26).add(G3.box,'#c1432b',x,1.44,1.2,.36,.1,.36);
  halang(-7.7,-7.4,-10,1.3); halang(7.4,7.7,-10,1.3); for(const x of [-7.5,7.5]) for(let i=0;i<9;i++) b.add(G3.kasar,i%2?'#3c9a40':'#4fae4c',x,.45,-4+i*.62,.42,.5,.42,i);
  pot(b,-1.4,-3.1); pot(b,1.1,-3.1,'#ffc928'); pot(b,6.6,.5,'#fff'); pot(b,-6.7,.5); pot(b,5.6,-3,'#ee6c0c');
  // meja dapur & rak
  b.add(kotakBulat(3.1,.08,.8,.03),'#b9793f',-3.5,.86,-2.75); for(const x of [-4.9,-2.1]) for(const z of [-3.05,-2.45]) b.add(G3.box,'#8f5a2c',x,.42,z,.08,.84,.08); b.add(G3.box,'#a1682f',-3.5,.3,-2.75,2.8,.05,.6); halang(-5.1,-1.9,-3.3,-2.3);
  for(const y of [.12,.68,1.24]) b.add(kotakBulat(1.9,.06,.55,.02),'#b9793f',3.4,y,-3); for(const x of [2.5,4.3]) for(const z of [-3.22,-2.78]) b.add(G3.box,'#8f5a2c',x,.75,z,.07,1.5,.07); halang(2.4,4.4,-3.3,-2.65);
  b.add(G3.box,'#7a4a24',1.75,.3,-2.95,.5,.06,.4).add(G3.box,'#7a4a24',1.75,.14,-2.95,.4,.28,.3);
  // jemuran
  b.add(G3.tab,'#8a5a34',5.5,.8,-1.9,.035,1.6,.035).add(G3.tab,'#8a5a34',5.5,.8,.4,.035,1.6,.035).add(G3.tab,'#fff',5.5,1.5,-.75,.01,2.3,.01,PI/2); ['#ff8fb4','#8fd8ea','#ffd44d','#fff'].forEach((c,i)=>b.add(G3.box,c,5.5,1.24,-1.6+i*.52,.03,.5,.36));
  // tetangga
  rumah(b,-14,-5.5,0,'#9fd3c7','#8f4b2e'); rumah(b,14.5,-5.8,0,'#f7e08a','#2f7f8c'); rumah(b,-26,-6,0,'#f3c1b0','#a83a26'); rumah(b,27,-6,0,'#cfe3a4','#b14a2d');
  rumah(b,-9,15,PI,'#f2a7a0','#3e6d8a'); rumah(b,5,15.5,PI,'#bcd9ee','#b8452c'); rumah(b,19,15,PI,'#ffe0ae','#5b7f3a'); rumah(b,-23,15.5,PI,'#d8c5ea','#a5442c');
  for(const x of [-14,14.5,-26,27]) halang(x-4.2,x+4.2,-9,-2.3); halang(-60,60,10.6,20);
  // pos ronda & papan pengumuman
  b.add(G3.box,'#a1682f',-20,.5,1.6,2.6,.12,2).add(G3.box,'#8bbf6a',-20,1.1,.7,2.6,1.1,.1); for(const x of [-21.2,-18.8]) for(const z of [.75,2.45]) b.add(G3.box,'#8f5a2c',x,1.2,z,.1,2.4,.1); b.add(G3.atap,'#a83a26',-20,2.35,1.6,3.3,1,2.8); halang(-21.4,-18.6,.5,2.6);
  for(const x of [-10.9,-9.1]) b.add(G3.box,'#8f5a2c',x,.9,2.3,.1,1.8,.1); b.add(G3.box,'#0c8f82',-10,1.35,2.3,1.9,1.1,.08).add(G3.box,'#e8d3a6',-10,1.35,2.35,1.7,.9,.04).add(G3.atap,'#a83a26',-10,1.92,2.3,2.2,.3,.6); [[-10.5,1.45,'#fff',.35],[-10.05,1.3,'#ffd44d',.3],[-9.6,1.5,'#ff9cc0',.28]].forEach(([x,y,c,s])=>b.add(G3.box,c,x,y,2.38,s,s*1.3,.02)); halang(-11,-9,2.2,2.4);
  // pohon, sawah, gunung
  pohon(b,-9.3,-7,1.3); pohon(b,9.4,-8,1.5,'#4aa84e'); pohon(b,20.5,-4,1.2); pohon(b,-20,-6,1.4,'#55b35a'); pohon(b,-2,13,1.1); pohon(b,12,13.5,1.25,'#4aa84e'); pohon(b,-16,13,1.3); pohon(b,-33,2,1.4); pohon(b,34,2,1.5,'#55b35a');
  kelapa(b,-7,-11,1.35); kelapa(b,8,-12,1.5); kelapa(b,13,17,1.3); kelapa(b,-16,19,1.45); kelapa(b,31,-9,1.4); kelapa(b,-31,12,1.4); pisang(b,-6.6,-3.4,1.3); pisang(b,9.3,-2,1.4); pisang(b,-10.4,-2.6,1.2); pisang(b,25,10.8,1.3);
  for(let i=0;i<5;i++) for(let j=0;j<4;j++){ const x=-46+i*23, z=-22-j*9; b.add(G3.box,['#9fd46a','#86c653','#b9de7d','#74ba4b'][(i+j)%4],x,.05+j*.35,z,22,.3+j*.7,8.4) }
  for(let i=0;i<7;i++) for(let k=0;k<2;k++) b.add(G3.tab,'#6b7073',-45+i*15,2.6,k?11:-60,.08,k?5.2:.01,.08); for(let i=0;i<7;i++) b.add(G3.box,'#6b7073',-45+i*15,5,11,.08,.08,1.2);
  for(const z of [10.5,11.5]) b.add(G3.box,'#3b4245',0,5.05,z,92,.02,.02);
  layar.add(b.mesh({cast:true}));
  const g=new Bentuk(); [[-60,-95,46,30,'#7fb6b8'],[-15,-110,60,42,'#6fa9b4'],[45,-100,50,33,'#83bcb6'],[90,-80,40,24,'#94c8b4'],[-105,-75,42,26,'#94c8b4']].forEach(([x,z,r,h,c])=>g.add(new T3.ConeGeometry(1,1,40,1,true),c,x,h/2-3,z,r,h,r)); g.add(G3.bola,'#8fcfa0',-40,-6,-70,60,14,20).add(G3.bola,'#83c794',50,-7,-68,70,15,20).add(G3.bola,'#8fcfa0',0,-8,80,120,15,25); const gm=g.mesh({cast:false}); gm.receiveShadow=false; layar.add(gm);
}
// Booth pesaing di ujung jalan, muncul setelah hari ke-3
function bangunSaingan(){ const b=new Bentuk().add(kotakBulat(2,.95,.8,.04),'#8d9aa0',0,.48,0).add(G3.box,'#c9ced0',0,1,0,2.2,.08,1); for(const x of [-.95,.95]) b.add(G3.tab,'#c9ced0',x,1.5,0,.03,1.1,.03); for(let i=0;i<6;i++) b.add(G3.box,i%2?'#fff':'#5a6fae',-1+i*.4,2.1,0,.4,.07,1.3,.15); const m=b.mesh(); m.position.set(16,0,2.2); const s=new T3.Mesh(new T3.PlaneGeometry(1.8,.5),new T3.MeshLambertMaterial({map:kanvas(512,142,(x,w,h)=>{ x.fillStyle='#5a6fae'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='600 64px Fredoka, sans-serif'; x.textAlign='center'; x.fillText('Bubur Murah',w/2,92) })})); s.position.set(0,.6,.42); m.add(s); const p=orang3({t:'ayah',k:'#cf9163',b:'#5a6fae',r:'#3b3b40'}); p.position.z=-.7; m.add(p); return m }

// ---------- Booth ----------
function bangunBooth(lv){
  if(booth) buang(booth); booth=new T3.Group(); const b=new Bentuk(), W=2.9, z=1.2;
  b.add(kotakBulat(W,.9,.72,.03),'#dfe6e8',0,.47,z).add(kotakBulat(W+.2,.07,.95,.03),'#d5dfe3',0,.95,z).add(G3.box,'#b7c3c7',0,.5,z-.37,W-.2,.7,.02).add(G3.box,'#8fa0a5',0,.5,z-.385,.03,.7,.02);
  for(const x of [-1.42,1.42]) b.add(G3.box,'#e6ecee',x,1.6,z+.3,.07,1.3,.07);
  b.add(G3.box,'#dfe6e8',0,2.42,z+.3,W+.2,.62,.14).add(G3.box,'#8fa0a5',0,2.09,z+.3,W+.2,.05,.18);
  if(lv>1){ const c=['#e2453a','#ffc928','#2f9e37','#12b3a2','#ee6c0c']; for(let i=0;i<13;i++) b.add(G3.ker,c[i%5],-1.44+i*.24,1.98-Math.sin(i/12*PI)*.1,z+.33,.08,.18,.015,PI) }
  if(lv>2){ b.add(G3.tab,'#e6ecee',-2.25,1.5,z+.1,.04,3,.04); for(let i=0;i<8;i++) b.add(new T3.ConeGeometry(1,1,3,1,false,i*PI/4,PI/4),i%2?'#fff':'#2f9e37',-2.25,3,z+.1,1.35,.55,1.35); b.add(G3.box,'#8fa0a5',2.2,.05,z+.4,.8,.08,.3) }
  booth.add(b.mesh());
  const tempel=(w,h,map,x,y,zz,ry=0)=>{ const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshLambertMaterial({map})); m.position.set(x,y,zz); m.rotation.y=ry; m.receiveShadow=true; booth.add(m); return m };
  const at=papanAtas(); tempel(W+.1,.54,at,0,2.42,z+.375); tempel(W+.1,.54,at,0,2.42,z+.225,PI); tempel(W-.12,.8,papanDepan(lv),0,.47,z+.365);
  if(lv>2) tempel(.78,1.9,kanvas(256,620,(x,w,h)=>{ pola(x,w,h); x.fillStyle='#12b3a2'; bulat(x,16,170,w-32,h-190,24); gambar(x,IMG.logo,18,24,220,111); x.fillStyle='#fff'; x.font='600 38px Fredoka, sans-serif'; x.textAlign='center'; ['Bubur bayi','organik','untuk si kecil'].forEach((s,i)=>x.fillText(s,w/2,240+i*46)); gambar(x,IMG.bubur,38,390,180,166) }),2.2,1.05,z+.4);
  if(lv>1){ const k=new T3.Mesh(new T3.BoxGeometry(2.5,.34,.03),new T3.MeshLambertMaterial({color:0xcfeff5,transparent:true,opacity:.32})); k.position.set(0,1.16,z+.42); booth.add(k) }
  layar.add(booth);
}

// ---------- Langit & cahaya ----------
const WAKTU=[ // jam, atas, bawah, matahari, kuat matahari, kuat langit
  [5,'#3f5f8a','#f3b48a','#ffb27a',.5,.55],[6.5,'#6db4e0','#ffe2b8','#ffd9a0',.95,.72],[9,'#4fb4ea','#d6f1fb','#fff3dc',1.15,.8],[15,'#4fb0e6','#d9f0f7','#fff0d2',1.1,.78],[17,'#6a9fd0','#ffcf94','#ffbe7a',.95,.68],[18.3,'#3c4f86','#f08c6a','#ff9668',.45,.5],[18.9,'#131d42','#38406e','#8fa3e0',.16,.3],[24,'#101a3c','#28305a','#8fa3e0',.14,.28]];
function aturCahaya(menit,hujan){
  const j=menit/60; let i=0; while(i<WAKTU.length-2&&WAKTU[i+1][0]<j) i++; const a=WAKTU[i],b=WAKTU[i+1],f=Math.max(0,Math.min(1,(j-a[0])/(b[0]-a[0]))), L=(k,g)=>new T3.Color(a[k]).lerp(new T3.Color(b[k]),f).lerp(new T3.Color('#8fa3ad'),g);
  const h=hujan?.62:0, U=langit.material.uniforms; U.a.value.copy(L(1,h)); U.b.value.copy(L(2,h)); layar.fog.color.copy(L(2,h)).convertSRGBToLinear();
  matahari.color.copy(L(3,0)).convertSRGBToLinear(); matahari.intensity=(a[4]+(b[4]-a[4])*f)*(hujan?.45:1); hemi.intensity=(a[5]+(b[5]-a[5])*f+.14)*(hujan?.95:1);
  const s=Math.max(.12,Math.min(.88,(j-5)/14))*PI; matahari.position.set(Math.cos(s)*24,Math.sin(s)*22+4,15); const gelap=j>17.3||j<5.8; lampu.intensity=gelap?.6:0; lampuDapur.intensity=gelap?.85:0; hemi.color.set(j>18.5?0x9db2f0:0xe8f6ff); hujanObj.visible=hujan;
}
async function bangunDunia(cv){
  renderer=new T3.WebGLRenderer({canvas:cv,antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)); renderer.outputEncoding=T3.sRGBEncoding; renderer.shadowMap.enabled=true; renderer.shadowMap.type=T3.PCFSoftShadowMap;
  layar=new T3.Scene(); layar.fog=new T3.Fog(0xd6f1fb,45,190); kam=new T3.PerspectiveCamera(65,1,.05,400); kam.rotation.order='YXZ'; layar.add(kam);
  langit=new T3.Mesh(new T3.SphereGeometry(300,24,16),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T3.Color()},b:{value:new T3.Color()}},vertexShader:'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 a;uniform vec3 b;void main(){gl_FragColor=vec4(mix(b,a,pow(clamp(y*1.7,0.,1.),.7)),1.);}'})); layar.add(langit);
  hemi=new T3.HemisphereLight(0xe8f6ff,0xb59a72,.8); layar.add(hemi); matahari=new T3.DirectionalLight(0xffffff,1.1); matahari.castShadow=true; const S=matahari.shadow; S.mapSize.set(2048,2048); Object.assign(S.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70}); S.bias=-.0006; S.normalBias=.03; layar.add(matahari);
  lampu=new T3.PointLight(0xffc878,0,11,1.6); lampu.position.set(0,2.5,-.6); layar.add(lampu); lampuDapur=new T3.PointLight(0xffd9a0,0,8,1.5); lampuDapur.position.set(-3.4,2.5,-1.5); layar.add(lampuDapur);
  IMG.logo=await muat(LOGO); for(const k in MENU) IMG[k]=await muat('data:image/svg+xml,'+encodeURIComponent(cup(k)));
  try{ await Promise.race([document.fonts.load('600 40px Fredoka'),new Promise(r=>setTimeout(r,1500))]) }catch{}
  bangunKampung(); benda=new T3.Group(); layar.add(benda);
  const awan=new Bentuk(); [[-50,42,-120,9],[25,50,-130,11],[80,40,-95,8],[-95,46,-70,10],[60,48,110,11],[-40,44,120,10]].forEach(([x,y,z,s])=>[[0,0,1],[1.1,-.15,.75],[-1.1,-.2,.7],[.4,.45,.7]].forEach(([a,c,r])=>awan.add(G3.bola,'#ffffff',x+a*s,y+c*s,z,s*r,s*r*.55,s*r*.6))); const am=awan.mesh({cast:false,mat:new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,fog:false})}); am.receiveShadow=false; layar.add(am);
  const v=[]; for(let i=0;i<700;i++){ const x=Math.random()*24-12,y=Math.random()*9,z=Math.random()*24-12; v.push(x,y,z,x+.03,y+.35,z) } const hg=new T3.BufferGeometry(); hg.setAttribute('position',new T3.Float32BufferAttribute(v,3)); hujanObj=new T3.LineSegments(hg,new T3.LineBasicMaterial({color:0xdff1ff,transparent:true,opacity:.5})); hujanObj.frustumCulled=false; layar.add(hujanObj);
  ukuran(); addEventListener('resize',ukuran);
}
// Layar selalu mendatar: di HP yang dipegang tegak, seluruh tampilan diputar 90 derajat
const LAYAR={w:1,h:1,putar:false}, sentuh=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
function ukuran(){
  const q=document.getElementById('ukur').getBoundingClientRect(),W=Math.round(q.width)||innerWidth,H=Math.round(q.height)||innerHeight,a=document.getElementById('app'),p=sentuh&&H>W, w=p?H:W, h=p?W:H; Object.assign(LAYAR,{w,h,W,H,putar:p}); a.style.setProperty('--cq',w/100+'px'); a.style.setProperty('--lh',h+'px'); a.classList.toggle('sempit',w<=560);
  a.classList.toggle('putar',p); Object.assign(a.style,{width:w+'px',height:h+'px',transform:p?`translateX(${W}px) rotate(90deg)`:''}); document.documentElement.style.fontSize=16*Math.max(.72,Math.min(1.25,h/430,w/760))+'px';
  if(!renderer) return; renderer.setSize(w,h,false); kam.aspect=w/h; const v=54*PI/180, hz=58*PI/180; kam.fov=Math.max(v,2*Math.atan(Math.tan(hz/2)/kam.aspect))*180/PI; kam.updateProjectionMatrix();
}
// Safari sering terlambat melaporkan ukuran setelah HP diputar, jadi dicek berkala
function cekUkuran(){ const q=document.getElementById('ukur').getBoundingClientRect(); if(Math.round(q.width)!==LAYAR.W||Math.round(q.height)!==LAYAR.H) ukuran() }
const titikLayar=e=>LAYAR.putar?[e.clientY,LAYAR.W-e.clientX]:[e.clientX,e.clientY];
