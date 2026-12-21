'use strict';
// Tokoh 3D: tubuh, kain, wajah berekspresi, dan foto untuk layar HP. Dipakai pembeli dan pemeran cerita.
// rupa: t tipe (jilbab, ayah, nenek, anak, balita), k kulit, j jilbab, b baju, r rok/celana, a selimut bayi, u umur 0-1, g gemuk, h tinggi
//       kumis, jenggot, kcm (kacamata), helm, topi, jaket, celemek, lengan ('pendek'), rambut, botak
const MAT_O = new T3.MeshLambertMaterial({vertexColors:true});
const muluskan=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x) };
// Kain: cincin elips dengan lipatan yang makin dalam ke bawah. pts [y, jari-jari], pipih = tebal/lebar
function kain(pts,pipih=.7,lipat=0,dalam=0,a0=0,a1=PI*2,seg=28){
  const p=[], ix=[], n=pts.length, y0=pts[0][0], y1=pts[n-1][0];
  pts.forEach(([y,r],i)=>{ const f=1-(y-y0)/(y1-y0||1); for(let s=0;s<=seg;s++){ const a=a0+(a1-a0)*s/seg, q=r*(1+dalam*f*f*Math.cos(a*lipat+Math.sin(a*3)*1.4)); p.push(Math.sin(a)*q,y,Math.cos(a)*q*pipih); if(i&&s){ const A=(i-1)*(seg+1)+s-1,B=A+1,C=i*(seg+1)+s-1,D=C+1; ix.push(A,B,C,B,D,C) } } });
  const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(p,3)); g.setIndex(ix); g.computeVertexNormals();
  if(a1-a0>6){ const N=g.attributes.normal; for(let i=0;i<n;i++){ const A=i*(seg+1),B=A+seg; N.setXYZ(A,(N.getX(A)+N.getX(B))/2,(N.getY(A)+N.getY(B))/2,(N.getZ(A)+N.getZ(B))/2); N.setXYZ(B,N.getX(A),N.getY(A),N.getZ(A)) } } return g;
}
// Kepala: bola yang meruncing ke dagu; bagian muka terpisah supaya bisa diberi gambar wajah
function kepala(muka){
  const g=muka?new T3.SphereGeometry(1.004,22,20,PI/2-1.15,2.3,.55,2):new T3.SphereGeometry(1,26,20), P=g.attributes.position;
  for(let i=0;i<P.count;i++){ const y=P.getY(i), z=P.getZ(i), d=Math.max(0,-y), t=1-.27*d*d-.05*d, pipi=1+.035*Math.exp(-Math.pow((y+.18)/.25,2)); P.setX(i,P.getX(i)*t*pipi); P.setZ(i,z*(1-.13*d*d)+(z>0?.05*d:0)) } return g;
}
const G_KEPALA=kepala(false), G_MUKA=kepala(true), G_HALUS=new T3.SphereGeometry(1,16,12);
const G_GAMIS=kain([[.05,.265],[.2,.245],[.45,.212],[.7,.182],[.88,.16],[1.02,.168],[1.14,.176],[1.21,.166],[1.27,.12],[1.33,.06]],.72,9,.07);
const G_ROK=kain([[.05,.235],[.25,.225],[.5,.212],[.75,.2],[.9,.17]],.76,7,.05);
const G_KEBAYA=kain([[.66,.222],[.78,.205],[.92,.172],[1.05,.178],[1.16,.184],[1.23,.172],[1.29,.11],[1.32,.06]],.74,6,.03);
const G_BAJU=kain([[.7,.196],[.8,.186],[.95,.176],[1.08,.188],[1.18,.196],[1.245,.172],[1.295,.105],[1.33,.066]],.68,6,.025);
const G_KERUDUNG=kain([[.93,.236],[1,.236],[1.08,.226],[1.16,.204],[1.22,.17],[1.28,.132],[1.34,.112],[1.4,.106]],.84,7,.06);
const G_CELEMEK=kain([[.34,.236],[.5,.226],[.7,.202],[.88,.182],[1.02,.19],[1.12,.193]],.76,0,0,-1.02,1.02,14);
const G_LENGAN=putar([[0,.055],[.03,.05],[.052,.028],[.061,-.01],[.058,-.06],[.049,-.15],[.043,-.255],[0,-.265]],14), G_HASTA=putar([[0,.02],[.041,.008],[.04,-.08],[.031,-.2],[0,-.212]],12);
const G_PAHA=putar([[0,.03],[.088,.02],[.084,-.12],[.068,-.34],[.058,-.62],[0,-.625]],14), G_KAKI=kotakBulat(.09,.055,.2,.025);
const gelapkan=(c,f)=>'#'+new T3.Color(c).multiplyScalar(f).getHexString();
const KETIKA={senang:[.55,-.05,.2],cemas:[-.35,.5,-.55],kesal:[-.4,-.75,.45],sedih:[-.55,.28,-.7]}; // lengkung mulut, miring alis, tinggi alis

