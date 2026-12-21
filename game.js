'use strict';
// Alur permainan: waktu, stok, pelanggan, cerita, HP, dan layar.
const $=i=>document.getElementById(i), rp=n=>(n<0?'-':'')+'Rp '+Math.abs(Math.round(n)).toLocaleString('id-ID'), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const KEY='nayzspot-life-v1', koma=x=>x.toFixed(1).replace('.',','), jam=m=>`${String(Math.floor(m/60)).padStart(2,'0')}.${String(Math.floor(m%60/5)*5).padStart(2,'0')}`;
const siapa=id=>WARGA[id]||TOKOH[id];
let G,mode='judul',panel=null,acts=[],orangs=[],kurir=null,T=0,kataT,ac,simpanT=0,naya,bunda,ayams=[],kompor=[],panciObj={},kardusObj=[],papanBuka,saingan,datangT=2,jeda=[],slot=[null,null,null],keranjang={},tabHp='belanja',motorLewat;
const baru=()=>({v:1,fase:'malam',hari:1,menit:MALAM,uang:100000,rep:3,level:1,orang:0,tabung:0,gudang:{},masak:[null,null,null],pots:{},tray:[],kirim:[],boxes:[],buka:false,hati:hati0(),temu:{},lihat:[],ingat:{},catatan:{},bab:0,kabar:'',buff:{},borongan:0,brosur:0,acara:null,hist:[],harga:Object.fromEntries(Object.entries(MENU).map(([k,m])=>[k,m.h])),hujan:false,stat:st0(),utang:0,mute:false,tamat:false,naya:0});
const hati0=()=>Object.fromEntries(Object.keys(WARGA).map(k=>[k,0]));
const st0=()=>({omzet:0,belanja:0,lain:0,orang:0,pergi:0});
const simpan=()=>{ if(AD) return; try{ localStorage.setItem(KEY,JSON.stringify(G)) }catch{} };
// Simpanan versi lama (jualan seharian) dibawa ke malam persiapan
function rapikan(s){ s=rapikanStok(s); if(s.lihat) return s;
  // Simpanan sebelum ada cerita: uang, level, tabungan, dan hati tetap; hari diulang dari 1 supaya ceritanya bisa diikuti
  const t=s.hati, h=Object.assign(hati0(),{tini:t.tini,dadang:t.dadang,enok:t.enok,wulan:t.wulan,wirya:t.hasan||0}); return Object.assign(baru(),{uang:s.uang,rep:s.rep,level:s.level,orang:s.orang,tabung:s.tabung,gudang:s.gudang,harga:s.harga,utang:s.utang||0,mute:s.mute,tamat:s.tamat,hati:h}) }
function rapikanStok(s){ for(const k of s.tray||[]) s.pots[k]=(s.pots[k]||0)+1; s.tray=[]; if(s.fase) return s;
  const isi=(o,k,n)=>o[k]=(o[k]||0)+n; for(const b of [...s.boxes,...s.kirim]) isi(s.gudang,b.k,b.n); if(s.hold) isi(s.hold.t==='panci'?s.pots:s.gudang,s.hold.k,s.hold.n); for(const c of s.masak) if(c) isi(s.pots,c.k,c.n);
  return Object.assign(s,{fase:'malam',menit:MALAM,buka:false,boxes:[],kirim:[],masak:[null,null,null],hold:undefined}) }
const muatSimpan=()=>{ try{ const s=JSON.parse(localStorage.getItem(KEY)); return s&&s.v===1?rapikan(s):null }catch{ return null } };
const menus=()=>Object.keys(MENU).filter(k=>MENU[k].lv<=G.level), nKompor=()=>G.level>1?3:2;
const berlaku=b=>{ const x=G.buff[b]; return !!x&&G.hari>=x[0]&&G.hari<=x[1] };
const harga=k=>berlaku('diskon')?Math.round(G.harga[k]*.8/500)*500:G.harga[k];
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
const uang=(n,jenis='lain')=>{ G.uang+=n; if(jenis==='omzet') G.stat.omzet+=n; else if(jenis==='belanja') G.stat.belanja-=n; else if(jenis==='lain') G.stat.lain+=n; hud() };
const reput=n=>{ G.rep=clamp(G.rep+n,1,5); hud() }, hati=(id,n)=>{ if(id in G.hati) G.hati[id]=clamp(G.hati[id]+n,0,5) };
const kata=(t,s)=>{ const k=$('kata'); k.textContent=t; if(s){ const b=document.createElement('b'); b.textContent=s+': '; k.prepend(b) } k.hidden=false; clearTimeout(kataT); kataT=setTimeout(()=>k.hidden=true,Math.max(2600,t.length*62)) };
function bunyi(n,type='triangle',v=.11){ if(G.mute) return; try{ ac??=new (window.AudioContext||window.webkitAudioContext)(); if(ac.state!=='running') ac.resume()?.catch?.(()=>{}); n.forEach((f,i)=>{ const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.08; o.type=type; o.frequency.value=f; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+.16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.18) }) }catch{} }

// ---------- Panel ----------
function buka(html,kelas='panel'){ panel=true; const t=$('tirai'); t.innerHTML=kelas?`<div class="${kelas}" role="dialog" aria-modal="true">${html}</div>`:html; t.hidden=false; (t.querySelector('.big:not(:disabled)')||t.querySelector('button'))?.focus({preventScroll:true}); return t }
function tutup(){ panel=null; $('tirai').hidden=true; $('tirai').innerHTML=''; hud(); $('cv').focus({preventScroll:true}) }
function bicara(id,teks,pilih){ // pilih: [[label, fungsi, terkunci]]
  const t=buka(`<div class="dlg">${fotoTag(id)}<div><h3></h3><p></p></div></div><div class="pilih"></div>`); t.querySelector('h3').textContent=siapa(id).n; t.querySelector('p').textContent=teks;
  t.querySelector('.pilih').append(...pilih.map(([l,f,kunci],i)=>{ const b=document.createElement('button'); b.className=pilih.length===1?'big':'alt'; b.textContent=l+(kunci?` (${kunci})`:''); b.disabled=!!kunci; b.onclick=()=>{ tutup(); f&&f() }; return b })); bunyi([440,520]);
}

// ---------- Orang berjalan ----------
function jalanOrang(rupa,x,z,tuju,laju=2.1){ const m=orang3(rupa); m.position.set(x,0,z); benda.add(m); const o={m,path:tuju.map(p=>[...p]),laju,f:rnd(0,6)}; orangs.push(o); return o }
function gerakOrang(dt){
  for(const o of [...orangs]){
    const t=o.path[0], p=o.m.position; let j=false;
    if(t){ const dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz), s=o.laju*dt; j=true; if(d<=s){ p.x=t[0]; p.z=t[1]; o.path.shift(); if(!o.path.length&&o.sampai){ const f=o.sampai; o.sampai=null; f(o) } } else { p.x+=dx/d*s; p.z+=dz/d*s; belok(o.m,Math.atan2(dx,dz),dt) } }
    else if(o.hadap!==undefined) belok(o.m,o.hadap,dt);
    langkah(o.m,T+o.f,j);
  }
}
const sudut=a=>Math.atan2(Math.sin(a),Math.cos(a)), belok=(m,a,dt)=>{ m.rotation.y+=sudut(a-m.rotation.y)*Math.min(1,dt*9) };
function hilang(o){ orangs=orangs.filter(x=>x!==o); acts=acts.filter(a=>a.o!==o); buang(o.m) }
function pulang(o){ const s=Math.random()<.5?-1:1; o.hadap=undefined; o.path=[[o.m.position.x+s*.4,3.9],[s*24,3.9]]; o.laju=2.5; o.sampai=hilang; if(o.l){ o.m.remove(o.l.s); o.l.s.material.map.dispose(); o.l=null } acts=acts.filter(a=>a.o!==o) }

