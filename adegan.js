'use strict';
// Pemutar adegan: membaca NASKAH, menata tokoh, menggerakkan kamera, dan menjalankan pilihan.
let AD=null; const BATAS_DIJAGA=21; // jumlah seluruh hati supaya warga menjaga booth di hari ke-18
const bolehBeli=(id,w)=>G.hari>=(w.mulai||1)&&(!w.butuh||G.ingat[w.butuh])&&!(id==='enok'&&G.ingat.ditolak&&!G.ingat.maaf&&G.hari<7);
const tertinggi=()=>['tini','dadang','enok','wulan'].sort((a,b)=>G.hati[b]-G.hati[a])[0];
const nomorBab=h=>h<=6?1:h<=12?2:3, sudahLihat=id=>G.lihat.includes(id);
function syarat(s){ return s.split('&').every(t=>{ t=t.trim(); const bukan=t[0]==='!'; if(bukan) t=t.slice(1); const m=t.match(/^(\w+)>=(\d+)$/), r=m?(m[1]==='uang'?G.uang:G.hati[m[1]])>=+m[2]:t==='siap'?!!AD.siap:t.startsWith('top_')?tertinggi()===t.slice(4):!!G.ingat[t]; return bukan?!r:r }) }
function jualLangsung(n,bagian=1){ for(let i=0;i<n;i++){ const k=menus().filter(k=>sisa(k)>0).sort((a,b)=>sisa(b)-sisa(a))[0]; if(!k) break; G.pots[k]--; uang(Math.round(harga(k)*bagian),'omzet'); if(i%2===0){ G.stat.orang++; G.orang++ } } }
function efek(teks){
  const e=teks.split(';').map(x=>x.trim().split(/\s+/)).filter(x=>x[0]), jual=e.some(x=>x[0]==='porsi')&&e.some(x=>x[0]==='uang'&&+x[1]>0);
  if(jual){ G.stat.orang++; G.orang++ }
  for(const [n,a,b] of e){
    if(n==='uang') uang(+a,jual&&+a>0?'omzet':'lain'); else if(n==='hati') hati(a,+b); else if(n==='ingat') G.ingat[a]=1;
    else if(n==='porsi') G.pots[a]=Math.max(0,(G.pots[a]||0)- +b);
    else if(n==='bayarpas'){ G.pots[a]=Math.max(0,(G.pots[a]||0)-1); uang(harga(a),'omzet'); G.stat.orang++; G.orang++ }
    else if(n==='box') G.gudang[a]=(G.gudang[a]||0)+ +b;
    else if(n==='buff'){ const h=+b===0?G.hari:+b===1?G.hari+1:+b; G.buff[a]=[h,h] }
    else if(n==='borongan') G.borongan={n:+a,plus:+b,hari:G.hari+1};
    else if(n==='bagi'){ G.stat.bagi=total(G.pots); reput(.1); G.menit=TUTUP }
    else if(n==='separuh') jualLangsung(8,.5);
    else if(n==='otomatis'){ jualLangsung(Math.ceil(perkiraan()*+a/100)); G.menit=TUTUP }
    else if(n==='bab') AD.bab=+a;
  }
}

