'use strict';
// Alur permainan: waktu, stok, pelanggan, cerita, HP, dan layar.
const $=i=>document.getElementById(i), rp=n=>(n<0?'-':'')+'Rp '+Math.abs(Math.round(n)).toLocaleString('id-ID'), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const KEY='nayzspot-life-v1', koma=x=>x.toFixed(1).replace('.',','), jam=m=>`${String(Math.floor(m/60)).padStart(2,'0')}.${String(Math.floor(m%60/10)*10).padStart(2,'0')}`;
const RUPA_LAIN={naya:{n:'Naya',rupa:{t:'anak',k:'#edbd92',b:'#ffc928',r:'#ee6c0c'}},preman:{n:'Orang tak dikenal',rupa:{t:'ayah',k:'#cf9163',b:'#23282a',r:'#3b3b40'}},kurir:{n:'Kurir',rupa:{t:'ayah',k:'#e3a878',b:'#2f9e37'}}};
const siapa=id=>WARGA[id]||RUPA_LAIN[id];
let G,mode='judul',panel=null,acts=[],orangs=[],kurir=null,T=0,aktif=null,jalan=null,keys={},stik=[0,0],kataT,ac,simpanT=0,naya,bunda,ayams=[],kompor=[],panciObj={},kardusObj=[],pegang,panah,papanBuka,saingan,datangT=2,slot=[null,null,null],keranjang={},tabHp='belanja',motorLewat;
const baru=()=>({v:1,hari:1,menit:BUKA,uang:150000,rep:3,level:1,orang:0,tabung:0,gudang:{},masak:[null,null,null],pots:{},hold:null,tray:[],kirim:[],boxes:[],buka:false,hati:{tini:0,dadang:0,enok:0,wulan:0,hasan:0},temu:{},cerita:[],buff:{},piutang:null,borongan:0,brosur:0,acara:null,hist:[],harga:Object.fromEntries(Object.entries(MENU).map(([k,m])=>[k,m.h])),hujan:false,stat:st0(),utang:0,mute:false,tamat:false,naya:0});
const st0=()=>({omzet:0,belanja:0,lain:0,orang:0,pergi:0});
const simpan=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(G)) }catch{} };
const muatSimpan=()=>{ try{ const s=JSON.parse(localStorage.getItem(KEY)); return s&&s.v===1?s:null }catch{ return null } };
const menus=()=>Object.keys(MENU).filter(k=>MENU[k].lv<=G.level), nKompor=()=>G.level>1?3:2;
const berlaku=b=>{ const x=G.buff[b]; return !!x&&G.hari>=x[0]&&G.hari<=x[1] };
const harga=k=>berlaku('diskon')?Math.round(G.harga[k]*.8/500)*500:G.harga[k];
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
const uang=(n,jenis='lain')=>{ G.uang+=n; if(jenis==='omzet') G.stat.omzet+=n; else if(jenis==='belanja') G.stat.belanja-=n; else if(jenis==='lain') G.stat.lain+=n; hud() };
const reput=n=>{ G.rep=clamp(G.rep+n,1,5); hud() }, hati=(id,n)=>{ if(id in G.hati) G.hati[id]=clamp(G.hati[id]+n,0,5) };
const kata=(t,s)=>{ const k=$('kata'); k.textContent=t; if(s){ const b=document.createElement('b'); b.textContent=s+': '; k.prepend(b) } k.hidden=false; clearTimeout(kataT); kataT=setTimeout(()=>k.hidden=true,Math.max(2600,t.length*62)) };
function bunyi(n,type='triangle',v=.11){ if(G.mute) return; try{ ac??=new AudioContext(); ac.resume(); n.forEach((f,i)=>{ const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.08; o.type=type; o.frequency.value=f; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+.16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.18) }) }catch{} }