// ---------- Pelanggan ----------
function ramai(){ const m=menus(), ws=m.reduce((s,k)=>s+MENU[k].w,0), mahal=m.reduce((s,k)=>s+harga(k)/MENU[k].h*MENU[k].w,0)/ws; return (.62+G.rep*.125)*(1+(G.level-1)*.26)*(G.hujan?.65:1)*clamp(1-1.4*(mahal-1),.35,1.4)*(berlaku('diskon')?1.12:1)*(berlaku('viral')?1.25:1)*(berlaku('viral2')?1.12:1)*(G.brosur===G.hari?1.25:1)*(G.hari<=AKHIR_NASKAH?RAMAI[G.hari]??1:1) }
const hitung=(a,k)=>a.filter(x=>x===k).length, antre=()=>slot.filter(o=>o&&o.isi&&o.sabar!==undefined), titipan=()=>G.borongan&&G.hari>=G.borongan.hari?G.borongan.n:0;
// Porsi yang masih bisa dijual: isi panci dikurangi pesanan yang sedang menunggu dan titipan Pak RT
const sisa=k=>Math.max(0,(G.pots[k]||0)+hitung(G.tray,k)-antre().reduce((a,o)=>a+hitung(o.isi,k),0)-(k==='bubur'?titipan():0)), adaSisa=()=>menus().some(k=>sisa(k)>0);
const JML=[[.5,.86],[.36,.76],[.27,.66]];
function pesan(w){ const r=Math.random(), [a,b]=JML[G.level-1], n=1+(r>a)+(r>b), o=[]; for(let i=0;i<n;i++){ const bb=menus().filter(k=>sisa(k)>hitung(o,k)).map(k=>[k,MENU[k].w*clamp(2-G.harga[k]/MENU[k].h,.3,1.4)*(w&&w.suka===k?3:1)]); if(!bb.length) break; let q=Math.random()*bb.reduce((a,x)=>a+x[1],0), k=bb[0][0]; for(const [x,v] of bb) if((q-=v)<=0){ k=x; break } o.push(k) } return o }
const perkiraan=()=>Math.max(6,Math.round((TUTUP-BUKA)*MENIT_JUAL/10.2*ramai()*(3-JML[G.level-1][0]-JML[G.level-1][1])*.95))+titipan();
function pelanggan(){
  const i=pick([0,1,2].filter(i=>!slot[i])); if(i===undefined) return;
  const ada=Object.keys(WARGA).filter(k=>!G.temu[k]&&bolehBeli(k,WARGA[k])&&!orangs.some(o=>o.id===k)), titip=G.bab>1?ada.filter(k=>G.hati[k]>=3):[], id=titip.length&&Math.random()<.7?pick(titip):ada.length&&Math.random()<.4?pick(ada):null, w=id&&WARGA[id], q=Math.random();
  const rupa=w?w.rupa:{t:q<.62?'jilbab':q<.84?'ayah':'nenek',k:pick(KULIT),j:pick(KAIN),b:pick(KAIN),r:q>=.62?pick(CELANA):0,g:rnd(.94,1.12),h:rnd(.96,1.04),kemeja:1,u:q>=.84?1:Math.random()<.3?.4:0,kumis:Math.random()<.3,a:Math.random()<.6?pick(BAYI):0};
  const sx=Math.random()<.5?-1:1, x=(i-1)*.95, o=jalanOrang(rupa,sx*17,3.9,[[x,3.9],[x,2.55]],2.3); o.id=id; o.slot=i; slot[i]=o;
  o.sampai=()=>{ o.hadap=PI; const isi=pesan(w); if(!isi.length){ slot[i]=null; kata('Sudah habis ya, Bun? Besok saya datang lebih pagi.',w?w.n:'Pembeli'); return pulang(o) } o.isi=isi; o.sabar=1; o.maks=(38+o.isi.length*5)*(w&&w.sabar||1)*(G.level>2?1.15:1)*(G.hari===1?1.6:1)*(berlaku('sabar')?1.2:1)*(berlaku('kesal')?.88:1); o.l=label(288,w?154:142,1.05); o.l.s.position.set(0,1.98,0); o.m.add(o.l.s); o.nama=w?w.n:''; balon(o.l,o.isi,1,o.nama); o.gb=10;
    aksi({o,y:1.3,p:o.m.position,b:[.75,1.5,.6],go:()=>pilihFokus(o)}); hud(); bunyi([392],'sine',.07) };
}
function urusPelanggan(dt){
  const ac=acaraPagi(); if(G.buka&&G.menit<TUTUP-4&&adaSisa()&&!(ac&&G.menit>=ac[1]-2)){ datangT-=dt*ramai(); if(datangT<=0&&slot.includes(null)){ datangT=rnd(6.5,14); pelanggan() } }
  for(const o of slot) if(o&&o.sabar!==undefined){ o.sabar-=dt/o.maks; const g=Math.ceil(o.sabar*10); if(g!==o.gb){ o.gb=g; balon(o.l,o.isi,Math.max(0,o.sabar),o.nama) } if(o.sabar<=0){ G.stat.pergi++; reput(-.08); if(o.id) G.temu[o.id]=1; kata(o.id?'Maaf Bun, saya duluan ya, keburu siang.':'Seorang pembeli pergi karena menunggu terlalu lama.',o.nama); bunyi([220,165],'sawtooth',.05); lepas(o) } }
}
function lepas(o){ slot[o.slot]=null; delete o.sabar; pulang(o) }
function kembalikan(){ for(const k of G.tray) G.pots[k]=(G.pots[k]||0)+1; G.tray=[] }
// Kemampuan "Diingat": kesukaan langganan langsung terisi
function ingatkan(){ const o=fokus, w=o&&o.id&&WARGA[o.id]; if(!w||!G.bab||G.hati[o.id]<2) return; let n=0; while(hitung(G.tray,w.suka)<hitung(o.isi,w.suka)&&G.pots[w.suka]>0){ G.pots[w.suka]--; G.tray.push(w.suka); n++ } if(n) kata(`Sudah hafal pesanan ${w.n}: ${MENU[w.suka].n.toLowerCase()} langsung terisi.`) }
function pilihFokus(o){ if(o===fokus) return; kembalikan(); fokus=o; ingatkan(); hud() }
function ambil(k){
  if(!fokus) return kata('Tunggu pembeli datang dulu.'); if(hitung(G.tray,k)>=hitung(fokus.isi,k)){ bunyi([200,180],'square',.04); return kata(hitung(fokus.isi,k)?`${MENU[k].n} untuk pesanan ini sudah cukup.`:`Pesanan ini tidak pakai ${MENU[k].n.toLowerCase()}.`) }
  if(!(G.pots[k]>0)) return kata(`${MENU[k].n} habis.`); G.pots[k]--; G.tray.push(k); bunyi([520+Object.keys(MENU).indexOf(k)*45]); segar();
}
function beri(o){
  if(G.tray.length!==o.isi.length) return;
  const h=o.isi.reduce((s,k)=>s+harga(k),0); G.tray=[]; o.cepat=o.sabar>.55; bunyi([659,784]);
  if(G.level>2&&Math.random()<.4){ kata('Bayar pakai QRIS ya, Bun.',o.nama||'Pembeli'); return lunas(o,h) }
  const lebih=[10000,20000,50000,100000].filter(x=>x>h); kembalian(o,h,Math.random()<.25?h:lebih[Math.random()<.65?0:1]||lebih[0]);
}
function kembalian(o,h,bayar){
  if(bayar===h){ kata(`Ini uangnya pas, ${rp(h)}.`,o.nama||'Pembeli'); return lunas(o,h) }
  let isi=[]; const P=[[500,'#7d8a8e'],[1000,'#6f8f3a'],[2000,'#5f6f78'],[5000,'#a8692b'],[10000,'#7a4f9c'],[20000,'#2c8052']];
  const t=buka(`<div class="dua"><div><h2>Hitung kembalian</h2><div class="bayar"><div>Belanja<b>${rp(h)}</b></div><div>Uang pembeli<b>${rp(bayar)}</b></div><div style="grid-column:1/-1">Kembalian di tangan<b id="kIsi">Rp 0</b></div></div>${G.hari===1&&G.stat.orang<3?`<p>Bantuan hari pertama: kembaliannya ${rp(bayar-h)}.</p>`:''}</div><div><div class="uang">${P.map(([n,c])=>`<button data-n="${n}" style="background:${c}">${n.toLocaleString('id-ID')}</button>`).join('')}</div><button class="big" id="kBeri">Beri kembalian</button><button class="alt" id="kUlang">Kurangi terakhir</button></div></div>`,'panel lebar');
  const s=()=>isi.reduce((a,b)=>a+b,0), gb=()=>$('kIsi').textContent=rp(s());
  t.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ if(s()+ +b.dataset.n<=100000){ isi.push(+b.dataset.n); gb(); bunyi([700],'sine',.08) } }); $('kUlang').onclick=()=>{ isi.pop(); gb() };
  $('kBeri').onclick=()=>{ const k=s()-(bayar-h); if(k<0){ reput(-.03); const p=t.firstChild; p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); $('kIsi').textContent=rp(s())+', masih kurang'; return bunyi([200,180],'square',.05) }
    tutup(); if(k>0&&o.id){ kata(`Kembaliannya kelebihan ${rp(k)}, Bun. Ini saya kembalikan.`,o.nama); hati(o.id,1); lunas(o,h,1) } else { if(k>0) kata(`Kembaliannya kelebihan ${rp(k)}.`); lunas(o,h-k,k>0) } };
}
function lunas(o,n,diam){
  uang(n,'omzet'); G.stat.orang++; G.orang++; reput(o.cepat?.012:.006); bunyi([659,784,1046]);
  if(o.id){ G.temu[o.id]=1; const w=WARGA[o.id], s=G.hati[o.id]; if(o.isi.includes(w.suka)||o.cepat) hati(o.id,.22); if(!diam) kata(w.kata[Math.min(w.kata.length-1,Math.floor(s))],w.n) }
  lepas(o); simpan();
}