// ---------- Panggung ----------
function pasangTempat(t){
  bongkarTempat(); const P=KAMPUNG_SAJA[t]||RUANGAN[t], kampung=!!KAMPUNG_SAJA[t]; Object.assign(AD,{t,P,dalam:!kampung&&!P.luar,sembunyi:[],mulai:0,n:0});
  const tutupi=o=>{ if(o&&o.visible){ o.visible=false; AD.sembunyi.push(o) } };
  if(kampung){ tutupi(naya); orangs.forEach(o=>tutupi(o.m)); kompor.forEach(o=>o.l&&tutupi(o.l.s)) }
  else { AD.ruang=bangunRuang(t); for(const o of layar.children) if(!o.isLight&&o!==langit&&o!==kam&&o!==hujanObj&&o!==AD.ruang) tutupi(o); AD.ruang.visible=true }
  const L=P.lampu===1?[0,2.35,.9]:P.lampu; if(L) lampu.position.set(...L);
  AD.kam={p:new T3.Vector3(...P.kam),l:new T3.Vector3(...P.lihat)}; AD.tuju={p:AD.kam.p.clone(),l:AD.kam.l.clone()};
}
function bongkarTempat(){
  if(!AD||!AD.t) return; for(const id in AD.orang) buang(AD.orang[id].m); AD.orang={}; AD.pamit.forEach(a=>buang(a.m)); AD.pamit=[]; AD.ekstra.forEach(buang); AD.ekstra=[];
  AD.sembunyi.forEach(o=>o.visible=true); if(AD.ruang){ AD.ruang.visible=false; AD.ruang=null } lampu.position.set(0,2.5,-.6); AD.t=null;
}
function masukTokoh(id,jalan){
  if(id==='tertinggi') id=tertinggi(); if(id==='arif'||AD.orang[id]) return; // Arif hanya lewat telepon
  const s=siapa(id), d=AD.P.tanda[id]||AD.P.tamu?.[AD.n++]||TANDA_LUAR[id]||[1.7,.3], m=orang3(id==='sari'&&!KAMPUNG_SAJA[AD.t]?{...s.rupa,celemek:0}:s.rupa,s.skala||1,true), a={id,m,x:d[0],z:d[1],ex:'biasa',f:rnd(0,6),kedip:rnd(1,4),g:0};
  if(d[3]==='baring'){ a.baring=1; m.rotation.x=-PI/2; m.position.set(-1.35,.4,-.34) } else m.position.set(d[0]+(jalan?(d[0]>=0?1.3:-1.3):0),d[2]||.02,d[1]);
  layar.add(m); AD.orang[id]=a; for(const q of Object.values(AD.orang)) q.hadap=hadapan(q); if(!jalan&&!a.baring) for(const q of Object.values(AD.orang)) if(!q.baring) q.m.rotation.y=q.hadap;
}
function ekstra(id){ // orang-orang di latar
  const T=(x,z,ry,o)=>{ const m=orang3(o); m.position.set(x,.02,z); m.rotation.y=ry; layar.add(m); AD.ekstra.push(m) };
  if(id==='p9') for(let i=0;i<5;i++) T(3.3+i*.75,3.1+(i%2)*.35,-2.2,{t:i%3?'jilbab':'ayah',k:KULIT[i%3],j:KAIN[(i+4)%KAIN.length],b:KAIN[(i*3)%KAIN.length],r:'#3b3f45',a:i%2?BAYI[i%4]:0});
  if(id==='s11') for(let i=0;i<2;i++) T(-2.75+i*.8,-.7,.5,{t:'jilbab',k:KULIT[i],j:KAIN[i+2],b:KAIN[i+5],a:BAYI[i]});
}
// Setiap tokoh menghadap lawan bicara, tetapi wajahnya tetap terlihat kamera
function hadapan(a){
  const k=AD.P.kam, L=Object.values(AD.orang).filter(q=>q!==a), c=[k[0]-a.x,k[2]-a.z], n=Math.hypot(...c)||1; let x=c[0]/n, z=c[1]/n;
  if(L.length){ const g=[L.reduce((s,q)=>s+q.x,0)/L.length-a.x,L.reduce((s,q)=>s+q.z,0)/L.length-a.z], l=Math.hypot(...g)||1; x+=g[0]/l*.62; z+=g[1]/l*.35 } return Math.atan2(x,z);
}
function keluarTokoh(id){ const a=AD.orang[id]; if(!a) return; delete AD.orang[id]; a.pergi=1; a.x+=a.x>=0?3.2:-3.2; AD.pamit.push(a) }
const sudutLebar=()=>{ AD.tuju.p.set(...AD.P.kam); AD.tuju.l.set(...AD.P.lihat) };
function sorot(id){
  const a=AD.orang[id]; if(!a) return sudutLebar(); if(a.baring){ AD.tuju.p.set(-.72,1.2,-.42); AD.tuju.l.set(-1.28,.36,-1.22); return }
  const s=a.m.dasar, h=new T3.Vector3(a.x,a.m.position.y+a.m.ky*s,a.z), k=AD.P.kam, d=new T3.Vector3(k[0]-h.x,0,k[2]-h.z).normalize(), j=(s<.9?1.3:1.5)*(LAYAR.w<LAYAR.h*1.5?1.25:1);
  AD.tuju.p.set(h.x+d.x*j,h.y+.06,h.z+d.z*j); AD.tuju.l.set(h.x,h.y-.17,h.z);
}
function gerakAdegan(dt){
  const f=1-Math.exp(-dt*4.5), K=AD.kam; K.p.lerp(AD.tuju.p,f); K.l.lerp(AD.tuju.l,f); kam.position.copy(K.p); kam.position.x+=Math.sin(T*.35)*.02; kam.position.y+=Math.sin(T*.5)*.008; kam.lookAt(K.l);
  for(const a of [...Object.values(AD.orang),...AD.pamit]){
    const p=a.m.position, bicara=AD.bicara===a.id&&T<AD.sampai;
    if(!a.baring){
      const dx=a.x-p.x, l=Math.abs(dx), jalan=l>.02; if(jalan){ p.x+=Math.sign(dx)*Math.min(l,dt*1.7); belok(a.m,dx>0?PI/2:-PI/2,dt) } else if(a.pergi){ AD.pamit=AD.pamit.filter(q=>q!==a); buang(a.m); continue } else belok(a.m,a.hadap,dt);
      langkah(a.m,T+a.f,jalan);
      if(!a.m.gendong&&!jalan){ a.g+=((bicara?.55+Math.sin(T*3.1+a.f)*.28:0)-a.g)*Math.min(1,dt*6); a.m.siku[1].rotation.x=-.28-a.g; a.m.tangan[1].rotation.x=-a.g*.32; const c=a.ex==='cemas'; a.m.siku[0].rotation.x=c?-1.15:-.28; a.m.siku[0].rotation.y=c?.5:0 }
    }
    a.kedip-=dt; const kedip=a.kedip<.13; if(a.kedip<0) a.kedip=rnd(1.8,5); a.m.wajah(a.ex,bicara?[.15,.8,.35,1,.5][Math.floor(T*8.5+a.f)%5]:0,kedip||(a.baring&&AD.tidur&&!bicara)?1:0);
  }
}