// ---------- Panel ----------
function buka(html,kelas='panel'){ panel=true; keys={}; stik=[0,0]; jalan=null; const t=$('tirai'); t.innerHTML=kelas?`<div class="${kelas}" role="dialog" aria-modal="true">${html}</div>`:html; t.hidden=false; (t.querySelector('.big:not(:disabled)')||t.querySelector('button'))?.focus({preventScroll:true}); return t }
function tutup(){ panel=null; $('tirai').hidden=true; $('tirai').innerHTML=''; hud(); $('cv').focus({preventScroll:true}) }
const gambarPotret=id=>{ const o=siapa(id).rupa; return o.t==='anak'?potret(o).replace('aria-hidden="true">','aria-hidden="true"><circle cx="48" cy="70" r="22" fill="#2a2220"/><circle cx="152" cy="70" r="22" fill="#2a2220"/>'):potret(o) };
function bicara(id,teks,pilih){ // pilih: [[label, fungsi, terkunci]]
  const t=buka(`<div class="dlg">${gambarPotret(id)}<div><h3></h3><p></p></div></div><div class="pilih"></div>`); t.querySelector('h3').textContent=siapa(id).n; t.querySelector('p').textContent=teks;
  t.querySelector('.pilih').append(...pilih.map(([l,f,kunci],i)=>{ const b=document.createElement('button'); b.className=pilih.length===1?'big':'alt'; b.textContent=l+(kunci?` (${kunci})`:''); b.disabled=!!kunci; b.onclick=()=>{ tutup(); f&&f() }; return b })); bunyi([440,520]);
}
function mainkan(c){
  bicara(c.siapa,c.t,c.p.map(p=>{ const kunci=p.butuh&&G.hati[p.butuh[0]]<p.butuh[1]?`butuh ${p.butuh[1]} hati ${siapa(p.butuh[0]).n}`:p.uang<0&&G.uang<-p.uang?'uang kurang':''; return [p.l,()=>{
    if(p.uang) uang(p.uang); if(p.rep) reput(p.rep); if(p.hati) hati(c.siapa,p.hati); if(p.buff) G.buff[p.buff[0]]=p.buff[1]===2?[G.hari+1,G.hari+1]:[G.hari,G.hari];
    if(p.piutang) G.piutang={n:p.piutang,hari:G.hari+2}; if(p.borongan) G.borongan=G.hari+1; if(p.jam) G.menit=Math.max(G.menit,p.jam); if(c.lalu==='saingan') pasangSaingan(); simpan();
    bicara(c.siapa==='naya'?'naya':c.siapa,p.o,[['Lanjut']]);
  },kunci] }));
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
function ramai(){ const m=menus(), ws=m.reduce((s,k)=>s+MENU[k].w,0), mahal=m.reduce((s,k)=>s+harga(k)/MENU[k].h*MENU[k].w,0)/ws; return (.62+G.rep*.125)*(1+(G.level-1)*.26)*(G.hujan?.65:1)*clamp(1-1.4*(mahal-1),.35,1.4)*(berlaku('diskon')?1.12:1)*(berlaku('viral')?1.4:1)*(berlaku('sepi')?.6:1)*(G.brosur===G.hari?1.25:1) }
function pesan(w){ const ms=menus(), b=ms.map(k=>[k,MENU[k].w*clamp(2-G.harga[k]/MENU[k].h,.3,1.4)*(w&&w.suka===k?3:1)*((G.pots[k]||0)>0?1:.12)]), s=b.reduce((a,x)=>a+x[1],0), r=Math.random(), n=1+(r>[.5,.36,.27][G.level-1])+(r>[.86,.76,.66][G.level-1]), o=[]; for(let i=0;i<n;i++){ let q=Math.random()*s,k=b[0][0]; for(const [a,v] of b) if((q-=v)<=0){ k=a; break } o.push(k) } return o }
function pelanggan(){
  const i=pick([0,1,2].filter(i=>!slot[i])); if(i===undefined) return;
  const ada=Object.keys(WARGA).filter(k=>!G.temu[k]&&!orangs.some(o=>o.id===k)), id=ada.length&&Math.random()<.4?pick(ada):null, w=id&&WARGA[id], q=Math.random();
  const rupa=w?w.rupa:{t:q<.62?'jilbab':q<.84?'ayah':'nenek',k:pick(KULIT),j:pick(KAIN),b:pick(KAIN),r:pick(KAIN),a:Math.random()<.6?pick(BAYI):0};
  const sx=Math.random()<.5?-1:1, x=(i-1)*.95, o=jalanOrang(rupa,sx*17,3.9,[[x,3.9],[x,2.55]],2.3); o.id=id; o.slot=i; slot[i]=o;
  o.sampai=()=>{ o.hadap=PI; o.isi=pesan(w); o.sabar=1; o.maks=(44+o.isi.length*5)*(w&&w.sabar||1)*(G.level>2?1.15:1)*(G.hari===1?1.6:1); o.l=label(288,w?154:142,1.05); o.l.s.position.set(0,1.98,0); o.m.add(o.l.s); o.nama=w?w.n:''; balon(o.l,o.isi,1,o.nama); o.gb=10;
    aksi({o,at:[x*.5,-.3],y:1.3,p:o.m.position,jauh:3.7,b:[.75,1.5,.6],label:()=>G.tray.length?`Beri pesanan${w?' ke '+w.n:''}`:'',go:()=>beri(o)}); bunyi([392],'sine',.07) };
}
function urusPelanggan(dt){
  if(G.buka&&G.menit<SORE+20){ datangT-=dt/MENIT*ramai(); if(datangT<=0&&slot.includes(null)){ datangT=rnd(16,34); pelanggan() } }
  for(const o of slot) if(o&&o.sabar!==undefined){ o.sabar-=dt/o.maks; const g=Math.ceil(o.sabar*10); if(g!==o.gb){ o.gb=g; balon(o.l,o.isi,Math.max(0,o.sabar),o.nama) } if(o.sabar<=0){ G.stat.pergi++; reput(-.08); if(o.id) G.temu[o.id]=1; kata(o.id?'Maaf Bun, saya duluan ya, keburu siang.':'Seorang pembeli pergi karena menunggu terlalu lama.',o.nama); bunyi([220,165],'sawtooth',.05); lepas(o) } }
}
function lepas(o){ slot[o.slot]=null; delete o.sabar; pulang(o) }
function beri(o){
  if(!G.tray.length){ fokus=o; return hud() }
  const a=[...o.isi].sort().join(), b=[...G.tray].sort().join();
  if(a!==b){ o.sabar-=.1; bunyi([200,180],'square',.05); return kata(o.isi.length>G.tray.length?'Pesanannya belum lengkap, Bun.':'Bukan ini pesanan saya, Bun.',o.nama||'Pembeli') }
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
  uang(n,'omzet'); G.stat.orang++; G.orang++; reput(o.cepat?.018:.008); bunyi([659,784,1046]);
  if(o.id){ G.temu[o.id]=1; const w=WARGA[o.id], s=G.hati[o.id]; if(o.isi.includes(w.suka)||o.cepat) hati(o.id,.34); if(!diam) kata(w.kata[Math.min(w.kata.length-1,Math.floor(s))],w.n) }
  lepas(o); simpan();
}

// ---------- Cerita & tamu ----------
function tamu(id,f){ const o=jalanOrang(siapa(id).rupa,-17,3.9,[[1.9,3.9],[1.9,2.6]],2.6); o.tamu=1; o.sampai=()=>{ o.hadap=PI; o.siap=f } }
function urusCerita(){
  for(const o of orangs) if(o.siap&&!panel){ const f=o.siap; o.siap=null; pulang(o); f(); return }
  if(panel||orangs.some(o=>o.tamu)) return;
  if(G.piutang&&G.hari>=G.piutang.hari&&G.menit>500){ const n=G.piutang.n; G.piutang=null; tamu('enok',()=>{ uang(n); hati('enok',1); bicara('enok',`Neng, ini uang yang kemarin, ${rp(n)}. Terima kasih sudah percaya sama Nenek.`,[['Sama-sama, Nek']]) }); return }
  if(G.borongan&&G.hari>=G.borongan&&G.menit>=540){ G.borongan=0; tamu('hasan',()=>{ if((G.pots.bubur||0)>=10){ const n=harga('bubur')*10+20000; G.pots.bubur-=10; segar(); uang(n,'omzet'); reput(.2); hati('hasan',1); bicara('hasan',`Pas, 10 porsi! Ini ${rp(n)}. Bayi-bayi di posyandu pasti senang.`,[['Terima kasih, Pak RT']]) } else { reput(-.25); hati('hasan',-1); bicara('hasan','Wah, buburnya belum siap 10 porsi ya? Saya terpaksa cari di tempat lain.',[['Maaf, Pak RT']]) } }); return }
  const c=CERITA.find(c=>c.id===G.acara); if(c&&G.menit>=c.jam){ G.acara=null; G.cerita.push(c.id); if(c.siapa==='naya') mainkan(c); else tamu(c.siapa,()=>mainkan(c)) }
}
function pasangSaingan(){ if(!saingan){ saingan=bangunSaingan(); layar.add(saingan) } }

// ---------- Aksi di dunia ----------
function aksi(a){ const [w,h,d]=a.b||[.5,.5,.5]; a.hit=new T3.Mesh(G3.box); a.hit.scale.set(w,h,d); a.hit.userData.a=a; const p=a.p; a.hit.position.set(p.x,(a.y||0),p.z); a.hit.updateMatrixWorld(); acts.push(a); return a }
const V=(x,z)=>new T3.Vector3(x,0,z), sibuk=()=>{ if(G.hold){ kata('Tangan masih penuh.'); return 1 } if(G.tray.length){ kata('Tangan masih memegang pesanan. Kembalikan dulu ke panci.'); return 1 } };
function pasangAksi(){
  acts=acts.filter(a=>a.o); const ms=menus();
  for(let i=0;i<nKompor();i++) aksi({p:V(-4.4+i*.9,-2.75),y:1.05,at:[-4.4+i*.9,-1.6],b:[.8,.7,.7],label:()=>{ const c=G.masak[i]; return !c?(G.hold||G.tray.length?'':'Masak di sini'):c.t>=MATANG?`Angkat ${MENU[c.k].n}`:'' },go:()=>pakaiKompor(i)});
  aksi({p:V(3.4,-3),y:.8,at:[3.3,-1.1],b:[2,1.6,.7],label:()=>G.hold?.t==='kardus'?'Simpan di rak':'Lihat isi rak',go:()=>{ if(G.hold?.t==='kardus'){ const {k,n}=G.hold; G.gudang[k]=(G.gudang[k]||0)+n; G.hold=null; segar(); bunyi([330,440]); kata(`${MENU[k].n} ${n} porsi masuk rak.`) } else { const s=Object.entries(G.gudang).filter(x=>x[1]>0); kata(s.length?'Isi rak: '+s.map(([k,n])=>`${MENU[k].n} ${n}`).join(', ')+' porsi.':'Rak masih kosong. Pesan bahan lewat HP.') } }});
  ms.forEach((k,i)=>{ const x=((ms.length-1)/2-i)*.42; aksi({p:V(x,1.2),y:1.12,at:[x*.6,-.25],b:[.41,.4,.6],label:()=>G.hold?.t==='panci'?'Taruh panci di booth':G.hold?'':(G.pots[k]||0)>0?`Ambil ${MENU[k].n}`:'',go:()=>ambil(k)}) });
  aksi({p:V(1.33,1.15),y:1.22,at:[.8,-.2],b:[.36,.5,.4],label:()=>G.buka?'Tutup booth':G.menit<SORE?'Buka booth':'',go:()=>{ if(!G.buka&&!total(G.pots)) return kata('Booth belum ada isinya. Masak dulu, lalu taruh pancinya di sini.'); G.buka=!G.buka; tulisPapan(); bunyi(G.buka?[523,659,784]:[523,392]); if(G.buka){ datangT=3; kata('Booth dibuka. Selamat jualan!') } else { for(const o of slot) if(o){ slot[o.slot]=null; delete o.sabar; pulang(o) } kata('Booth ditutup.') } }});
  aksi({p:V(0,-3.5),y:1.2,at:[0,-2.3],b:[1.1,2.1,.3],label:()=>G.buka?'':G.stat.orang||G.menit>=SORE?'Istirahat dan akhiri hari':'',go:()=>bicara('naya','Bunda, sudah selesai jualannya?',[['Ya, istirahat dan akhiri hari',akhirHari],['Belum, lanjut dulu']])});
  aksi({p:V(1.75,-2.9),y:.8,at:[1.3,-1.8],b:[.6,1.3,.6],label:()=>'Ngobrol dengan Naya',go:()=>{ kata(NAYA[(G.hari+G.naya++)%NAYA.length],'Naya'); bunyi([784,880]) }});
  aksi({p:V(-10,2.3),y:1.3,at:[-10,3.9],b:[2,1.3,.3],label:()=>G.brosur===G.hari?'':'Tempel brosur, Rp 5.000',go:()=>{ if(G.uang<5000) return kata('Uang tidak cukup.'); uang(-5000); G.brosur=G.hari; bunyi([523,659]); kata('Brosur terpasang. Hari ini lebih banyak orang yang tahu booth Bunda.') }});
  G.boxes.forEach((b,i)=>{ const x=3.5+(i%3)*.55,z=.45-Math.floor(i/3)*.55; aksi({p:V(x,z),y:.25,at:[x,z-1],b:[.55,.55,.5],label:()=>G.hold||G.tray.length?'':`Angkat kardus ${MENU[b.k].n}`,go:()=>{ if(sibuk()) return; G.boxes.splice(G.boxes.indexOf(b),1); G.hold={t:'kardus',k:b.k,n:b.n}; segar(); bunyi([330]) }}) });
}
function ambil(k){
  if(G.hold?.t==='panci'){ const h=G.hold; G.pots[h.k]=(G.pots[h.k]||0)+h.n; G.hold=null; segar(); bunyi([440,554]); return kata(`${MENU[h.k].n} siap dijual, ${G.pots[h.k]} porsi.`) }
  if(G.hold) return kata('Taruh dulu kardusnya di rak.'); if(!(G.pots[k]>0)) return kata(`${MENU[k].n} habis. Masak lagi di meja dapur.`); if(G.tray.length>=3) return kata('Tangan penuh. Berikan dulu ke pembeli.');
  G.pots[k]--; G.tray.push(k); bunyi([520+Object.keys(MENU).indexOf(k)*45]); segar();
}
function pakaiKompor(i){
  const c=G.masak[i]; if(c){ if(c.t<MATANG) return kata(`${MENU[c.k].n} belum matang.`); if(sibuk()) return; G.hold={t:'panci',k:c.k,n:c.n}; G.masak[i]=null; segar(); return bunyi([440,660]) }
  if(sibuk()) return; const ada=Object.entries(G.gudang).filter(x=>x[1]>0&&MENU[x[0]].lv<=G.level); if(!ada.length) return kata(G.boxes.length?'Bahannya masih di kardus dekat gerbang. Simpan ke rak dulu.':'Rak kosong. Pesan bahan lewat HP.');
  const t=buka(`<h2>Mau masak apa?</h2><div class="pilih">${ada.map(([k,n])=>`<button class="alt" data-k="${k}"><span class="row" style="flex-wrap:nowrap"><span style="width:52px">${cup(k)}</span><span><b>${MENU[k].n}</b><br>Bahan di rak ${n} porsi, siap di booth ${G.pots[k]||0}</span></span></button>`).join('')}</div><button class="alt" id="batal" style="background:none">Batal</button>`);
  $('batal').onclick=tutup; t.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const k=b.dataset.k,n=Math.min(PAK,G.gudang[k]); G.gudang[k]-=n; G.masak[i]={k,n,t:0}; tutup(); segar(); bunyi([330,392]); kata(`Memasak ${n} porsi ${MENU[k].n}.`) });
}
// Samakan benda 3D dengan isi G
function segar(){
  for(const k in panciObj) buang(panciObj[k]); panciObj={}; const ms=menus(); ms.forEach((k,i)=>{ const p=panci3(k,(G.pots[k]||0)>0); p.position.set(((ms.length-1)/2-i)*.42,.985,1.2); p.scale.setScalar(.98); benda.add(p); panciObj[k]=p });
  kardusObj.forEach(buang); kardusObj=G.boxes.map((b,i)=>{ const m=kardus3(); m.position.set(3.5+(i%3)*.55,0,.45-Math.floor(i/3)*.55); m.rotation.y=i*.2; benda.add(m); return m });
  Object.entries(G.gudang).filter(x=>x[1]>0).forEach(([k,n],i)=>{ for(let j=0;j<Math.min(3,Math.ceil(n/PAK));j++){ const m=new Bentuk().add(kotakBulat(.24,.3,.3,.03),MENU[k].c,0,.15,0).add(G3.box,'#fff',0,.16,.152,.16,.14,.01).mesh(); m.position.set(2.65+(i%3)*.62+j*.06,[.15,.71,1.27][Math.floor(i/3)],-3+j*.05); benda.add(m); kardusObj.push(m) } });
  kompor.forEach(o=>{ buang(o.m); o.l&&(benda.remove(o.l.s),o.l.s.material.map.dispose()) }); kompor=[]; for(let i=0;i<nKompor();i++){ const c=G.masak[i], x=-4.4+i*.9, m=new T3.Group(); m.add(new Bentuk().add(kotakBulat(.5,.12,.42,.04),'#e6ecee',0,.06,0).add(G3.tab,c?'#ee6c0c':'#8fa0a5',.18,.06,.21,.03,.02,.03,PI/2).mesh()); if(c){ const q=panci3(c.k); q.position.y=.12; q.scale.setScalar(1.15); m.add(q) } m.position.set(x,.9,-2.75); benda.add(m); const o={m,i}; if(c){ o.l=label(256,64,.86); o.l.s.position.set(x,1.55,-2.75); benda.add(o.l.s); o.v=-1 } kompor.push(o) }
  if(pegang) buang(pegang); pegang=null; if(G.hold){ pegang=G.hold.t==='kardus'?kardus3():panci3(G.hold.k); pegang.position.set(0,G.hold.t==='kardus'?-.72:-.6,-.95); kam.add(pegang) }
  pasangAksi(); hud();
}
function tulisPapan(){ if(papanBuka) buang(papanBuka); papanBuka=new T3.Mesh(new T3.BoxGeometry(.3,.3,.03),new T3.MeshLambertMaterial({map:kanvas(256,256,(x,w,h)=>{ x.fillStyle=G.buka?'#2f9e37':'#c22f22'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='600 74px Fredoka, sans-serif'; x.textAlign='center'; x.fillText(G.buka?'Buka':'Tutup',w/2,152) })})); papanBuka.position.set(1.33,1.2,1.15); benda.add(papanBuka) }