function gambarWajah(x,o,ex,mulut=0,kedip=0){ // x konteks kanvas 256x256
  const S=256, [my,al,tn]=KETIKA[ex]||[.42,0,.08], pria=o.t==='ayah', kecil=o.t==='anak'||o.t==='balita', u=o.u||0, garis=(w,c,a,...p)=>{ x.globalAlpha=a; x.strokeStyle=c; x.lineWidth=w; x.lineCap='round'; x.beginPath(); x.moveTo(p[0],p[1]); p.length>4?x.quadraticCurveTo(p[2],p[3],p[4],p[5]):x.lineTo(p[2],p[3]); x.stroke(); x.globalAlpha=1 };
  const kabut=(a,b,r,c,k,sy=1)=>{ x.save(); x.translate(a,b); x.scale(1,sy); const g=x.createRadialGradient(0,0,0,0,0,r); g.addColorStop(0,c); g.addColorStop(1,c.slice(0,7)+'00'); x.globalAlpha=k; x.fillStyle=g; x.fillRect(-r,-r,2*r,2*r); x.restore(); x.globalAlpha=1 };
  x.fillStyle=o.k; x.fillRect(0,0,S,S); const tua=gelapkan(o.k,.62), bibir=pria?'#a5604e':kecil?'#c96f63':'#b9525a';
  kabut(128,250,70,tua,.32,.5); kabut(80,166,34,'#d9604f',kecil?.34:pria?.14:.26); kabut(176,166,34,'#d9604f',kecil?.34:pria?.14:.26);
  const my0=122, dx=kecil?43:41, bes=kecil?1.22:1;
  for(const s of [-1,1]){ const cx=128+s*dx, cy=my0+(kecil?6:0);
    kabut(cx,cy-3,27,tua,.34,.8); if(ex==='sedih'||ex==='cemas'||u>.4) kabut(cx,cy+15,19,tua,.3,.45);
    const w=20*bes*(ex==='kesal'?.97:1), h=(kedip?0:11)*bes*(ex==='senang'?.74:ex==='cemas'?1.14:ex==='kesal'?.76:ex==='sedih'?.82:1)*(1-u*.22);
    if(h>1){ x.save(); x.beginPath(); x.moveTo(cx-w,cy+1); x.quadraticCurveTo(cx,cy-h*1.75,cx+w,cy); x.quadraticCurveTo(cx,cy+h*1.25,cx-w,cy+1); x.fillStyle='#fbf6f0'; x.fill(); x.clip();
      const iy=cy+(ex==='sedih'?2.5:0)-.6; x.fillStyle='#3b2217'; x.beginPath(); x.arc(cx,iy,10.2*bes,0,7); x.fill(); x.fillStyle='#6b3f26'; x.beginPath(); x.arc(cx,iy+1.6,7.4*bes,0,7); x.fill(); x.fillStyle='#140b08'; x.beginPath(); x.arc(cx,iy,4.9*bes,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(cx+2.6,iy-3.2,2.3*bes,0,7); x.fill(); x.fillStyle='#00000030'; x.fillRect(cx-w,cy-h*1.6,2*w,h*.75); x.restore();
      garis(pria?2.4:3.8,'#24140e',1,cx-w,cy+1,cx,cy-h*1.78,cx+w,cy); garis(1.3,tua,.7,cx-w*.8,cy+3,cx,cy+h*1.35,cx+w*.8,cy+3); if(!pria&&!kecil&&u<.5) garis(3,'#24140e',1,cx+s*w,cy,cx+s*(w+5),cy-5) ; garis(1.4,tua,.6,cx-w*.85,cy-h*1.1,cx,cy-h*2.4,cx+w*.85,cy-h*1.1) }
    else garis(3.4,'#24140e',1,cx-w,cy-1,cx,cy+(ex==='senang'?-7:7),cx+w,cy-1);
    const ay=cy-27+(kecil?-3:0)-tn*6, d=al*8, c=u>.7?'#b9b6b1':pria?'#251812':'#3a241a'; garis(pria?6.5:kecil?3.4:4.3,c,.92,cx-s*18,ay-d,cx,ay-6,cx+s*21,ay+d*.45+3);
    if(u>.3){ for(let i=0;i<3;i++) garis(1.3,tua,.5*u,cx+s*(w+3),cy+i*4-2,cx+s*(w+12),cy+i*7-6); garis(1.6,tua,.5*u,cx-w*.8,cy+13,cx,cy+20,cx+w*.8,cy+13) } }
  // hidung
  kabut(128,152,20,tua,.25,.7); garis(2,tua,.4,119,140,115,158,120,161); kabut(128,146,9,'#ffffff',.16,1.4); for(const s of [-1,1]) garis(3,gelapkan(o.k,.42),.65,128+s*6,161,128+s*9,162);
  if(ex==='kesal'){ garis(2,tua,.75,123,98,124,108); garis(2,tua,.75,133,98,132,108) }
  if(u>.3||ex==='cemas') for(let i=0;i<2;i++) garis(1.6,tua,Math.max(u*.6,ex==='cemas'?.35:0),92,76-i*10,128,72-i*10,164,76-i*10);
  if(u>.2||ex==='senang') for(const s of [-1,1]) garis(2,tua,Math.max(u*.6,.3),128+s*23,160,128+s*37,174,128+s*34,190);
  // mulut
  const b=kecil?17:21, y=kecil?191:194, c=my*13, buka=mulut*(ex==='senang'?15:10);
  if(buka>1||ex==='senang'){ const h=Math.max(buka,9); x.fillStyle='#5b1f1e'; x.beginPath(); x.moveTo(128-b,y-c*.55); x.quadraticCurveTo(128,y-c*.1-1,128+b,y-c*.55); x.quadraticCurveTo(128,y+h*1.5+c*.4,128-b,y-c*.55); x.fill(); x.save(); x.clip(); x.fillStyle='#fffaf2'; x.fillRect(128-b,y-c-2,2*b,ex==='senang'?h*.62+c*.55:4+c*.4); if(h>8){ x.fillStyle='#c65a58'; x.beginPath(); x.ellipse(128,y+h+3,b*.55,6,0,0,7); x.fill() } x.restore(); garis(3.4,bibir,1,128-b,y-c*.55,128,y-c*.1-3,128+b,y-c*.55); garis(4.4,bibir,1,128-b*.86,y,128,y+h*1.5+c*.4,128+b*.86,y) }
  else { x.fillStyle=bibir; x.beginPath(); x.moveTo(128-b,y-c*.5); x.quadraticCurveTo(128-7,y-8,128,y-5); x.quadraticCurveTo(128+7,y-8,128+b,y-c*.5); x.quadraticCurveTo(128,y+11+c*.7,128-b,y-c*.5); x.fill(); garis(1.8,'#5b2420',.85,128-b,y-c*.5,128,y+c*.75,128+b,y-c*.5); kabut(128,y+5,9,'#ffffff',.22,.4) }
  if(o.kumis){ for(let i=0;i<34;i++){ const q=(i/33*2-1)*25; garis(2.8,i%3?'#2a1b15':'#443028',.9,128+q*.86,176+Math.abs(q)*.13,128+q,186+Math.abs(q)*.2) } }
  if(o.jenggot){ x.globalAlpha=.32; x.fillStyle='#2a1b15'; for(let i=0;i<420;i++){ const a=(i*2.399)%6.283, r=Math.sqrt(i/420), px=128+Math.cos(a)*r*66, py=208+Math.sin(a)*r*36; if(Math.abs(px-128)<b+4&&py>y-12&&py<y+13) continue; x.fillRect(px,py,2,2.4) } x.globalAlpha=1 }
}
const MUKA_TETAP={};
function mukaTetap(o){ const key=[o.t,o.k,o.u||0,o.kumis?1:0,o.jenggot?1:0].join(); return MUKA_TETAP[key]??=new T3.MeshLambertMaterial({map:kanvas(256,256,x=>gambarWajah(x,o,'biasa'))}) }

function orang3(o,kecil=1,hidup=false){ // hidup: wajahnya sendiri, bisa berganti ekspresi
  const g=new T3.Group(), b=new Bentuk(), jil=o.t==='jilbab', pria=o.t==='ayah', nen=o.t==='nenek', anak=o.t==='anak'||o.t==='balita', gm=o.g||1, kb=anak?1.32:1.13, ky=anak?1.5:1.47, rb=o.rambut||(nen?'#d9d9d6':'#1d1512');
  const BB=(geo,c,...r)=>b.add(geo,c,0,0,0,gm,1,gm*(r[0]||1));
  if(jil){ BB(G_GAMIS,o.b); if(o.r) b.add(G_ROK,o.r,0,.02,0,gm*1.14,1.06,gm*1.12) } else if(nen||o.t==='anak'){ BB(G_ROK,o.r); BB(G_KEBAYA,o.b); if(nen) for(let i=0;i<26;i++){ const a=i*2.4, y=.12+(i*.137%.62), r=.24-(y*.04); b.add(G_HALUS,gelapkan(o.r,i%2?1.7:.55),Math.sin(a)*r*gm,y,Math.cos(a)*r*.77*gm,.018,.026,.008,0,a) } } else BB(G_BAJU,o.b);
  if(o.jaket) b.add(G3.box,gelapkan(o.b,.55),0,1.0,.137*gm,.012,.56,.01).add(G3.box,'#d9e3df',0,1.12,.136*gm,.3*gm,.03,.012).add(kain([[1.24,.1],[1.31,.095]],.8),gelapkan(o.b,.7),0,0,0,1.1,1,1.15);
  else if(pria){ b.add(kain([[1.25,.1],[1.3,.078]],.85),gelapkan(o.b,.78),0,.012,0,1.12,1,1.12); if(o.kemeja) for(let i=0;i<5;i++) b.add(G_HALUS,'#f4f1e8',0,.8+i*.1,.134*gm-(i>3?.012:0),.009,.009,.005) }
  if(o.motif) for(let i=0;i<30;i++){ const a=i*2.4, y=.8+(i*.171%.42), r=(jil?.186:.2)*gm; b.add(G_HALUS,o.motif,Math.sin(a)*r,y,Math.cos(a)*r*.72,.02,.022,.008,0,a) }
  b.add(G3.tab,gelapkan(o.k,.9),0,1.31,0,.052,.1,.052);
  // kepala
  const kx=.118*kb*(gm>1.08?1.06:1), kyy=.152*kb, kz=.134*kb; b.add(G_KEPALA,o.k,0,ky,.012,kx,kyy,kz).add(G_HALUS,gelapkan(o.k,1.03),0,ky-.026*kb,.012+kz*1.0,.0155*kb*(pria?1.2:1),.021*kb,.021*kb);
  if(jil){ b.add(G_HALUS,gelapkan(o.j,.62),0,ky+.014,-.006,kx*1.09,kyy*1.045,kz*.985).add(G_HALUS,o.j,0,ky+.016,-.024,kx*1.13,kyy*1.09,kz*1.04).add(G_KERUDUNG,o.j,0,.015,.004,Math.max(1,gm*.98),1,1.04*Math.max(1,gm*.98)) }
  else { for(const s of [-1,1]) b.add(G_HALUS,gelapkan(o.k,.95),s*kx*.98,ky-.012,-.004,.016*kb,.032*kb,.022*kb);
    if(nen){ b.add(G_HALUS,rb,0,ky+.03,-.026,kx*1.09,kyy*1.03,kz*1.02).add(G_HALUS,rb,0,ky+.02,-.18,.062).add(kain([[1.0,.215],[1.1,.212],[1.2,.18],[1.28,.13]],.86,7,.07),o.j||'#c9b79a',0,.01,0,gm,1,gm) }
    else if(o.t==='anak'){ b.add(G_HALUS,rb,0,ky+.032,-.022,kx*1.1,kyy*1.04,kz*1.03); for(const s of [-1,1]) b.add(G_HALUS,rb,s*kx*1.32,ky+.045,-.05,.052,.062,.05).add(G_HALUS,rb,s*kx*1.5,ky-.03,-.055,.036,.062,.036).add(G_HALUS,'#ffc928',s*kx*1.16,ky+.055,-.045,.03) ; for(let i=-2;i<3;i++) b.add(G_HALUS,rb,i*.034,ky+kyy*.62,.1+(2-Math.abs(i))*.009,.026,.042,.022,.5,0,i*.08) }
    else if(!o.helm&&!o.botak) b.add(G_HALUS,rb,0,ky+.04,-.024,kx*1.08,kyy*1.0,kz*1.0).add(G_HALUS,rb,.02,ky+kyy*.83,.045,kx*.72,.042,.075,.25,0,-.1); else if(o.botak) b.add(G_HALUS,rb,0,ky-.01,-.03,kx*1.06,kyy*.72,kz*.98);
    if(o.uban) for(const s of [-1,1]) b.add(G_HALUS,'#8f8b86',s*kx*.99,ky+.03,.02,.014,.045,.05) }
  if(o.helm) b.add(new T3.SphereGeometry(1,22,14,0,PI*2,0,1.62),o.helm,0,ky+.075,-.016,kx*1.3,kyy*1.0,kz*1.25).add(kain([[-.02,1],[.03,1.02]],1),gelapkan(o.helm,.5),0,ky+.075,-.016,kx*1.32,1,kz*1.27).add(G_HALUS,gelapkan(o.helm,.6),0,ky+.1,.115,kx*1.0,.014,.07);
  if(o.topi) b.add(new T3.SphereGeometry(1,20,10,0,PI*2,0,1.5),o.topi,0,ky+.05,-.01,kx*1.16,kyy*.98,kz*1.13).add(G_HALUS,gelapkan(o.topi,.8),0,ky+.062,.16,.1,.012,.085,.12);
  if(o.peci) b.add(G3.tab,'#17181c',0,ky+.12,-.012,kx*1.06,.1,kz*1.04);
  if(o.kcm) for(const s of [-1,1]) b.add(new T3.TorusGeometry(1,.09,6,20),'#2a2f33',s*.041*kb,ky+.004,.016+kz*.99,.03*kb,.026*kb,.03*kb).add(G3.box,'#2a2f33',s*kx*.86,ky+.012,.07,.006,.006,.13*kb); if(o.kcm) b.add(G3.box,'#2a2f33',0,ky+.008,.02+kz,.03,.006,.006);
  if(o.celemek){ b.add(G_CELEMEK,o.celemek===1?'#f3ead6':o.celemek,0,0,0,gm*1.03,1,gm*1.08).add(kotakBulat(.17,.12,.02,.02),gelapkan(o.celemek===1?'#f3ead6':o.celemek,.9),0,.66,.163*gm).add(G3.tab,'#2f9e37',0,.99,.148*gm,.036,.012,.036,PI/2); if(!jil) for(const s of [-1,1]) b.add(G3.box,'#f3ead6',s*.075,1.19,.145*gm,.02,.17,.012,-.25,0,s*.1) }
  if(o.a){ // bayi dalam gendongan kain
    b.add(G_HALUS,o.a,.045,1.0,.2*gm,.185,.125,.125,0,0,.32).add(G_HALUS,gelapkan(o.a,.9),-.03,.955,.215*gm,.13,.095,.115).add(kain([[.0,.2],[.05,.205]],.8),gelapkan(o.a,.93),0,1.05,.02,gm,1,gm,0,0,.72)
      .add(G_KEPALA,o.k,.135,1.1,.24*gm,.066,.07,.066).add(G_HALUS,'#1d1512',.138,1.125,.228*gm,.068,.055,.064); for(const s of [-1,1]) b.add(G_HALUS,'#1d120d',.135+s*.026,1.1,.24*gm+.0625,.0075,.0085,.005).add(G_HALUS,'#e58b78',.135+s*.04,1.075,.24*gm+.054,.013,.01,.005); b.add(G_HALUS,'#b5504a',.135,1.068,.24*gm+.0615,.011,.005,.004).add(G_HALUS,gelapkan(o.k,1.03),.135,1.087,.24*gm+.068,.007)
  }
  const badan=b.mesh({mat:MAT_O}); g.add(badan);
  const mk=new T3.Mesh(G_MUKA,hidup?new T3.MeshLambertMaterial():mukaTetap(o)); mk.position.set(0,ky,.012); mk.scale.set(kx,kyy,kz); mk.receiveShadow=true; mk.userData.tetap=1; badan.add(mk);
  if(hidup){ const c=document.createElement('canvas'); c.width=c.height=256; const t=new T3.CanvasTexture(c); t.encoding=T3.sRGBEncoding; t.anisotropy=4; mk.material.map=t; mk.material.needsUpdate=true; const x=c.getContext('2d'); let lama=''; g.wajah=(ex='biasa',m=0,k=0)=>{ const q=ex+m+k; if(q===lama) return; lama=q; gambarWajah(x,o,ex,m,k); t.needsUpdate=true }; g.wajah() }
  g.tangan=[]; g.kaki=[]; g.siku=[]; const lb=jil||nen?.138:.158, pend=o.lengan==='pendek'||(pria&&!o.jaket&&!o.panjang);
  for(const s of [-1,1]){
    const t=new T3.Group(), a=new Bentuk().add(G_LENGAN,o.b,0,0,0,1.16*gm,1,1.16*gm); if(jil) a.add(G_LENGAN,o.b,0,-.02,0,1.3,1,1.3); t.add(a.mesh({mat:MAT_O})); t.position.set(s*(lb*gm+.012),1.2,0); t.rotation.z=s*.16;
    const k=new T3.Group(), h=new Bentuk().add(G_HASTA,pend||o.t==='anak'?o.k:o.b,0,0,0,pend?1:1.18,1,pend?1:1.18).add(G_HALUS,o.k,0,-.248,.006,.026,.05,.034).add(G_HALUS,o.k,-s*.022,-.235,.022,.011,.026,.012,.4); if(o.tato&&s>0) for(let i=0;i<7;i++) h.add(G3.box,'#26333f',Math.sin(i)*.03,-.05-i*.018,.034,.02,.006,.006,0,0,i); k.add(h.mesh({mat:MAT_O})); k.position.y=-.25; k.rotation.x=-.28; t.add(k); g.add(t); g.tangan.push(t); g.siku.push(k); if(o.a){ t.rotation.x=-.42; k.rotation.x=-1.55; t.rotation.z=s*.02; k.rotation.y=-s*.55 }
    const l=new T3.Group(), q=new Bentuk(), rokpanjang=jil||nen||o.t==='anak'; if(rokpanjang) q.add(G3.tab,o.k,0,-.55,0,.04,.24,.04); else q.add(G_PAHA,o.r||'#2f3f63',0,0,0,gm,1,gm); q.add(G_KAKI,o.sandal===0?'#23282a':pria?'#3a2c22':gelapkan(o.b,.6),0,-.69,.045); l.add(q.mesh({mat:MAT_O})); l.position.set(s*.085*gm,.72,0); g.add(l); g.kaki.push(l);
  }
  g.gendong=!!o.a; g.rok=jil||nen||o.t==='anak'; g.ky=ky; g.dasar=kecil*(o.h||1); g.scale.setScalar(g.dasar); return g;
}
function langkah(g,t,jalan){ const s=jalan?Math.sin(t*8)*(g.rok?.24:.5):0; g.kaki[0].rotation.x=s; g.kaki[1].rotation.x=-s; if(!g.gendong){ g.tangan[0].rotation.x=-s*.75; g.tangan[1].rotation.x=s*.75; g.siku[0].rotation.x=-.28-Math.max(0,s)*.5; g.siku[1].rotation.x=-.28-Math.max(0,-s)*.5 } g.children[0].position.y=jalan?Math.abs(Math.sin(t*8))*.022:0; g.children[0].rotation.z=jalan?Math.sin(t*8)*.018:Math.sin(t*.9)*.008 }

// Foto tokoh untuk HP, kunjungan, dan percakapan jarak jauh
const FOTO={};
function foto(id,ex='biasa'){
  const key=id+ex; if(FOTO[key]) return FOTO[key]; const o=siapa(id).rupa, n=256, l=new T3.Scene(), m=orang3(o,1,true), k=new T3.PerspectiveCamera(30,1,.1,10), rt=new T3.WebGLRenderTarget(n,n); rt.texture.encoding=T3.sRGBEncoding; m.scale.setScalar(1); m.wajah(ex,ex==='senang'?.4:0); m.rotation.y=.22; l.add(m,new T3.HemisphereLight(0xffffff,0xc9b08a,.85)); const s=new T3.DirectionalLight(0xfff1dc,.75); s.position.set(-2,3,4); l.add(s); l.background=new T3.Color('#bfe3da').convertSRGBToLinear();
  k.position.set(0,m.ky-.03,1.32); k.lookAt(0,m.ky-.06,0); const sh=renderer.shadowMap.enabled; renderer.shadowMap.enabled=false; renderer.setRenderTarget(rt); renderer.render(l,k); const px=new Uint8Array(n*n*4); renderer.readRenderTargetPixels(rt,0,0,n,n,px); renderer.setRenderTarget(null); renderer.shadowMap.enabled=sh; rt.dispose(); buang(m);
  const c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d'), d=x.createImageData(n,n); for(let y=0;y<n;y++) d.data.set(px.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4); x.putImageData(d,0,0); return FOTO[key]=c.toDataURL('image/jpeg',.88);
}
const fotoTag=(id,ex)=>`<img class="foto" src="${foto(id,ex)}" alt="${siapa(id).n}">`;