// ---------- Cerita & tamu ----------
function tamu(id,f){ const o=jalanOrang(siapa(id).rupa,-17,3.9,[[1.9,3.9],[1.9,2.6]],2.6); o.tamu=1; o.sampai=()=>{ o.hadap=PI; o.siap=f } }
let celT=30;
function urusCerita(dt){
  for(const o of orangs) if(o.siap&&!panel){ const f=o.siap; o.siap=null; pulang(o); f(); return }
  if(panel||orangs.some(o=>o.tamu)) return;
  if(G.borongan&&G.hari>=G.borongan.hari&&G.hari!==11&&G.menit>=480){ tamu('wirya',()=>{ const pas=ambilTitipan(); segar(); if(pas) hati('wirya',1); bicara('wirya',pas?'Pas jumlahnya. Terima kasih, Bunda Sari.':'Belum siap semua, ya? Saya bawa yang ada saja.',[[pas?'Sama-sama, Pak':'Maaf, Pak RT']]) }); return }
  const a=acaraPagi(); if(a&&G.menit>=a[1]){ if(slot.some(Boolean)) return; G.acara=null; return adegan(a[0],()=>{ G.lihat=G.lihat.filter(x=>x[0]!=='r'); hud() }) }
  if((celT-=dt)<0&&!fokus){ celT=rnd(22,45); if(G.hari<=AKHIR_NASKAH&&G.hari!==15) kata(pick(CELETUK[nomorBab(G.hari)]),'Naya') }
}
function pasangSaingan(){ if(!saingan){ saingan=bangunSaingan(); layar.add(saingan) } }

// ---------- Tempat & kamera: pindah sendiri, pemain cukup menekan tombol ----------
const TEMPAT={dapur:[-3.45,-.55,-3.45,.98,-2.75],gerbang:[4,-1.55,4,.35,.5],booth:[0,-.35,0,1.12,2.5]};
let tempat='dapur';
const pindah=(t,langsung)=>{ tempat=t; if(langsung){ const [x,z]=TEMPAT[t]; Object.assign(PLAYER,{x,z,...arah(t,x,z)}) } };
const arah=(t,x,z)=>{ const [,,a,y,b]=TEMPAT[t]; return {yaw:Math.atan2(x-a,z-b),pitch:Math.atan2(y-1.5,Math.hypot(a-x,b-z))} };
const nanti=(t,f)=>jeda.push({t,f});
let gelapT; function gelap(f,judul=''){ const g=$('gelap'); clearTimeout(gelapT); g.innerHTML=judul; g.classList.add('on'); setTimeout(()=>{ gelapT=setTimeout(()=>g.classList.remove('on'),judul?1700:180); f() },520) }

function aksi(a){ const [w,h,d]=a.b||[.5,.5,.5]; a.hit=new T3.Mesh(G3.box); a.hit.scale.set(w,h,d); a.hit.userData.a=a; const p=a.p; a.hit.position.set(p.x,(a.y||0),p.z); a.hit.updateMatrixWorld(); acts.push(a); return a }
const V=(x,z)=>new T3.Vector3(x,0,z), xKompor=i=>(nKompor()>2?-4.35:-3.9)+i*.9;
function pasangAksi(){ acts=acts.filter(a=>a.o); for(let i=0;i<nKompor();i++) aksi({p:V(xKompor(i),-2.75),y:1.05,b:[.8,.7,.7],go(){ if(G.fase!=='malam') return; const c=G.masak[i]; if(!c){ const k=pilihMasak(); k?masak(k):kata('Rak box kosong. Pesan dulu lewat HP.') } else if(c.t>=MATANG) angkat(i); else kata(`${MENU[c.k].n} masih dimasak.`) }}) }

// ---------- Malam: pesan box, terima, masak ----------
const dimasak=k=>G.masak.reduce((a,c)=>a+(c&&c.k===k?c.n:0),0), siapJual=()=>total(G.pots)+G.masak.reduce((a,c)=>a+(c?c.n:0),0);
// jenis yang paling kurang dibanding seberapa sering dipesan
const kurangnya=(ks,punya)=>ks.sort((a,b)=>(punya(a)-(a==='bubur'?titipan():0))/MENU[a].w-(punya(b)-(b==='bubur'?titipan():0))/MENU[b].w)[0];
const pilihMasak=()=>kurangnya(menus().filter(k=>G.gudang[k]>0),k=>(G.pots[k]||0)+dimasak(k));
function saran(){ // isi keranjang otomatis sesuai perkiraan pembeli besok
  const c={}, punya=k=>(G.pots[k]||0)+dimasak(k)+(G.gudang[k]||0)+[...G.kirim,...G.boxes].reduce((a,b)=>a+(b.k===k?b.n:0),0)+(c[k]||0)*PAK; let sisaUang=G.uang-ONGKIR, ada=menus().reduce((a,k)=>a+punya(k),0); const mau=perkiraan();
  while(ada<mau){ const k=kurangnya(menus().filter(k=>MENU[k].m*PAK<=sisaUang&&(c[k]||0)<9),punya); if(!k) break; c[k]=(c[k]||0)+1; ada+=PAK; sisaUang-=MENU[k].m*PAK } return c;
}
function masak(k){
  if(!(G.gudang[k]>0)) return kata(`Box ${MENU[k].n.toLowerCase()} habis. Pesan lewat HP.`); const i=G.masak.slice(0,nKompor()).findIndex(c=>!c); if(i<0) return kata('Semua slow cooker sedang terisi. Tunggu matang dulu.');
  G.gudang[k]-=PAK; G.masak[i]={k,n:PAK,t:0}; pindah('dapur'); segar(); simpan(); bunyi([330,392]); kata(`1 box ${MENU[k].n.toLowerCase()} masuk slow cooker.`);
}
function angkat(i){ const c=G.masak[i]; G.pots[c.k]=(G.pots[c.k]||0)+c.n; G.masak[i]=null; segar(); simpan(); bunyi([440,554,660]); kata(`${MENU[c.k].n} siap, ${G.pots[c.k]} porsi untuk besok.`) }
function terima(){ if(jeda.length) return; pindah('gerbang'); hud(); nanti(1.5,()=>{ const n=G.boxes.length; for(const b of G.boxes) G.gudang[b.k]=(G.gudang[b.k]||0)+b.n; G.boxes=[]; segar(); simpan(); bunyi([330,440]); kata(`${n} box masuk ke dapur.`); nanti(.5,()=>{ pindah('dapur'); hud() }) }) }
function tidur(){
  if(jeda.length) return; if(!siapJual()) return kata('Belum ada yang dimasak untuk besok pagi.');
  const f=()=>G.hari===18&&!sudahLihat('m17')?adegan('m17',lelap):lelap(), lelap=()=>gelap(()=>{ // slow cooker terus menyala semalaman
    G.masak.forEach((c,i)=>{ if(c){ G.pots[c.k]=(G.pots[c.k]||0)+c.n; G.masak[i]=null } }); for(const b of [...G.boxes,...G.kirim]) G.gudang[b.k]=(G.gudang[b.k]||0)+b.n; G.boxes=[]; G.kirim=[]; if(kurir){ buang(kurir.m); kurir=null }
    G.fase='pagi'; G.menit=BUKA-10; pindah('booth',1); segar(); simpan(); bunyi([523,587,784]); setTimeout(pagiCerita,G.hari===17||G.hari===18?0:200) });
  if(G.fase==='malam'&&siapJual()<perkiraan()*.6&&pilihMasak()) return bicara('naya',`Bunda, baru ada ${siapJual()} porsi. Besok kira-kira butuh ${perkiraan()}. Tetap mau tidur?`,[['Masak lagi dulu'],['Ya, tidur saja',f]]); f();
}
const sapaPagi=()=>`Selamat pagi! ${G.hujan?'Hari ini hujan, pembeli lebih sedikit.':'Cuaca cerah.'}${berlaku('viral')?' Video Mbak Wulan sudah tayang.':''}${titipan()?` ${titipan()} porsi bubur disisihkan untuk Pak RT.`:''}`;