// ---------- Jalannya adegan ----------
const tulisan=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\(([^)]*)\)/g,'<i>$1</i>');
function adegan(id,selesai){
  simpan(); const N=NASKAH[id], hari=/^[skm]/.test(id)?Math.max(1,G.hari-1):G.hari, b={m0:1,p7:2,p13:3}[id]; panel=true; AD={id,N,selesai,orang:{},pamit:[],ekstra:[],tumpuk:[],sampai:0,menit:N.menit,tidur:id==='m17'||id==='p18'}; if(id==='p11') AD.siap=ambilTitipan();
  gelap(()=>{
    $('hud').hidden=true; pasangTempat(N.tempat); ekstra(id); AD.tumpuk=[{l:N.isi,i:0}]; const t=$('tirai'); t.hidden=false; t.className='panggung';
    t.innerHTML=`<div id="adegan"><div class="adAtas"><span>${/^[mps]\d/.test(id)?`Bab ${nomorBab(hari)}, hari `:'Hari '}${hari}<b>${jam(N.menit)}</b></span><button class="alt" id="adLewat">Lewati</button></div><div class="adBawah"><div class="adKotak" id="adIsi" role="status"></div></div></div>`;
    $('adegan').onclick=e=>{ if(!AD||AD.usai) return; const p=e.target.closest('[data-p]'); if(p) pilihAdegan(+p.dataset.p); else if(!AD.pilih) lanjutAdegan(!!e.target.closest('#adLewat')) };
    lanjutAdegan();
  },b?`<small>Bab ${b}</small>${BAB[b].n}`:'');
}
function berikut(){ while(AD.tumpuk.length){ const t=AD.tumpuk[AD.tumpuk.length-1]; if(t.i<t.l.length) return t; AD.tumpuk.pop() } return null }
function lanjutAdegan(lewati){
  for(;;){ const t=berikut(); if(!t) return akhirAdegan(); const n=t.l[t.i];
    if(n.j==='pilih') return tampilPilihan(n); t.i++;
    if(n.j==='masuk') n.o.forEach(o=>masukTokoh(o,!!AD.mulai)); else if(n.j==='keluar') n.o.forEach(keluarTokoh); else if(n.j==='efek') efek(n.e);
    else if(n.j==='tempat'){ pasangTempat(n.t); if(n.m){ AD.menit=n.m; const j=document.querySelector('.adAtas b'); if(j) j.textContent=jam(n.m) } }
    else if(n.j==='buku') G.catatan[n.o]=[...(G.catatan[n.o]||[]).filter(x=>x!==n.t),n.t];
    else if(n.j==='jika') AD.tumpuk.push({l:syarat(n.s)?n.ya:n.tidak,i:0});
    else { AD.mulai=1; if(n.j==='kabar') G.kabar=n.t; if(lewati) continue; tampil(n); const b=berikut(); if(b&&b.l[b.i].j==='pilih') tampilPilihan(b.l[b.i]); return } }
}
function tampil(n){
  const k=$('adIsi'), s=n.o&&siapa(n.o); let h='', ft=0; AD.bicara=null;
  if(n.j==='kata'){ const a=AD.orang[n.o]; for(const q of Object.values(AD.orang)) if(q!==a&&(q.ex==='senang'||q.ex==='kesal')) q.ex='biasa'; if(a){ a.ex=n.x||'biasa'; AD.bicara=n.o; AD.sampai=T+Math.max(.7,n.t.length*.05); sorot(n.o) } else { sudutLebar(); h=fotoTag(n.o,n.x||'biasa'); ft=1 } h+=`<div><h3>${s.n}</h3><p>${tulisan(n.t)}</p></div>`; bunyi([n.o==='naya'||n.o==='ujang'?620:s.rupa.t==='ayah'?210:330],'sine',.035) }
  else if(n.j==='wa'){ sudutLebar(); ft=1; h=`${fotoTag(n.o)}<div class="wa"><h3>${s.n}</h3><p>${tulisan(n.t)}</p></div>`; bunyi([880,1175],'sine',.05) }
  else { sudutLebar(); h=n.j==='kabar'?`<div><h3>Kabar malam</h3><p>${tulisan(n.t)}</p></div>`:`<p>${tulisan(n.t)}</p>` }
  k.className='adKotak '+n.j+(ft?' berfoto':''); k.innerHTML=h+'<span class="adLanjut">Ketuk untuk lanjut</span>';
}
function tampilPilihan(n){
  AD.pilih=n; const k=$('adIsi'), d=document.createElement('div'); k.querySelector('.adLanjut')?.remove(); if(!k.innerHTML) k.innerHTML='<p>Apa yang Bunda lakukan?</p>'; $('adLewat').hidden=true; d.className='adPilih';
  n.p.forEach((p,i)=>{ const b=document.createElement('button'), [o,m]=(p.s||'').split('>='), kunci=p.s&&!syarat(p.s)?(o==='uang'?'uang kurang':`butuh ${m} hati ${siapa(o).n}`):''; b.className='alt'; b.dataset.p=i; b.textContent=p.t+(kunci?` (${kunci})`:''); b.disabled=!!kunci; d.append(b) }); k.append(d); if(AD.orang[AD.bicara]) AD.tuju.l.y-=.13;
}
function pilihAdegan(i){
  const n=AD.pilih, p=n&&n.p[i], h0={...G.hati}; if(!p||(p.s&&!syarat(p.s))) return; AD.pilih=null; $('adLewat').hidden=false; berikut().i++; efek(p.e); const naik=Object.keys(G.hati).filter(k=>G.hati[k]>h0[k]).map(k=>siapa(k).n);
  if(naik.length){ const d=document.createElement('div'); d.className='adHati'; d.textContent='♥ '+naik.join(' dan '); $('adegan').append(d); setTimeout(()=>d.remove(),2200) } AD.tumpuk.push({l:p.isi,i:0}); bunyi([523,659]); lanjutAdegan();
}
function akhirAdegan(){
  if(AD.usai) return; AD.usai=1; G.lihat.push(AD.id); const {selesai,bab}=AD;
  gelap(()=>{ bongkarTempat(); AD=null; $('tirai').className=''; $('hud').hidden=false; tutup(); segar(); simpan(); if(bab) kartuBab(bab,selesai); else selesai() });
}
function kartuBab(n,f){ G.bab=n; simpan(); const B=BAB[n], t=Object.keys(B.tutup).find(k=>G.ingat[k]); buka(`<h2>Bab ${n} selesai: ${B.n}</h2>${t?`<p>${B.tutup[t]}</p>`:''}<p class="cat">${B.buka}</p><p>Tabungan sekolah Naya: ${rp(G.tabung)} dari ${rp(TABUNGAN)}.${n===1?' Menabung lewat HP, bagian Uang.':''}</p><button class="big" id="bLanjut">Lanjut</button>`); $('bLanjut').onclick=()=>{ tutup(); f() }; bunyi([523,659,784,1046]) }