// ---------- Petunjuk tugas ----------
function tugas(){
  const siap=total(G.pots), matang=G.masak.findIndex(c=>c&&c.t>=MATANG), kosong=G.masak.slice(0,nKompor()).findIndex(c=>!c), gud=total(G.gudang);
  if(G.hold?.t==='kardus') return ['Simpan kardus di rak dapur',3.4,1.9,-3]; if(G.hold?.t==='panci') return ['Taruh panci di booth',0,1.7,1.2];
  if(G.menit>=SORE) return G.buka?['Sudah sore. Tutup booth',1.33,1.7,1.15]:['Istirahat di rumah',0,2.5,-3.4];
  const o=slot.filter(o=>o&&o.sabar!==undefined).sort((a,b)=>a.sabar-b.sabar)[0]; if(G.buka&&o) return [G.tray.length?'Lengkapi pesanan, lalu tekan Berikan':'Ambil isi pesanan dari rak kiri dan kanan',o.m.position.x,2.5,2.5];
  if(matang>=0) return ['Angkat masakan yang matang',-4.4+matang*.9,1.95,-2.75]; if(G.boxes.length) return ['Angkat kardus dekat gerbang',3.7,.9,.4];
  if(siap<8&&gud&&kosong>=0) return ['Masak bahan di slow cooker',-4.4+kosong*.9,1.75,-2.75];
  if(!G.buka&&siap) return ['Buka booth dengan papan di meja',1.33,1.7,1.15];
  if(G.masak.some(Boolean)&&siap<8) return ['Tunggu masakan matang']; if(G.kirim.length&&siap<8) return ['Tunggu kurir mengantar bahan']; if(!gud&&siap<8) return ['Buka HP di kanan bawah, pesan bahan'];
  return G.buka?['Tunggu pembeli, atau siapkan stok berikutnya']:['Siapkan jualan hari ini'];
}