// ---------- Pagi: jualan pukul 06.00 sampai 09.00 ----------
function bukaBooth(){ G.fase='jual'; G.buka=true; G.menit=BUKA; datangT=1.5; for(const [id] of PAGI[G.hari]||[]) for(const o of pemeran(id)) if(WARGA[o]) G.temu[o]=1; tulisPapan(); simpan(); bunyi([523,659,784]); kata('Pukul 06.00, booth dibuka. Selamat jualan!'); hud() }
function tutupAwal(){ bicara('naya','Belum jam 9, Bunda. Mau tutup booth sekarang?',[['Lanjut jualan'],['Ya, tutup sekarang',()=>{ kembalikan(); for(const o of slot) if(o){ slot[o.slot]=null; delete o.sabar; pulang(o) } G.menit=TUTUP; hud() }]]) }
function cekSelesai(){
  if(G.fase!=='jual'||panel||slot.some(Boolean)||orangs.some(o=>o.tamu)) return; const habis=!adaSisa(), ac=acaraPagi(); if(ac&&G.menit>=ac[1]) return; // adegan dulu, baru tutup
 
  if(G.menit<TUTUP){ if(!habis) return; if(titipan()){ G.menit=Math.max(G.menit,480); return } const c=acaraPagi(); if(c){ G.menit=Math.max(G.menit,c[1]); return } }
  G.buka=false; G.fase='selesai'; tulisPapan(); hud(); bunyi([523,392]); if(habis) reput(.06); kata(habis?'Semua porsi habis terjual! Booth ditutup.':'Pukul 09.00, booth ditutup.'); nanti(2.2,akhirHari);
}

// Samakan benda 3D dengan isi G
function segar(){
  for(const k in panciObj) buang(panciObj[k]); panciObj={}; const ms=menus(); ms.forEach((k,i)=>{ const p=panci3(k,(G.pots[k]||0)>0); p.position.set(((ms.length-1)/2-i)*.42,.985,1.2); p.scale.setScalar(.98); benda.add(p); panciObj[k]=p });
  kardusObj.forEach(buang); kardusObj=G.boxes.map((b,i)=>{ const m=kardus3(b.k); m.position.set(4.75-(i%4)*.5,Math.floor(i/4)%2*.37,.5-Math.floor(i/8)*.5); benda.add(m); return m });
  ms.filter(k=>G.gudang[k]>0).forEach((k,i)=>{ for(let j=0;j<Math.min(2,G.gudang[k]/PAK);j++){ const m=kardus3(k); m.scale.setScalar(.86); m.position.set(-4.62+i*.45,.33,-2.6-j*.36); benda.add(m); kardusObj.push(m) } });
  kompor.forEach(o=>{ buang(o.m); o.l&&(benda.remove(o.l.s),o.l.s.material.map.dispose()) }); kompor=[]; for(let i=0;i<nKompor();i++){ const c=G.masak[i], x=xKompor(i), m=new T3.Group(); m.add(new Bentuk().add(kotakBulat(.5,.12,.42,.04),'#e6ecee',0,.06,0).add(G3.tab,c?'#ee6c0c':'#8fa0a5',.18,.06,.21,.03,.02,.03,PI/2).mesh()); if(c){ const q=panci3(c.k); q.position.y=.12; q.scale.setScalar(1.15); m.add(q) } m.position.set(x,.9,-2.75); benda.add(m); const o={m,i}; if(c){ o.l=label(256,64,.7); o.l.s.position.set(x,1.42,-2.75); benda.add(o.l.s); o.v=-1 } kompor.push(o) }
  pasangAksi(); hud();
}
function tulisPapan(){ if(papanBuka) buang(papanBuka); papanBuka=new T3.Mesh(new T3.BoxGeometry(.3,.3,.03),new T3.MeshLambertMaterial({map:kanvas(256,256,(x,w,h)=>{ x.fillStyle=G.buka?'#2f9e37':'#c22f22'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='600 74px Fredoka, sans-serif'; x.textAlign='center'; x.fillText(G.buka?'Buka':'Tutup',w/2,152) })})); papanBuka.position.set(1.33,1.2,1.15); benda.add(papanBuka) }

// ---------- Arahan: selalu satu langkah berikutnya. [teks, tombol, fungsi] ----------
function arahan(){
  if(G.fase==='siang') return ['Siang hari'];
  if(jeda.length||G.fase==='selesai') return [G.fase==='selesai'?'Jualan hari ini selesai':'Memindahkan box ke dapur'];
  if(G.fase==='pagi') return ['Panci sudah di booth. Siap berjualan?','Buka booth',bukaBooth];
  if(G.fase==='jual') return [G.menit>=TUTUP-4?'Layani pembeli terakhir':'Tunggu pembeli datang'];
  const matang=G.masak.findIndex(c=>c&&c.t>=MATANG), kosong=G.masak.slice(0,nKompor()).some(c=>!c), k=pilihMasak(), mau=perkiraan(), cukup=siapJual()>=mau;
  if(G.boxes.length) return ['Kurir sudah mengantar box di gerbang',`Terima ${G.boxes.length} box`,terima];
  if(matang>=0) return ['Masakan sudah matang',`Angkat ${MENU[G.masak[matang].k].n.toLowerCase()}`,()=>angkat(matang)];
  if(k&&kosong&&!cukup) return [`Masak untuk besok pagi, ${siapJual()} dari ${mau} porsi`,`Masak ${MENU[k].n.toLowerCase()}`,()=>masak(k)];
  if(cukup) return [`Sudah ${siapJual()} porsi, cukup untuk besok pagi`,'Tidur sampai pagi',tidur];
  if(G.kirim.length) return ['Tunggu kurir mengantar box']; if(k||G.masak.some(Boolean)) return [k?'Tunggu slow cooker kosong':'Tunggu masakan matang',...(!k&&total(saran())===0?['Tidur sampai pagi',tidur]:[])];
  if(siapJual()&&!total(saran())) return ['Uang belum cukup untuk box lagi. Jual yang ada dulu','Tidur sampai pagi',tidur];
  return [`Pesan box bahan, besok kira-kira laku ${mau} porsi`,'Pesan box',()=>belanja()];
}
const belanja=()=>{ if(!total(keranjang)) keranjang=saran(); hp('belanja') };