// ---------- Cerita dalam sehari ----------
function ambilTitipan(){ const B=G.borongan; if(!B) return true; const n=Math.min(B.n,G.pots.bubur||0), pas=n>=B.n; if(n){ G.pots.bubur-=n; uang(n*harga('bubur')+(pas?B.plus:0),'omzet'); G.stat.orang++; G.orang++ } reput(pas?.2:-.1); G.borongan=0; return pas }
function acaraPagi(){ if(G.stat.bagi) return null; const a=(PAGI[G.hari]||[]).find(([id])=>!sudahLihat(id)); return a?(a[0]==='p3b'&&!adaSisa()?null:a):G.acara }
const pemeran=id=>{ const s=[], j=l=>l.forEach(n=>{ if(n.j==='masuk') s.push(...n.o); if(n.p) n.p.forEach(p=>j(p.isi)); if(n.ya){ j(n.ya); j(n.tidak) } }); j(NASKAH[id].isi); return s.map(o=>o==='enokb'?'enok':o) };
function kunjunganAda(d){ const o=new Set(); return KUNJUNGAN.filter(k=>{ const ok=!sudahLihat(k.id)&&d>=k.mulai&&!(k.tolak&&G.ingat.ditolak&&!G.ingat.maaf&&d<k.tolak)&&(!k.sesudah||sudahLihat(k.sesudah))&&(!k.syarat||G.ingat[k.syarat])&&!o.has(k.siapa); if(ok) o.add(k.siapa); return ok }) }
const barisHati=n=>`<div class="hati" role="img" aria-label="${Math.floor(n)} dari 5 hati">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 20 18" class="${n>=i?'y':''}"><path d="M10 18Q-3 9 1 3q4-5 9 1 5-6 9-1 4 6-9 15z"/></svg>`).join('')}</div>`;
function siang(){
  const d=G.hari-1, ke=()=>{ G.fase='malam'; G.menit=MALAM; simpan(); hariBaru() }, tetap=SIANG_TETAP[d]||(d===14&&G.ingat.mendatangi?'s14':0); if(tetap&&!sudahLihat(tetap)) return adegan(tetap,ke);
  const l=kunjunganAda(d).sort((a,b)=>G.hati[a.siapa]-G.hati[b.siapa]).slice(0,4); if(!l.length) return ke();
  const t=buka(`<h2>Siang ini mau ke mana?</h2><p>Waktunya cukup untuk satu kunjungan. Setiap kunjungan menambah satu hati.</p><div class="kunj">${l.map((k,i)=>`<button data-k="${i}">${fotoTag(k.siapa)}<b>${siapa(k.siapa).n}</b><span>${k.di}</span>${barisHati(G.hati[k.siapa])}</button>`).join('')}</div><button class="alt" id="kDiam">Istirahat di rumah</button>`,'panel lebar');
  t.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const k=l[+b.dataset.k]; tutup(); adegan(k.id,()=>{ hati(k.siapa,1); ke() }) }); $('kDiam').onclick=()=>{ tutup(); ke() };
}
function malamCerita(){ const id='m'+(G.hari-1), kabari=()=>G.kabar?kata(G.kabar):kata(pick(NAYA),'Naya'); if(NASKAH[id]&&id!=='m17'&&!sudahLihat(id)) adegan(id,kabari); else kabari() }
function pagiCerita(){
  const id={1:'p1a',17:'p17',18:'p18'}[G.hari]; if(!id||sudahLihat(id)) return kata(sapaPagi());
  if(id==='p18') G.ingat[total(G.hati)+(G.ingat.berbagi?1:0)>=BATAS_DIJAGA?'dijaga':'sendiri']=1;
  adegan(id,()=>{ if(G.menit===TUTUP){ G.fase='jual'; G.buka=true; hud() } else kata(sapaPagi()) });
}