// ---------- HP ----------
const hp=(t=tabHp)=>{ tabHp=t; const J={belanja:'Belanja bahan',warga:'Warga',booth:'Booth',uang:'Keuangan'};
  const lama=$('hpIsi')?.scrollTop; buka(`<div id="hp" role="dialog" aria-label="HP"><header><h2>${J[t]}</h2><button class="alt" data-x="1" style="background:#fff">Tutup</button></header><main id="hpIsi">${HP[t]()}</main><nav>${Object.keys(J).map(k=>`<button data-tab="${k}" aria-selected="${k===t}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</nav></div>`,''); if(lama) $('hpIsi').scrollTop=lama };
const HP={
  belanja(){ const s=menus().reduce((a,k)=>a+(keranjang[k]||0)*MENU[k].m*PAK,0), t=s?s+ONGKIR:0, titip=G.uang<25500&&!total(G.pots)&&!total(G.gudang)&&!G.boxes.length&&!G.kirim.length&&!G.masak.some(Boolean);
    return `<p>Satu pak untuk ${PAK} porsi. Kurir sampai sekitar ${KIRIM} menit.</p>${menus().map(k=>`<div class="brs">${cup(k)}<div><b>${MENU[k].n}</b>${rp(MENU[k].m*PAK)} per pak<br>Stok: ${G.gudang[k]||0} bahan, ${G.pots[k]||0} matang</div><div class="stp"><button data-kr="${k}" data-d="-1" aria-label="Kurangi ${MENU[k].n}">−</button><span>${keranjang[k]||0}</span><button data-kr="${k}" data-d="1" aria-label="Tambah ${MENU[k].n}">+</button></div></div>`).join('')}${G.kirim.length?`<p>Di jalan: ${G.kirim.map(b=>`${MENU[b.k].n} ${b.n} porsi`).join(', ')}.</p>`:''}<button class="big" data-pesan="1" ${!t||t>G.uang?'disabled':''}>${!t?'Pilih bahan dulu':t>G.uang?'Uang tidak cukup':`Pesan, ${rp(t)}`}</button>${t?`<p>Termasuk ongkos kirim ${rp(ONGKIR)}.</p>`:''}${titip?`<button class="alt" data-titip="1">Minta 1 pak bubur dulu, bayar nanti</button>`:''}` },
  warga:()=>Object.entries(WARGA).map(([k,w])=>`<div class="brs" style="grid-template-columns:64px 1fr"><span style="background:#cdeee7;border-radius:16px;overflow:hidden">${potret(w.rupa)}</span><div><b>${w.n}</b>${w.k}. Suka ${MENU[w.suka].n.toLowerCase()}.<div class="hati" role="img" aria-label="${Math.floor(G.hati[k])} dari 5 hati">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 20 18" class="${G.hati[k]>=i?'y':''}"><path d="M10 18Q-3 9 1 3q4-5 9 1 5-6 9-1 4 6-9 15z"/></svg>`).join('')}</div></div></div>`).join('')+'<p>Hati bertambah saat warga dilayani cepat atau dapat makanan kesukaannya.</p>',
  booth(){ const n=LEVEL[G.level]; return `<h3>Level ${G.level}: ${LEVEL[G.level-1].n}</h3><p>${LEVEL[G.level-1].isi}.</p>${n?`<div style="background:#fff0bd;border-radius:18px 18px 18px 5px;padding:14px;display:grid;gap:10px"><h3>Berikutnya: ${n.n}</h3><p>${n.isi}.</p><div class="bar"><i style="width:${Math.min(100,G.orang/n.orang*100)}%"></i></div><p>${Math.min(G.orang,n.orang)} dari ${n.orang} pembeli dilayani</p><button class="big" data-naik="1" ${G.orang<n.orang||G.uang<n.biaya?'disabled':''}>Naik level, ${rp(n.biaya)}</button></div>`:'<p>Level tertinggi di versi awal ini.</p>'}<h3>Harga jual</h3>${menus().map(k=>`<div class="brs">${cup(k)}<div><b>${MENU[k].n}</b>Modal ${rp(MENU[k].m)}</div><div class="stp"><button data-hg="${k}" data-d="-500" aria-label="Turunkan harga ${MENU[k].n}">−</button><span>${G.harga[k].toLocaleString('id-ID')}</span><button data-hg="${k}" data-d="500" aria-label="Naikkan harga ${MENU[k].n}">+</button></div></div>`).join('')}<p>Harga lebih tinggi menambah laba, tapi pembeli berkurang.</p>` },
  uang(){ const s=G.stat, mx=Math.max(1,...G.hist.map(h=>Math.abs(h[1]))); return `<h3>Tabungan sekolah Naya</h3><div class="bar"><i style="width:${Math.min(100,G.tabung/TABUNGAN*100)}%"></i></div><p>${rp(G.tabung)} dari ${rp(TABUNGAN)}</p><div class="row">${[25000,100000].map(n=>`<button class="alt" data-tb="${n}" ${G.uang<n||G.tabung>=TABUNGAN?'disabled':''}>Tabung ${rp(n)}</button>`).join('')}</div><h3>Hari ini</h3><dl><div><dt>Penjualan</dt><dd>${rp(s.omzet)}</dd></div><div><dt>Belanja bahan</dt><dd>${rp(-s.belanja)}</dd></div><div><dt>Lain-lain</dt><dd>${rp(s.lain)}</dd></div>${G.utang?`<div><dt>Belum dibayar ke pusat</dt><dd>${rp(G.utang)}</dd></div>`:''}</dl>${G.hist.length?`<h3>Hasil tiap hari, ribu rupiah</h3>${grafik(mx)}`:''}` },
};
const grafik=mx=>`<div class="hist">${G.hist.map(h=>`<div>${Math.round(h[1]/1000)}<i class="${h[1]<0?'min':''}" style="height:${Math.abs(h[1])/mx*74}px"></i>H${h[0]}</div>`).join('')}</div>`;
$('tirai').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!b.closest('#hp')) return; const d=b.dataset;
  if(d.x) return tutup(); if(d.tab) return hp(d.tab);
  if(d.kr) keranjang[d.kr]=clamp((keranjang[d.kr]||0)+ +d.d,0,6);
  if(d.pesan){ const ks=menus().filter(k=>keranjang[k]), t=ks.reduce((a,k)=>a+keranjang[k]*MENU[k].m*PAK,0)+ONGKIR; if(!ks.length||t>G.uang) return; uang(-t,'belanja'); ks.forEach(k=>G.kirim.push({k,n:keranjang[k]*PAK,t:KIRIM})); keranjang={}; simpan(); bunyi([523,659,784]); tutup(); return kata('Pesanan diterima pusat. Kurir segera berangkat.') }
  if(d.titip){ G.utang+=MENU.bubur.m*PAK; G.kirim.push({k:'bubur',n:PAK,t:KIRIM}); simpan(); tutup(); return kata('Pusat mengirim 1 pak bubur bayi. Dibayar otomatis saat akhir hari.') }
  if(d.hg){ const m=MENU[d.hg].h; G.harga[d.hg]=clamp(G.harga[d.hg]+ +d.d,Math.ceil(m*.6/500)*500,Math.floor(m*1.6/500)*500) }
  if(d.naik){ const n=LEVEL[G.level]; if(!n||G.orang<n.orang||G.uang<n.biaya) return; uang(-n.biaya,'modal'); G.level++; bangunBooth(G.level); segar(); simpan(); bunyi([523,659,784,1046]); return bicara('naya',`Wah, booth Bunda jadi ${n.n}! ${n.isi}.`,[['Terima kasih, Naya']]) }
  if(d.tb){ const n=Math.min(+d.tb,TABUNGAN-G.tabung); if(G.uang<n) return; uang(-n,'modal'); G.tabung+=n; bunyi([784,1046]); simpan(); if(G.tabung>=TABUNGAN&&!G.tamat){ G.tamat=true; simpan(); return bicara('naya',`Tabungannya penuh! Besok aku didaftarkan sekolah ya, Bunda? Terima kasih sudah jualan ${G.hari} hari buat aku.`,[['Peluk Naya',()=>bicara('tini',`Selamat, Bun! Satu kampung ikut senang. ${G.orang} orang sudah makan bubur buatan Bunda.`,[['Lanjut berjualan']])]]) } }
  hp();
});

// ---------- Hari ----------
function akhirHari(){
  const s=G.stat, sisa=total(G.pots), tray=G.tray.length; if(G.utang&&G.uang>=G.utang){ uang(-G.utang,'belanja'); G.utang=0 }
  const ganti=Math.round(Object.entries(G.pots).reduce((a,[k,n])=>a+MENU[k].m*n,0)/2); if(ganti) uang(ganti,'ganti');
  const h=s.omzet-s.belanja+s.lain+ganti; G.hist=[...G.hist,[G.hari,h]].slice(-7); const mx=Math.max(1,...G.hist.map(x=>Math.abs(x[1]))), stok=total(G.gudang);
  const cat=s.pergi>3?'Banyak pembeli pergi. Siapkan panci sebelum membuka booth, dan pakai dua slow cooker sekaligus.':sisa>10?`${sisa} porsi matang tidak terjual. Bubur harus segar setiap hari, jadi pusat hanya mengganti separuh modalnya. Masak bertahap ya.`:h<0?'Uang keluar lebih besar karena belanja stok. Bahan di rak masih bisa dipakai besok.':'Hari yang baik. Naya bangga sama Bunda.';
  const t=buka(`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:20px 32px"><section style="display:grid;gap:10px;align-content:start"><h2>Akhir hari ke-${G.hari}</h2><p class="sum ${h<0?'min':''}">${rp(h)}</p><dl><div><dt>Penjualan</dt><dd>${rp(s.omzet)}</dd></div><div><dt>Belanja bahan</dt><dd>${rp(-s.belanja)}</dd></div>${ganti?`<div><dt>Ganti sisa matang</dt><dd>${rp(ganti)}</dd></div>`:''}${s.lain?`<div><dt>Lain-lain</dt><dd>${rp(s.lain)}</dd></div>`:''}<div><dt>Pembeli dilayani</dt><dd>${s.orang}</dd></div><div><dt>Pembeli pergi</dt><dd>${s.pergi}</dd></div><div><dt>Bahan tersisa di rak</dt><dd>${stok} porsi</dd></div></dl></section><section style="display:grid;gap:14px;align-content:start"><p style="background:#fff0bd;border-radius:16px 16px 16px 5px;padding:12px 14px">${cat}</p><h3>Hasil tiap hari, ribu rupiah</h3>${grafik(mx)}<button class="big" id="besok">Hari berikutnya</button></section></div>`,'panel lebar');
  $('besok').onclick=()=>{ tutup(); hariBaru() };
  // simpan sudah dalam keadaan pagi berikutnya, supaya aman kalau halaman ditutup di sini
  G.hari++; G.menit=BUKA; G.pots={}; G.tray=[]; G.buka=false; G.stat=st0(); G.temu={}; G.hujan=G.hari>2&&Math.random()<.22; G.masak=G.masak.map(c=>c&&c.t>=MATANG?null:c);
  if(G.hold?.t==='panci') G.hold=null; if(G.kirim.length){ G.kirim.forEach(b=>G.boxes.push({k:b.k,n:b.n})); G.kirim=[] }
  const c=CERITA.find(c=>c.hari===G.hari&&!G.cerita.includes(c.id)), r=CERITA.filter(c=>!c.hari&&c.id!==G.cerita[G.cerita.length-1]); G.acara=c?c.id:G.hari>8&&Math.random()<.6?pick(r).id:null; simpan(); bunyi(h>=0?[523,659,784]:[330,262]);
}
function hariBaru(){ bersihOrang(); Object.assign(PLAYER,{x:0,z:-2.4,yaw:PI,pitch:-.1}); tulisPapan(); segar(); kata(`Hari ke-${G.hari}. ${G.hujan?'Hujan, pembeli lebih sedikit.':'Cuaca cerah.'}${berlaku('viral')?' Video Mbak Wulan tayang, bakal ramai!':''}${G.borongan===G.hari?' Ingat, 10 porsi bubur untuk Pak RT jam 9.':''}`); simpan() }
function bersihOrang(){ [...orangs].forEach(hilang); slot=[null,null,null]; if(kurir){ buang(kurir.m); kurir=null } }

// ---------- Layar ----------
const BINTANG='<svg viewBox="0 0 100 19" fill="C">'+[0,1,2,3,4].map(i=>`<path transform="translate(${i*20.2} 0)" d="M9.5 0l2.9 6.300 6.600.8-4.900 4.700 1.300 6.800-5.900-3.400-5.900 3.400 1.300-6.800L0 7.100l6.600-.8z"/>`).join('')+'</svg>';
const IK={hp:'<svg viewBox="0 0 20 30"><rect width="20" height="30" rx="4" fill="#17211f"/><rect x="2" y="4" width="16" height="20" fill="#ffc928"/><circle cx="10" cy="27" r="1.5" fill="#fff"/></svg>',dapur:'<svg viewBox="0 0 30 26"><path d="M4 9h22v10q0 6-6 6H10q-6 0-6-6z" fill="#e2453a"/><path d="M0 11h5v4H0zM25 11h5v4h-5z" fill="#12332f"/><path d="M3 5h24v4H3zM12 0h6v5h-6z" fill="#8fa0a5"/></svg>',booth:'<svg viewBox="0 0 30 28"><path d="M1 0h28v8H1z" fill="#ffc928"/><path d="M3 8h3v9H3zM24 8h3v9h-3z" fill="#8fa0a5"/><path d="M1 16h28v11H1z" fill="#12b3a2"/><path d="M1 14h28v3H1z" fill="#0a5c54"/></svg>',tutup:'<svg viewBox="0 0 28 28"><path d="M14 1L6 9M14 1l8 8" stroke="#5b4636" stroke-width="2" fill="none"/><rect x="1" y="9" width="26" height="17" rx="3" fill="#c22f22"/><path d="M6 17.5h16" stroke="#fff" stroke-width="4"/></svg>'};
let fokus=null, modeLama='';
const diBooth=()=>PLAYER.z<1&&Math.hypot(PLAYER.x,PLAYER.z-.6)<2.2, layan=()=>G.buka&&diBooth()&&!G.hold;
function hud(){
  if(!G||mode!=='main') return; const L=LEVEL[G.level], set=(id,v)=>{ if($(id).innerHTML!==v) $(id).innerHTML=v };
  set('hJam',jam(G.menit)); set('hHari',`Hari ${G.hari}, ${G.hujan?'hujan':'cerah'}`); $('hUang').firstChild.textContent=rp(G.uang);
  set('hRep',BINTANG.replace('"C"','"#d5dfdc"')+`<i style="width:${G.rep/5*100}%">${BINTANG.replace('"C"','"#f09a00"')}</i>`); $('hRep').setAttribute('aria-label',koma(G.rep)+' dari 5 bintang');
  set('hLv',L?`Level ${G.level}, ${Math.min(G.orang,L.orang)}/${L.orang} pembeli`:`Level ${G.level}, tabungan`); $('hLvB').style.width=Math.min(100,L?G.orang/L.orang*100:G.tabung/TABUNGAN*100)+'%';
  const y=layan(), ms=menus(), siapNaik=L&&G.orang>=L.orang&&G.uang>=L.biaya, habis=!total(G.gudang)&&!G.kirim.length&&!G.boxes.length&&total(G.pots)<8; $('hud').classList.toggle('layan',y);
  const antre=slot.filter(o=>o&&o.sabar!==undefined&&o.isi); if(!antre.includes(fokus)) fokus=antre.sort((a,b)=>a.sabar-b.sabar)[0]||null;
  const n=(a,k)=>a.filter(x=>x===k).length, kurang=k=>fokus&&n(fokus.isi,k)>n(G.tray,k);
  const kartu=k=>`<button class="pot ${(G.pots[k]||0)>0?'':'no'} ${kurang(k)?'butuh':''}" data-k="${k}">${cup(k)}<span>${MENU[k].n}<small>${harga(k).toLocaleString('id-ID')}</small></span><em>${G.pots[k]||0}</em></button>`, t=Math.ceil(ms.length/2);
  set('rakL',y?ms.slice(0,t).map(kartu).join(''):''); set('rakR',y?ms.slice(t).map(kartu).join(''):'');
  const beda=y&&fokus?G.tray.filter((k,i)=>n(G.tray.slice(0,i+1),k)>n(fokus.isi,k)):G.tray; $('nota').hidden=!y||!fokus; $('hud').classList.toggle('ada',y&&!!fokus);
  if(y&&fokus){ const u=[...new Set(fokus.isi)], ok=!beda.length&&G.tray.length===fokus.isi.length; set('nota',`<h3>${fokus.nama||'Pesanan pembeli'}</h3><ul>${u.map(k=>{ const a=Math.min(n(G.tray,k),n(fokus.isi,k)),b=n(fokus.isi,k); return `<li class="${a===b?'ok':''}">${cup(k)}${a}/${b}</li>` }).join('')}</ul><button class="big" id="nBeri" ${ok?'':'disabled'}>Berikan</button>`) }
  $('tangan').hidden=!beda.length&&!G.hold; set('tangan',G.hold?`${G.hold.t==='kardus'?'Kardus':'Panci'} ${MENU[G.hold.k].n}, ${G.hold.n} porsi`:beda.map(k=>`<button data-k="${k}" aria-label="Kembalikan ${MENU[k].n}">${cup(k)}</button>`).join('')+`<span>${y&&fokus?'tidak dipesan, tekan untuk mengembalikan':'di tangan'}</span>`);
  const b=(id,l,x='')=>`<button class="ico" data-d="${id}">${IK[id]}${l}${x}</button>`; set('dokL',y?b('tutup','Tutup'):''); set('dokR',(y?'':b('booth','Booth'))+b('dapur','Dapur')+b('hp','HP',siapNaik||habis?'<b></b>':''));
}
$('tangan').onclick=e=>{ const b=e.target.closest('[data-k]'); if(b&&!panel){ const k=b.dataset.k; G.tray.splice(G.tray.lastIndexOf(k),1); G.pots[k]=(G.pots[k]||0)+1; segar(); bunyi([300]) } };
for(const i of ['rakL','rakR']) $(i).onclick=e=>{ const b=e.target.closest('[data-k]'); if(b&&!panel) ambil(b.dataset.k) };
$('nota').onclick=e=>{ if(e.target.closest('#nBeri')&&fokus&&!panel) beri(fokus) };
const keTempat=(at,p,y)=>{ if(Math.hypot(at[0]-PLAYER.x,at[1]-PLAYER.z)<.4) PLAYER.lihat={p,y}; else menuju(at,{p,y,go(){},label:()=>'',tempat:1}) };
for(const i of ['dokL','dokR']) $(i).onclick=e=>{ const d=e.target.closest('[data-d]')?.dataset.d; if(!d||panel) return; if(d==='hp') hp(); else if(d==='dapur') keTempat([-3.4,-1.15],V(-3.4,-2.75),1.05); else if(d==='booth') keTempat([0,-.3],V(0,2.5),1.12); else acts.find(a=>a.label()==='Tutup booth')?.go() };
// Layar penuh: Android dan laptop lewat tombol; iPhone lewat Tambah ke Layar Utama
const akar=document.documentElement, bisaPenuh=!!(akar.requestFullscreen||akar.webkitRequestFullscreen), sudahPenuh=()=>!!(document.fullscreenElement||document.webkitFullscreenElement), aplikasi=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
async function layarPenuh(){ if(aplikasi()&&!sudahPenuh()) return; try{ if(!sudahPenuh()) await (akar.requestFullscreen?akar.requestFullscreen({navigationUI:'hide'}):akar.webkitRequestFullscreen()) }catch{ return } try{ await screen.orientation.lock('landscape') }catch{} ukuran() }
$('penuh').onclick=()=>{ if(panel) return; if(!bisaPenuh){ const t=buka('<h2>Layar penuh di iPhone</h2><p>Tekan tombol Bagikan di Safari, lalu pilih Tambah ke Layar Utama. Buka game dari ikon barunya, nanti tampil layar penuh. Kemajuan di ikon itu tersimpan terpisah.</p><button class="big" id="pO">Mengerti</button>'); $('pO').onclick=tutup; return } if(sudahPenuh()) (document.exitFullscreen||document.webkitExitFullscreen).call(document); else layarPenuh() };
for(const n of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(n,()=>setTimeout(ukuran,150)); addEventListener('orientationchange',()=>setTimeout(ukuran,250));
$('aksi').onclick=()=>{ if(aktif&&!panel) aktif.go() };
$('menu').onclick=()=>{ if(panel) return; const t=buka(`<h2>Istirahat dulu</h2><p>Waktu berhenti. Permainan tersimpan otomatis di browser ini.</p><p>Geser layar untuk melihat sekeliling, tekan benda atau orang untuk memakainya. Di laptop: W A S D untuk berjalan, E untuk aksi, H untuk HP, F untuk layar penuh.</p><button class="big" id="mL">Lanjut</button><button class="alt" id="mS">${G.mute?'Nyalakan':'Matikan'} suara</button><button class="alt" id="mR">Main dari awal</button>`); $('mL').onclick=tutup; $('mS').onclick=()=>{ G.mute=!G.mute; simpan(); tutup() }; $('mR').onclick=ulang };
function ulang(){ buka('<h2>Main dari awal?</h2><p>Uang, level, tabungan, dan persahabatan dengan warga yang tersimpan akan dihapus.</p><button class="big" id="uB">Batal</button><button class="alt" id="uY">Hapus dan mulai baru</button>'); $('uB').onclick=tutup; $('uY').onclick=()=>{ tutup(); G=baru(); if(saingan){ buang(saingan); saingan=null } bangunBooth(1); masuk() } }

// ---------- Kendali ----------
let drag=null; const cv=$('cv'), sinar=new T3.Raycaster();
cv.addEventListener('pointerdown',e=>{ drag={id:e.pointerId,x:titikLayar(e)[0],y:titikLayar(e)[1],j:0}; try{cv.setPointerCapture(e.pointerId)}catch{} });
cv.addEventListener('pointermove',e=>{ if(!drag||drag.id!==e.pointerId||mode!=='main'||panel) return; const [ex,ey]=titikLayar(e),dx=ex-drag.x,dy=ey-drag.y; drag.j+=Math.abs(dx)+Math.abs(dy); drag.x=ex; drag.y=ey; if(drag.j>8){ PLAYER.yaw+=dx*.0052; PLAYER.pitch=clamp(PLAYER.pitch+dy*.0042,-1.2,.8); if(jalan) jalan.lihat=null } });
cv.addEventListener('pointerup',e=>{ if(drag&&drag.id===e.pointerId&&drag.j<=8&&mode==='main'&&!panel) tekan(...titikLayar(e)); drag=null }); cv.addEventListener('pointercancel',()=>drag=null);
function tekan(x,y){
  sinar.setFromCamera({x:x/LAYAR.w*2-1,y:1-y/LAYAR.h*2},kam); let h=sinar.intersectObjects(acts.map(a=>a.hit)).map(i=>i.object.userData.a).find(a=>a.label()||a.o);
  if(!h) h=acts.find(a=>{ if(!a.o?.l) return false; const v=a.o.m.position.clone(); v.y=1.98; v.project(kam); return v.z<1&&Math.abs((v.x+1)/2*LAYAR.w-x)<70&&Math.abs((1-v.y)/2*LAYAR.h-y)<42 });
  if(h){ if(jarak(h)<(h.jauh||2.5)) h.go(); else menuju(h.at,h); return }
  const r=sinar.ray; if(r.direction.y<-.05){ const t=-r.origin.y/r.direction.y, p=r.at(t,new T3.Vector3()); if(t<16) menuju([p.x,p.z]) }
}
const jarak=a=>Math.hypot(a.p.x-PLAYER.x,a.p.z-PLAYER.z);
function menuju(at,a){ const p=[]; if((PLAYER.z<1.2)!==(at[1]<1.2)) p.push([4,PLAYER.z<1.2?.6:2],[4,PLAYER.z<1.2?2:.6]); p.push(at); jalan={p,a,lihat:1,t:0} }
const st=$('stik'); let sid=null; const gst=e=>{ const r=st.getBoundingClientRect(); const q=r.width/2.6; let x=(e.clientX-r.left-r.width/2)/q,y=(e.clientY-r.top-r.height/2)/q; if(LAYAR.putar) [x,y]=[y,-x]; const l=Math.max(1,Math.hypot(x,y)); stik=[x/l,y/l]; st.firstChild.style.transform=`translate(${stik[0]*2.3}rem,${stik[1]*2.3}rem)`; jalan=null };
st.addEventListener('pointerdown',e=>{ sid=e.pointerId; st.setPointerCapture(sid); gst(e) }); st.addEventListener('pointermove',e=>{ if(e.pointerId===sid) gst(e) }); for(const n of ['pointerup','pointercancel']) st.addEventListener(n,()=>{ sid=null; stik=[0,0]; st.firstChild.style.transform='' });
addEventListener('keydown',e=>{ if(mode!=='main'||e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key.toLowerCase(); if(panel){ if(k==='escape'&&$('hp')) tutup(); return } if(k==='e'&&!e.repeat) $('aksi').click(); else if(k==='h') hp(); else if(k==='f') $('penuh').click(); else if(k==='escape') $('menu').click(); else if(/^[1-6]$/.test(k)&&layan()){ const m=menus()[k-1]; if(m) ambil(m) } else { keys[k]=1; if(k.startsWith('arrow')) e.preventDefault() } }); addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]); addEventListener('blur',()=>keys={});
function gerakPemain(dt){
  const P=PLAYER; let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stik[1], s=(keys.d?1:0)-(keys.a?1:0)+stik[0]; if(keys.arrowleft) P.yaw+=dt*2; if(keys.arrowright) P.yaw-=dt*2;
  const v=3.4*dt; if(f||s){ jalan=null; const l=Math.max(1,Math.hypot(f,s)); f/=l; s/=l; geser(P,(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s)*v,(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s)*v); P.goyang=(P.goyang||0)+dt }
  else if(jalan){ const t=jalan.p[0], dx=t[0]-P.x,dz=t[1]-P.z,d=Math.hypot(dx,dz); jalan.t+=dt; P.goyang=(P.goyang||0)+dt;
    if(d<.12||jalan.t>9){ jalan.p.shift(); jalan.t=0; if(!jalan.p.length){ const a=jalan.a; jalan=null; if(a?.tempat) P.lihat=a; else if(a&&acts.includes(a)){ P.lihat=a; if(jarak(a)<(a.jauh||2.5)&&(a.label()||a.o)) a.go() } } }
    else { const x=P.x,z=P.z; geser(P,dx/d*Math.min(v,d),dz/d*Math.min(v,d)); if(Math.hypot(P.x-x,P.z-z)<v*.1) jalan.t+=dt*8; if(jalan.lihat) P.yaw+=sudut(Math.atan2(-dx,-dz)-P.yaw)*Math.min(1,dt*7) } }
  if(P.lihat){ const a=P.lihat, dx=a.p.x-P.x,dz=a.p.z-P.z, q=sudut(Math.atan2(-dx,-dz)-P.yaw), w=Math.atan2((a.y||1)-1.5,Math.hypot(dx,dz))-P.pitch; P.yaw+=q*Math.min(1,dt*9); P.pitch+=w*Math.min(1,dt*9); if(Math.abs(q)+Math.abs(w)<.04||drag||f||s) P.lihat=null }
}
function cariAktif(){ let b=null,n=.62; for(const a of acts){ const d=jarak(a); if(d>(a.jauh||2.5)) continue; const v=new T3.Vector3(a.p.x-PLAYER.x,(a.y||1)-1.5,a.p.z-PLAYER.z).normalize(), k=kam.getWorldDirection(new T3.Vector3()).angleTo(v); if(k<n&&a.label()){ n=k; b=a } } aktif=b; const e=$('aksi'); e.hidden=!b; if(b&&e.textContent!==b.label()) e.textContent=b.label() }

// ---------- Waktu ----------
function maju(dt){ // logika permainan, dipanggil hanya saat tidak ada panel
  const m0=Math.floor(G.menit/10); G.menit+=dt/MENIT; if(Math.floor(G.menit/10)!==m0) hud(); const dm=dt/MENIT;
  for(const c of G.masak) if(c&&c.t<MATANG&&(c.t+=dm)>=MATANG){ bunyi([784,988]); kata(`${MENU[c.k].n} sudah matang.`) }
  if(G.kirim.length&&!kurir){ G.kirim.forEach(b=>b.t-=dm); if(G.kirim[0].t<=0){ const m=motor3('#2f9e37',1); m.position.set(-42,0,5.9); m.rotation.y=PI/2; layar.add(m); kurir={m,s:0} } }
  if(kurir){ const p=kurir.m.position; if(kurir.s===0){ p.x+=Math.min(12*dt,4-p.x); if(p.x>=3.99){ kurir.s=2; G.boxes.push(...G.kirim.splice(0).map(b=>({k:b.k,n:b.n}))); segar(); simpan(); kata('Paket, Bun! Saya taruh dekat gerbang ya.','Kurir'); bunyi([660,520,660]) } } else if(kurir.s>0){ kurir.s-=dt; if(kurir.s<=0) kurir.s=-1 } else { p.x+=12*dt; if(p.x>50){ buang(kurir.m); kurir=null } } }
  urusPelanggan(dt); urusCerita(); if(G.menit>=MALAM&&!panel){ if(G.buka){ G.buka=false; tulisPapan() } bicara('naya','Bunda, sudah malam. Ayo istirahat.',[['Istirahat dan akhiri hari',akhirHari]]) }
  if((simpanT+=dt)>5){ simpanT=0; simpan() }
}
let akhir=0;
function putaran(t){ requestAnimationFrame(putaran); const dt=Math.min(.05,(t-akhir)/1000||0); akhir=t; T+=dt;
  if(mode==='main'&&!panel){ gerakPemain(dt); maju(dt) } if(!panel) gerakOrang(dt); hias(dt); if(renderer) renderer.render(layar,kam) }
function hias(dt){
  const P=PLAYER; if(mode==='judul'){ const w=LAYAR.w>560; kam.position.set((w?3.1:1.9)+Math.sin(T*.18)*.5,w?1.9:2,w?6.6:7.4); kam.lookAt(w?-1.75:0,w?1.25:.35,0) }
  else { kam.position.set(P.x,1.5+Math.sin((P.goyang||0)*11)*.018,P.z); kam.rotation.set(P.pitch,P.yaw,0); if(!panel) cariAktif(); else $('aksi').hidden=true;
    const g=tugas(), e=$('tugas'); if(e.dataset.t!==g[0]){ e.dataset.t=g[0]; e.innerHTML='<small>Tugas berikutnya</small>'; e.append(g[0]) } panah.visible=g.length>1; if(panah.visible) panah.position.set(g[1],g[2]+Math.sin(T*4)*.07,g[3]);
    const d=layan()+'|'+slot.filter(o=>o&&o.isi).length; if(d!==modeLama){ modeLama=d; hud() } }
  bunda.visible=mode==='judul'; langkah(bunda,T,false); langkah(naya,T,false); naya.rotation.y=Math.sin(T*.5)*.3;
  for(const o of kompor){ const c=G.masak[o.i]; if(!c||!o.l) continue; const v=Math.min(100,Math.floor(c.t/MATANG*20)*5); if(v!==o.v){ o.v=v; o.l.gambar((x,w,h)=>{ x.fillStyle='#fff'; bulat(x,2,2,w-4,h-4,22); x.fillStyle=v>=100?'#1c6b23':'#12332f'; x.font='600 27px Fredoka, sans-serif'; x.textAlign='center'; x.fillText(v>=100?'Matang':`Dimasak ${v}%`,w/2,41) }) } }
  for(const a of ayams){ const p=a.m.position; a.t-=dt; if(a.t<0){ a.t=rnd(1,5); a.g=Math.random()<.6?[rnd(-6.5,6.5),rnd(-1.8,.6)]:null } if(a.g){ const dx=a.g[0]-p.x,dz=a.g[1]-p.z,l=Math.hypot(dx,dz); if(l<.1) a.g=null; else { p.x+=dx/l*dt*.6; p.z+=dz/l*dt*.6; belok(a.m,Math.atan2(dx,dz),dt); p.y=Math.abs(Math.sin(T*12))*.03 } } else a.m.rotation.x=Math.max(0,Math.sin(T*5+a.f))*.35 }
  motorLewat.position.x+=motorLewat.v*dt; if(Math.abs(motorLewat.position.x)>75){ motorLewat.v*=-1; motorLewat.position.z=motorLewat.v>0?6.6:8.6; motorLewat.rotation.y=motorLewat.v>0?PI/2:-PI/2 }
  aturCahaya(mode==='judul'?450:G.menit,mode!=='judul'&&G.hujan); if(hujanObj.visible) hujanObj.position.set(kam.position.x,-(T*9%3),kam.position.z);
}
function masuk(){ mode='main'; $('judul').hidden=true; $('hud').hidden=false; if(G.cerita.includes('saingan')) pasangSaingan(); hariBaru(); if(G.hari===1&&!G.stat.orang&&G.uang===150000) bicara('naya','Bunda, hari ini kita mulai jualan ya? Bahannya bisa dipesan lewat HP Bunda. Mulai dari bubur bayi dan nasi tim.',[['Buka HP',()=>{ keranjang={bubur:2,tim:1}; hp('belanja') }]]) }
async function start(d){
  const s=d&&d.v===1?d:muatSimpan(); G=s||baru(); ukuran();
  try{ await bangunDunia($('cv')) }catch(e){ console.error(e); $('go').textContent='Tidak bisa dimuat'; $('catat').textContent='Browser ini tidak bisa menampilkan gambar 3D. Coba perbarui Chrome atau Safari, lalu buka lagi.'; return }
  kotak.push([-1.6,1.6,.78,1.65]); bangunBooth(G.level);
  naya=orang3(RUPA_LAIN.naya.rupa,.72); naya.position.set(1.75,.02,-2.55); layar.add(naya); bunda=orang3({t:'jilbab',k:'#edbd92',j:'#a8745a',b:'#2f9e37',r:'#2f9e37',celemek:1}); bunda.position.set(0,.05,.45); layar.add(bunda);
  for(const c of ['#f4efe2','#a9582c','#e9c27a']){ const m=ayam3(c); m.position.set(rnd(-5,5),0,rnd(-1.5,.4)); layar.add(m); ayams.push({m,t:rnd(0,3),f:rnd(0,6)}) }
  panah=new Bentuk().add(G3.ker,'#ee6c0c',0,0,0,.13,.26,.13,PI).mesh({cast:false}); panah.material=new T3.MeshBasicMaterial({color:0xff7a1a}); layar.add(panah); panah.visible=false;
  motorLewat=motor3('#e2453a'); motorLewat.position.set(-60,0,6.6); motorLewat.rotation.y=PI/2; motorLewat.v=9; layar.add(motorLewat);
  segar(); tulisPapan(); const b=$('go'); b.disabled=false; b.textContent=s?`Lanjut hari ke-${G.hari}`:'Mulai cerita'; b.onclick=()=>{ if(sentuh) layarPenuh(); masuk() }; if(!bisaPenuh&&!aplikasi()&&sentuh) $('catat').textContent+=' Di iPhone, tekan Bagikan lalu Tambah ke Layar Utama supaya layar penuh.'; if(s){ $('anew').hidden=false; $('anew').onclick=ulang }
  requestAnimationFrame(putaran);
}
const hot=window.claude?.hot; hot?.snapshot(()=>G); if(hot?.ready) hot.ready(start); else start(hot?.data);