// ---------- HP ----------
const hp=(t=tabHp)=>{ tabHp=t; const J={belanja:'Belanja bahan',warga:'Warga',booth:'Booth',uang:'Keuangan'};
  const lama=$('hpIsi')?.scrollTop; buka(`<div id="hp" role="dialog" aria-label="HP"><header><h2>${J[t]}</h2><button class="alt" data-x="1" style="background:#fff">Tutup</button></header><main id="hpIsi">${HP[t]()}</main><nav>${Object.keys(J).map(k=>`<button data-tab="${k}" aria-selected="${k===t}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</nav></div>`,''); if(lama) $('hpIsi').scrollTop=lama };
const HP={
  belanja(){ const m=G.fase==='malam', n=total(keranjang), s=menus().reduce((a,k)=>a+(keranjang[k]||0)*MENU[k].m*PAK,0), t=s?s+ONGKIR:0, titip=G.uang<MENU.bubur.m*PAK+ONGKIR&&!siapJual()&&!total(G.gudang)&&!G.boxes.length&&!G.kirim.length;
    if(!m) return '<p>Pusat menerima pesanan box pada malam hari, setelah jualan selesai.</p>';
    return `${G.kabar?`<p class="cat"><b>Kabar malam:</b> ${G.kabar}</p>`:''}<p>Satu box isi ${PAK} porsi. Besok kira-kira laku ${perkiraan()} porsi, yang sudah siap ${siapJual()+total(G.gudang)}.</p>${menus().map(k=>`<div class="brs">${boxIk(k)}<div><b>${MENU[k].n}</b>${rp(MENU[k].m*PAK)} per box<br>Punya ${(G.gudang[k]||0)/PAK} box</div><div class="stp"><button data-kr="${k}" data-d="-1" aria-label="Kurangi ${MENU[k].n}">−</button><span>${keranjang[k]||0}</span><button data-kr="${k}" data-d="1" aria-label="Tambah ${MENU[k].n}">+</button></div></div>`).join('')}${G.kirim.length?`<p>${G.kirim.length} box sedang di jalan.</p>`:''}<button class="big" data-pesan="1" ${!t||t>G.uang?'disabled':''}>${!t?'Pilih box dulu':t>G.uang?`Uang tidak cukup, butuh ${rp(t)}`:`Pesan ${n} box, ${rp(t)}`}</button>${t?`<p>Termasuk ongkos kirim ${rp(ONGKIR)}.</p>`:''}${titip?`<button class="alt" data-titip="1">Minta 1 box bubur dulu, bayar nanti</button>`:''}` },
  warga:()=>Object.entries(WARGA).filter(([k,w])=>G.hati[k]>0||(!w.butuh&&G.hari>=w.mulai)).map(([k,w])=>`<div class="brs wrg">${fotoTag(k)}<div><b>${w.n}</b>${w.k}. Suka ${MENU[w.suka].n.toLowerCase()}.${barisHati(G.hati[k])}${(G.catatan[k]||[]).map(c=>`<em>${c}</em>`).join('')}</div></div>`).join('')+`<p>Hati bertambah lewat kunjungan siang, pilihan dalam cerita, dan pelayanan yang cepat.${G.bab?' Mulai 2 hati, pesanan kesukaannya langsung terisi.':''}${G.bab>1?' Mulai 3 hati, ia menitip pesanan sejak malam.':''}</p>`,
  booth(){ const n=LEVEL[G.level]; const b=G.brosur===G.hari; return `<h3>Level ${G.level}: ${LEVEL[G.level-1].n}</h3><p>${LEVEL[G.level-1].isi}.</p>${n?`<div style="background:#fff0bd;border-radius:18px 18px 18px 5px;padding:14px;display:grid;gap:10px"><h3>Berikutnya: ${n.n}</h3><p>${n.isi}.</p><div class="bar"><i style="width:${Math.min(100,G.orang/n.orang*100)}%"></i></div><p>${Math.min(G.orang,n.orang)} dari ${n.orang} pembeli dilayani</p><button class="big" data-naik="1" ${G.orang<n.orang||G.uang<n.biaya?'disabled':''}>Naik level, ${rp(n.biaya)}</button></div>`:'<p>Level tertinggi di versi awal ini.</p>'}${G.fase==='jual'?'':`<button class="alt" data-br="1" ${b||G.uang<5000?'disabled':''}>${b?'Brosur sudah terpasang untuk besok':'Tempel brosur untuk besok, Rp 5.000'}</button>`}<h3>Harga jual</h3>${menus().map(k=>`<div class="brs">${cup(k)}<div><b>${MENU[k].n}</b>Modal ${rp(MENU[k].m)}</div><div class="stp"><button data-hg="${k}" data-d="-500" aria-label="Turunkan harga ${MENU[k].n}">−</button><span>${G.harga[k].toLocaleString('id-ID')}</span><button data-hg="${k}" data-d="500" aria-label="Naikkan harga ${MENU[k].n}">+</button></div></div>`).join('')}<p>Harga lebih tinggi menambah laba, tapi pembeli berkurang.</p>` },
  uang(){ const s=G.stat, mx=Math.max(1,...G.hist.map(h=>Math.abs(h[1]))); return `<h3>Tabungan sekolah Naya</h3><div class="bar"><i style="width:${Math.min(100,G.tabung/TABUNGAN*100)}%"></i></div><p>${rp(G.tabung)} dari ${rp(TABUNGAN)}</p><div class="row">${[25000,100000].map(n=>`<button class="alt" data-tb="${n}" ${G.uang<n||G.tabung>=TABUNGAN?'disabled':''}>Tabung ${rp(n)}</button>`).join('')}</div><h3>Hari ini</h3><dl><div><dt>Penjualan</dt><dd>${rp(s.omzet)}</dd></div><div><dt>Belanja bahan</dt><dd>${rp(-s.belanja)}</dd></div><div><dt>Lain-lain</dt><dd>${rp(s.lain)}</dd></div>${G.utang?`<div><dt>Belum dibayar ke pusat</dt><dd>${rp(G.utang)}</dd></div>`:''}</dl>${G.hist.length?`<h3>Hasil tiap hari, ribu rupiah</h3>${grafik(mx)}`:''}` },
};
const grafik=mx=>`<div class="hist">${G.hist.map(h=>`<div>${Math.round(h[1]/1000)}<i class="${h[1]<0?'min':''}" style="height:${Math.abs(h[1])/mx*3.6}rem"></i>H${h[0]}</div>`).join('')}</div>`;
$('tirai').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!b.closest('#hp')) return; const d=b.dataset;
  if(d.x) return tutup(); if(d.tab) return hp(d.tab);
  if(d.kr) keranjang[d.kr]=clamp((keranjang[d.kr]||0)+ +d.d,0,9);
  if(d.br){ if(G.uang<5000||G.brosur===G.hari) return; uang(-5000); G.brosur=G.hari; simpan(); bunyi([523,659]) }
  if(d.pesan){ const ks=menus().filter(k=>keranjang[k]), t=ks.reduce((a,k)=>a+keranjang[k]*MENU[k].m*PAK,0)+ONGKIR; if(!ks.length||t>G.uang) return; uang(-t,'belanja'); ks.forEach(k=>{ for(let i=0;i<keranjang[k];i++) G.kirim.push({k,n:PAK,t:KIRIM}) }); keranjang={}; simpan(); bunyi([523,659,784]); tutup(); return kata('Pesanan diterima pusat. Kurir segera berangkat.') }
  if(d.titip){ G.utang+=MENU.bubur.m*PAK; G.kirim.push({k:'bubur',n:PAK,t:KIRIM}); simpan(); tutup(); return kata('Pusat mengirim 1 box bubur bayi. Dibayar otomatis setelah jualan.') }
  if(d.hg){ const m=MENU[d.hg].h; G.harga[d.hg]=clamp(G.harga[d.hg]+ +d.d,Math.ceil(m*.6/500)*500,Math.floor(m*1.6/500)*500) }
  if(d.naik){ const n=LEVEL[G.level]; if(!n||G.orang<n.orang||G.uang<n.biaya) return; uang(-n.biaya,'modal'); G.level++; bangunBooth(G.level); segar(); simpan(); bunyi([523,659,784,1046]); return bicara('naya',`Wah, booth Bunda jadi ${n.n}! ${n.isi}.`,[['Terima kasih, Naya']]) }
  if(d.tb){ const n=Math.min(+d.tb,TABUNGAN-G.tabung); if(G.uang<n) return; uang(-n,'modal'); G.tabung+=n; bunyi([784,1046]); simpan(); if(G.tabung>=TABUNGAN&&!G.tamat){ G.tamat=true; simpan(); return bicara('naya',`Tabungannya penuh! Besok aku didaftarkan sekolah ya, Bunda? Terima kasih sudah jualan ${G.hari} hari buat aku.`,[['Peluk Naya',()=>bicara('tini',`Selamat, Bun! Satu kampung ikut senang. ${G.orang} orang sudah makan bubur buatan Bunda.`,[['Lanjut berjualan']])]]) } }
  hp();
});

// ---------- Hari ----------
function akhirHari(){
  const s=G.stat, sisa=total(G.pots); if(G.utang&&G.uang>=G.utang){ uang(-G.utang,'belanja'); G.utang=0 }
  const ganti=Math.round(Object.entries(G.pots).reduce((a,[k,n])=>a+MENU[k].m*n,0)/2); if(ganti) uang(ganti,'ganti');
  const h=s.omzet-s.belanja+s.lain+ganti; G.hist=[...G.hist,[G.hari,h]].slice(-7); const mx=Math.max(1,...G.hist.map(x=>Math.abs(x[1]))), stok=total(G.gudang);
  const cat=s.bagi?`${s.bagi} porsi dibagikan ke tetangga pagi ini. Pusat mengganti separuh modalnya.`:G.hari===17||G.hari===18?'Pagi ini booth dijaga warga. Bunda menemani Naya di rumah.':s.pergi>3?'Banyak pembeli pergi karena menunggu lama. Tekan panci yang berbingkai hijau, lalu Berikan.':sisa>10?`${sisa} porsi tidak terjual. Bubur harus segar setiap hari, jadi pusat hanya mengganti separuh modalnya. Ikuti perkiraan porsi waktu memasak ya.`:h<0?'Uang keluar lebih besar karena belanja box. Box di dapur masih bisa dipakai nanti malam.':sisa?'Hari yang baik. Naya bangga sama Bunda.':'Ludes! Naya bangga sama Bunda.';
  const t=buka(`<div class="dua lapor"><section><h2>Hasil jualan hari ke-${G.hari}</h2><p class="sum ${h<0?'min':''}">${rp(h)}</p><dl><div><dt>Penjualan</dt><dd>${rp(s.omzet)}</dd></div><div><dt>Belanja bahan</dt><dd>${rp(-s.belanja)}</dd></div>${ganti?`<div><dt>Ganti sisa matang</dt><dd>${rp(ganti)}</dd></div>`:''}${s.lain?`<div><dt>Lain-lain</dt><dd>${rp(s.lain)}</dd></div>`:''}<div><dt>Pembeli dilayani</dt><dd>${s.orang}</dd></div><div><dt>Pembeli pergi</dt><dd>${s.pergi}</dd></div><div><dt>Sisa box di dapur</dt><dd>${stok/PAK} box</dd></div></dl></section><section><p class="cat">${cat}</p><h3>Hasil tiap hari, ribu rupiah</h3>${grafik(mx)}<button class="big" id="besok">Lanjut</button></section></div>`,'panel lebar');
  $('besok').onclick=()=>gelap(()=>{ tutup(); hariBaru() });
  // simpan sudah dalam keadaan malam berikutnya, supaya aman kalau halaman ditutup di sini
  G.hari++; G.fase='siang'; G.menit=600; G.pots={}; G.tray=[]; G.buka=false; G.stat=st0(); G.temu={}; G.masak=[null,null,null];
  const bebas=G.hari>AKHIR_NASKAH+1; G.hujan=G.hari>AKHIR_NASKAH?Math.random()<.22:G.hari===3; G.acara=bebas&&Math.random()<.6?pick([['r1',390],['r2',440],['r3',420]]):null; G.kabar=G.hari>AKHIR_NASKAH?(G.hujan?'Besok hujan. Pembeli biasanya berkurang.':'Besok cerah.'):''; simpan(); bunyi(h>=0?[523,659,784]:[330,262]);
}
function hariBaru(){
  bersihOrang(); jeda=[]; fokus=null; keranjang={}; if(G.fase==='selesai') G.fase='jual'; const m=G.fase==='malam'||G.fase==='siang'; pindah(m?'dapur':'booth',1); if(G.hari>=7) pasangSaingan(); tulisPapan(); segar(); simpan();
  if(G.fase==='siang') siang(); else if(m) malamCerita(); else if(G.fase==='pagi') pagiCerita(); else kata('Booth masih buka. Lanjut melayani.');
}
function bersihOrang(){ [...orangs].forEach(hilang); slot=[null,null,null]; if(kurir){ buang(kurir.m); kurir=null } }

// ---------- Layar ----------
const BINTANG='<svg viewBox="0 0 100 19" fill="C">'+[0,1,2,3,4].map(i=>`<path transform="translate(${i*20.2} 0)" d="M9.5 0l2.9 6.300 6.600.8-4.900 4.700 1.300 6.800-5.900-3.400-5.900 3.400 1.300-6.800L0 7.100l6.600-.8z"/>`).join('')+'</svg>';
const IK={tidur:'<svg viewBox="0 0 28 28"><path d="M18 2A12 12 0 1 0 26 18 10 10 0 0 1 18 2z" fill="#ffc928" stroke="#0a5c54" stroke-width="2"/></svg>',hp:'<svg viewBox="0 0 20 30"><rect width="20" height="30" rx="4" fill="#17211f"/><rect x="2" y="4" width="16" height="20" fill="#ffc928"/><circle cx="10" cy="27" r="1.5" fill="#fff"/></svg>',dapur:'<svg viewBox="0 0 30 26"><path d="M4 9h22v10q0 6-6 6H10q-6 0-6-6z" fill="#e2453a"/><path d="M0 11h5v4H0zM25 11h5v4h-5z" fill="#12332f"/><path d="M3 5h24v4H3zM12 0h6v5h-6z" fill="#8fa0a5"/></svg>',booth:'<svg viewBox="0 0 30 28"><path d="M1 0h28v8H1z" fill="#ffc928"/><path d="M3 8h3v9H3zM24 8h3v9h-3z" fill="#8fa0a5"/><path d="M1 16h28v11H1z" fill="#12b3a2"/><path d="M1 14h28v3H1z" fill="#0a5c54"/></svg>',tutup:'<svg viewBox="0 0 28 28"><path d="M14 1L6 9M14 1l8 8" stroke="#5b4636" stroke-width="2" fill="none"/><rect x="1" y="9" width="26" height="17" rx="3" fill="#c22f22"/><path d="M6 17.5h16" stroke="#fff" stroke-width="4"/></svg>'};
let fokus=null; const terakhir={};
function hud(){
  if(!G||mode!=='main') return; const L=LEVEL[G.level], set=(id,v)=>{ if(terakhir[id]!==v){ terakhir[id]=v; $(id).innerHTML=v } }, malam=G.fase==='malam', jual=G.fase==='jual';
  set('hJam',jam(G.menit)); set('hHari',malam?`Persiapan hari ${G.hari}`:`Hari ${G.hari}, ${G.hujan?'hujan':'cerah'}`); $('hUang').firstChild.textContent=rp(G.uang);
  set('hRep',BINTANG.replace('"C"','"#d5dfdc"')+`<i style="width:${G.rep/5*100}%">${BINTANG.replace('"C"','"#f09a00"')}</i>`); $('hRep').setAttribute('aria-label',koma(G.rep)+' dari 5 bintang');
  set('hLv',L?`Level ${G.level}, ${Math.min(G.orang,L.orang)}/${L.orang} pembeli`:`Level ${G.level}, tabungan`); $('hLvB').style.width=Math.min(100,L?G.orang/L.orang*100:G.tabung/TABUNGAN*100)+'%';
  const ms=menus(), a=antre(), t=Math.ceil(ms.length/2); if(!a.includes(fokus)){ kembalikan(); fokus=a.sort((x,y)=>x.sabar-y.sabar)[0]||null; ingatkan() }
  const kurang=k=>fokus&&hitung(fokus.isi,k)>hitung(G.tray,k), saranMasak=malam&&!G.boxes.length&&!jeda.length&&siapJual()<perkiraan()&&G.masak.slice(0,nKompor()).some(c=>!c)?pilihMasak():null;
  const kartu=k=>{ const n=malam?(G.gudang[k]||0)/PAK:G.pots[k]||0, m=(G.pots[k]||0)+dimasak(k); return `<button class="pot ${n?'':'no'} ${malam?k===saranMasak?'butuh':'':kurang(k)?'butuh':''}" data-k="${k}">${malam?boxIk(k):panciIk(k)}<span>${MENU[k].n}<small>${malam?`${m} porsi siap`:harga(k).toLocaleString('id-ID')}</small></span><em>${n}${malam?' box':''}</em></button>` };
  set('rakL',ms.slice(0,t).map(kartu).join('')); set('rakR',ms.slice(t).map(kartu).join(''));
  $('nota').hidden=!fokus; $('hud').classList.toggle('ada',!!fokus);
  if(fokus){ const ok=G.tray.length===fokus.isi.length; set('nota',`<h3>${fokus.nama||'Pesanan pembeli'}</h3><ul>${[...new Set(fokus.isi)].map(k=>{ const a=hitung(G.tray,k),b=hitung(fokus.isi,k); return `<li class="${a===b?'ok':''}">${cup(k)}${a}/${b}</li>` }).join('')}</ul><button class="big" id="nBeri" ${ok?'':'disabled'}>Berikan</button>`) }
  const siapNaik=L&&G.orang>=L.orang&&G.uang>=L.biaya, b=(id,l,x='')=>`<button class="ico" data-d="${id}">${IK[id]}${l}${x}</button>`; set('dokL',jual&&G.buka?b('tutup','Tutup'):malam&&siapJual()?b('tidur','Tidur'):''); set('dokR',b('hp','HP',siapNaik?'<b></b>':''));
  const g=arahan(); set('tugas',g[0]); $('aksi').hidden=!g[1]||!!fokus; if(g[1]&&$('aksi').textContent!==g[1]) $('aksi').textContent=g[1];
}
for(const i of ['rakL','rakR']) $(i).onclick=e=>{ const k=e.target.closest('[data-k]')?.dataset.k; if(!k||panel||jeda.length) return; if(G.fase==='malam') masak(k); else if(G.fase==='jual') ambil(k); else if(G.fase==='pagi') kata('Buka booth dulu, ya.') };
$('nota').onclick=e=>{ if(e.target.closest('#nBeri')&&fokus&&!panel) beri(fokus) };
for(const i of ['dokL','dokR']) $(i).onclick=e=>{ const d=e.target.closest('[data-d]')?.dataset.d; if(!d||panel) return; if(d==='hp') G.fase==='malam'?belanja():hp(tabHp==='belanja'?'booth':tabHp); else if(d==='tidur') tidur(); else tutupAwal() };
// Layar penuh: Android dan laptop lewat tombol; iPhone lewat Tambah ke Layar Utama
const akar=document.documentElement, bisaPenuh=!!(akar.requestFullscreen||akar.webkitRequestFullscreen), sudahPenuh=()=>!!(document.fullscreenElement||document.webkitFullscreenElement), aplikasi=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
async function layarPenuh(){ if(aplikasi()&&!sudahPenuh()) return; try{ if(!sudahPenuh()) await (akar.requestFullscreen?akar.requestFullscreen({navigationUI:'hide'}):akar.webkitRequestFullscreen()) }catch{ return } try{ await screen.orientation.lock('landscape') }catch{} ukuran() }
$('penuh').onclick=()=>{ if(panel) return; if(!bisaPenuh){ const t=buka('<h2>Layar penuh di iPhone</h2><p>Tekan tombol Bagikan di Safari, lalu pilih Tambah ke Layar Utama. Buka game dari ikon barunya, nanti tampil layar penuh. Kemajuan di ikon itu tersimpan terpisah.</p><button class="big" id="pO">Mengerti</button>'); $('pO').onclick=tutup; return } if(sudahPenuh()) (document.exitFullscreen||document.webkitExitFullscreen).call(document); else layarPenuh() };
for(const n of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(n,()=>setTimeout(ukuran,150)); setInterval(cekUkuran,400);
// Safari: cegah halaman membesar karena cubitan atau ketukan ganda, dan cegah halaman bergeser
for(const n of ['gesturestart','gesturechange','gestureend']) document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault()); document.addEventListener('touchstart',()=>{},{passive:true});
document.addEventListener('touchmove',e=>{ if(e.touches.length>1&&e.cancelable) e.preventDefault() },{passive:false});
document.addEventListener('scroll',()=>{ if(scrollX||scrollY) scrollTo(0,0); const a=$('app'); if(a.scrollTop||a.scrollLeft) a.scrollTop=a.scrollLeft=0 },true);
// Pindah aplikasi: simpan dulu; kalau Safari membuang layar 3D dan tidak memulihkannya, muat ulang dari simpanan
const amankan=()=>{ if(G&&mode==='main') simpan() }; addEventListener('pagehide',amankan); document.addEventListener('visibilitychange',()=>{ if(document.hidden) amankan(); else { akhir=performance.now(); cekUkuran() } });
let hilangGL; $('cv').addEventListener('webglcontextlost',e=>{ e.preventDefault(); const cek=()=>{ if(document.hidden) hilangGL=setTimeout(cek,1000); else { amankan(); location.reload() } }; hilangGL=setTimeout(cek,2500) }); $('cv').addEventListener('webglcontextrestored',()=>{ clearTimeout(hilangGL); ukuran() });
$('aksi').onclick=()=>{ if(!panel) arahan()[2]?.() };
$('menu').onclick=()=>{ if(panel) return; const t=buka(`<h2>Istirahat dulu</h2><p>Waktu berhenti. Permainan tersimpan otomatis di browser ini.</p><p>Ikuti tombol oranye di tengah bawah. Malam untuk memesan box dan memasak, pukul 06.00 sampai 09.00 untuk jualan. Saat melayani, tekan panci berbingkai hijau untuk mengisi cup, lalu Berikan.</p><button class="big" id="mL">Lanjut</button><button class="alt" id="mS">${G.mute?'Nyalakan':'Matikan'} suara</button><button class="alt" id="mR">Main dari awal</button>`); $('mL').onclick=tutup; $('mS').onclick=()=>{ G.mute=!G.mute; simpan(); tutup() }; $('mR').onclick=ulang };
function ulang(){ buka('<h2>Main dari awal?</h2><p>Uang, level, tabungan, cerita, dan persahabatan dengan warga yang tersimpan akan dihapus.</p><button class="big" id="uB">Batal</button><button class="alt" id="uY">Hapus dan mulai baru</button>'); $('uB').onclick=tutup; $('uY').onclick=()=>{ tutup(); G=baru(); if(saingan){ buang(saingan); saingan=null } bangunBooth(1); masuk() } }

// ---------- Kendali ----------
const cv=$('cv'), sinar=new T3.Raycaster();
cv.addEventListener('click',e=>{ if(mode!=='main'||panel||jeda.length) return; const [x,y]=titikLayar(e); sinar.setFromCamera({x:x/LAYAR.w*2-1,y:1-y/LAYAR.h*2},kam); let h=sinar.intersectObjects(acts.map(a=>a.hit)).map(i=>i.object.userData.a)[0];
  if(!h) h=acts.find(a=>{ if(!a.o?.l) return false; const v=a.o.m.position.clone(); v.y=1.98; v.project(kam); return v.z<1&&Math.abs((v.x+1)/2*LAYAR.w-x)<70&&Math.abs((1-v.y)/2*LAYAR.h-y)<42 }); h?.go() });
addEventListener('keydown',e=>{ if(mode!=='main'||e.ctrlKey||e.metaKey||e.altKey||e.repeat) return; const k=e.key.toLowerCase(); if(AD){ if(AD.t&&!AD.usai&&!AD.pilih&&(k==='e'||k==='enter')&&e.target.tagName!=='BUTTON'){ e.preventDefault(); lanjutAdegan() } return } if(panel){ if(k==='escape'&&$('hp')) tutup(); return } if(k==='e') fokus?$('nBeri').click():$('aksi').click(); else if(k==='h') hp(); else if(k==='f') $('penuh').click(); else if(k==='escape') $('menu').click(); else if(/^[1-6]$/.test(k)){ const m=menus()[k-1]; if(m) document.querySelector(`.rak [data-k="${m}"]`).click() } });
function gerakKamera(dt){ const P=PLAYER, [x,z]=TEMPAT[tempat], g=arah(tempat,x,z), f=1-Math.exp(-dt*4.2), dx=x-P.x, dz=z-P.z; P.x+=dx*f; P.z+=dz*f; P.yaw+=sudut(g.yaw-P.yaw)*f; P.pitch+=(g.pitch-P.pitch)*f; if(Math.hypot(dx,dz)>.25) P.goyang=(P.goyang||0)+dt }

// ---------- Waktu ----------
function maju(dt){ // logika permainan, dipanggil hanya saat tidak ada panel
  for(const j of [...jeda]) if((j.t-=dt)<=0){ jeda.splice(jeda.indexOf(j),1); j.f(); hud(); if(panel) return }
  const jual=G.fase==='jual', dm=dt/(jual?MENIT_JUAL:MENIT), m0=Math.floor(G.menit/5); if(jual) G.menit=Math.min(TUTUP,G.menit+dm); else if(G.fase==='malam') G.menit=Math.min(1320,G.menit+dm); if(Math.floor(G.menit/5)!==m0) hud();
  for(const c of G.masak) if(c&&c.t<MATANG&&(c.t+=dm)>=MATANG){ bunyi([784,988]); kata(`${MENU[c.k].n} sudah matang.`); hud() }
  if(G.fase==='malam'&&G.kirim.length&&!kurir){ G.kirim.forEach(b=>b.t-=dm); if(G.kirim[0].t<=0){ const m=motor3('#2f9e37',1); m.position.set(-42,0,5.9); m.rotation.y=PI/2; layar.add(m); kurir={m,s:0} } }
  if(kurir){ const p=kurir.m.position; if(kurir.s===0){ p.x+=Math.min(12*dt,4-p.x); if(p.x>=3.99){ kurir.s=2; G.boxes.push(...G.kirim.splice(0).map(b=>({k:b.k,n:b.n}))); segar(); simpan(); kata('Paket box dari Nayz Spot, Bun!','Kurir'); bunyi([660,520,660]) } } else if(kurir.s>0){ kurir.s-=dt; if(kurir.s<=0) kurir.s=-1 } else { p.x+=12*dt; if(p.x>50){ buang(kurir.m); kurir=null } } }
  if(jual){ urusPelanggan(dt); urusCerita(dt); cekSelesai() }
  if((simpanT+=dt)>5){ simpanT=0; simpan() }
}
let akhir=0;
function putaran(t){ requestAnimationFrame(putaran); const dt=Math.min(.05,(t-akhir)/1000||0); akhir=t; T+=dt;
  if(mode==='main'&&!panel){ gerakKamera(dt); maju(dt) } if(!panel) gerakOrang(dt); hias(dt); if(renderer) renderer.render(layar,kam) }
function hias(dt){
  const P=PLAYER; if(mode==='judul'){ const w=LAYAR.w>560; kam.position.set((w?3.1:1.9)+Math.sin(T*.18)*.5,w?1.9:2,w?6.6:7.4); kam.lookAt(w?-1.75:0,w?1.25:.35,0) }
  else if(AD&&AD.t) gerakAdegan(dt); else { kam.position.set(P.x,1.5+Math.sin((P.goyang||0)*11)*.018,P.z); kam.rotation.set(P.pitch,P.yaw,0); }
  bunda.visible=mode==='judul'; langkah(bunda,T,false); langkah(naya,T,false); naya.rotation.y=Math.sin(T*.5)*.3;
  for(const o of kompor){ const c=G.masak[o.i]; if(!c||!o.l) continue; const v=Math.min(100,Math.floor(c.t/MATANG*20)*5); if(v!==o.v){ o.v=v; o.l.gambar((x,w,h)=>{ x.fillStyle='#fff'; bulat(x,2,2,w-4,h-4,22); x.fillStyle=v>=100?'#1c6b23':'#12332f'; x.font='600 27px Fredoka, sans-serif'; x.textAlign='center'; x.fillText(v>=100?'Matang':`Dimasak ${v}%`,w/2,41) }) } }
  for(const a of ayams){ const p=a.m.position; a.t-=dt; if(a.t<0){ a.t=rnd(1,5); a.g=Math.random()<.6?[rnd(-6.5,6.5),rnd(-1.8,.6)]:null } if(a.g){ const dx=a.g[0]-p.x,dz=a.g[1]-p.z,l=Math.hypot(dx,dz); if(l<.1) a.g=null; else { p.x+=dx/l*dt*.6; p.z+=dz/l*dt*.6; belok(a.m,Math.atan2(dx,dz),dt); p.y=Math.abs(Math.sin(T*12))*.03 } } else a.m.rotation.x=Math.max(0,Math.sin(T*5+a.f))*.35 }
  motorLewat.position.x+=motorLewat.v*dt; if(Math.abs(motorLewat.position.x)>75){ motorLewat.v*=-1; motorLewat.position.z=motorLewat.v>0?6.6:8.6; motorLewat.rotation.y=motorLewat.v>0?PI/2:-PI/2 }
  const S=AD&&AD.t?AD:null, hj=mode!=='judul'&&G.hujan&&(G.fase==='jual'||G.fase==='pagi'); aturCahaya(mode==='judul'?450:S?S.menit:G.menit,hj&&!(S&&S.dalam));
  if(S){ const g=S.menit<350||S.menit>1040; if(S.P.lampu) lampu.intensity=g?.95:S.dalam?.42:0; if(S.dalam){ hemi.intensity=g?.56:.82; hemi.color.set(g?0xffe2bd:0xfff6e8); if(!g) matahari.intensity=.55 } }
  if(hujanObj.visible) hujanObj.position.set(kam.position.x,-(T*9%3),kam.position.z);
}
function masuk(){ mode='main'; $('judul').hidden=true; $('hud').hidden=false; if(G.fase==='malam'&&!sudahLihat('m0')) $('hud').hidden=true; hariBaru() }
async function start(d){
  const s=d&&d.v===1?rapikan(d):muatSimpan(); G=s||baru(); ukuran();
  try{ await bangunDunia($('cv')) }catch(e){ console.error(e); $('go').textContent='Tidak bisa dimuat'; $('catat').textContent='Browser ini tidak bisa menampilkan gambar 3D. Coba perbarui Chrome atau Safari, lalu buka lagi.'; return }
  bangunBooth(G.level);
  naya=orang3(TOKOH.naya.rupa,TOKOH.naya.skala); naya.position.set(1.75,.02,-2.55); layar.add(naya); bunda=orang3(TOKOH.sari.rupa); bunda.position.set(0,.05,.45); layar.add(bunda);
  for(const c of ['#f4efe2','#a9582c','#e9c27a']){ const m=ayam3(c); m.position.set(rnd(-5,5),0,rnd(-1.5,.4)); layar.add(m); ayams.push({m,t:rnd(0,3),f:rnd(0,6)}) }
  motorLewat=motor3('#e2453a'); motorLewat.position.set(-60,0,6.6); motorLewat.rotation.y=PI/2; motorLewat.v=9; layar.add(motorLewat);
  segar(); tulisPapan(); const b=$('go'); b.disabled=false; b.textContent=s?`Lanjut hari ke-${G.hari}`:'Mulai cerita'; b.onclick=()=>{ if(sentuh) layarPenuh(); masuk() }; if(!bisaPenuh&&!aplikasi()&&sentuh) $('catat').textContent+=' Di iPhone, tekan Bagikan lalu Tambah ke Layar Utama supaya layar penuh.'; if(s){ $('anew').hidden=false; $('anew').onclick=ulang }
  requestAnimationFrame(putaran);
}
const hot=window.claude?.hot; hot?.snapshot(()=>G); if(hot?.ready) hot.ready(start); else start(hot?.data);
