'use strict';
// Semua angka dan cerita yang mudah diubah ada di file ini.
// Asli dari situs Nayz Spot: harga & modal bubur bayi (5.000 / 2.333). Angka lain karangan untuk game.
// m = modal per porsi, h = harga normal, w = seberapa sering dipesan, lv = level booth yang membukanya
const MENU = {
  bubur:  {n:'Bubur bayi',    m:2333, h:5000,  w:10, lv:1, c:'#e2453a', isi:'#fff3d2'},
  tim:    {n:'Nasi tim',      m:2800, h:6500,  w:8,  lv:1, c:'#1f8fd6', isi:'#d9a866'},
  lauk:   {n:'Lauk',          m:1500, h:4000,  w:6,  lv:2, c:'#ee6c0c', isi:'#a5521d'},
  mashed: {n:'Mashed potato', m:3400, h:9000,  w:7,  lv:2, c:'#3fae49', isi:'#ffe680'},
  mac:    {n:'Mac & cheese',  m:4200, h:11000, w:7,  lv:3, c:'#7b57c2', isi:'#f58b1f'},
  camilan:{n:'Camilan',       m:1800, h:5000,  w:5,  lv:3, c:'#e5588f', isi:'#ffd3e2'},
};
const PAK = 10, ONGKIR = 2000;       // porsi per box, ongkos kirim
const KIRIM = 15, MATANG = 26;       // lama kirim & masak (menit game, malam hari)
const MENIT = .42, MENIT_JUAL = 1.05; // detik nyata per menit game: malam, dan saat jualan
const MALAM = 1140, BUKA = 360, TUTUP = 540; // 19.00 persiapan, 06.00 booth buka, 09.00 booth tutup
const LEVEL = [
  {n:'Booth Paket Cuan', isi:'Bubur bayi dan nasi tim, 2 slow cooker'},
  {n:'Booth Etalase',    isi:'Menu lauk dan mashed potato, 3 slow cooker, etalase kaca', orang:45, biaya:350000},
  {n:'Booth Juragan',    isi:'Menu mac & cheese dan camilan, QRIS, roll banner, payung', orang:130, biaya:900000},
];
const TABUNGAN = 1000000;

// Warga yang punya hati di buku pelanggan. mulai = hari pertama ia ikut membeli sendiri, butuh = pilihan cerita yang harus terjadi
const WARGA = {
  tini:  {n:'Bu Tini',      k:'Tetangga sebelah, ibunya Gilang', suka:'bubur', mulai:2, rupa:{t:'jilbab',j:'#4f8f8b',b:'#c98592',k:'#d9a27a',a:'#e7c65a',g:1.1,h:.96},
    kata:['Gilang lagi mau makan, nih. Alhamdulillah.','Tadi malah minta nambah, lho.','Saya cerita ke temen arisan, ya, Bun.','Kalau butuh apa-apa, ketuk aja.']},
  enok:  {n:'Nenek Enok',   k:'Mengasuh cucunya, Dafa', suka:'bubur', sabar:1.6, mulai:4, rupa:{t:'nenek',b:'#7d4a60',r:'#6b5138',j:'#c4b08f',k:'#b98259',u:1,h:.93},
    kata:['Jangan panas-panas, ya, Neng.','Dafa mah kalau bubur ini diem.','Pelan-pelan aja, Neng. Nenek nggak buru-buru.','Neng udah sarapan belum?']},
  dadang:{n:'Pak Dadang',   k:'Tukang ojek pangkalan, ayahnya Ujang', suka:'tim', sabar:.7, mulai:4, rupa:{t:'ayah',b:'#3c7a4b',r:'#3b3f45',k:'#9c6a45',kumis:1,jaket:1,u:.45,helm:'#2b2f33'},
    kata:['Tim satu, Bun. Buru-buru, nih.','Ujang nungguin.','Motor nyala, Bun. Kalau mati, repot.','Makasih, Bun. Pas banget.']},
  wirya: {n:'Pak RT Wirya', k:'Ketua RT 03 dan pengurus posyandu', suka:'tim', mulai:11, rupa:{t:'ayah',b:'#8f7f5c',r:'#2f3440',k:'#b57f57',kcm:1,u:.8,peci:1,kemeja:1,g:1.12,panjang:1},
    kata:['Usaha warga harus didukung.','Pulpen saya ada yang lihat?','Bersih tempatnya. Pertahankan.','Saya beli sebagai warga, bukan sebagai RT.']},
  wulan: {n:'Mbak Wulan',   k:'Ibu muda yang suka bikin video', suka:'mashed', mulai:6, rupa:{t:'jilbab',j:'#c9a24d',b:'#6f6388',k:'#e2b48c',a:'#8fb9c9',g:.94,h:1.02},
    kata:['Hari ini aku nggak videoin, kok. Beli doang.','Bayiku tidur dua jam, Bun. Rekor!','Enak ya, di sini rame.','Bun, makasih, ya, waktu itu.']},
  yayan: {n:'Yayan',        k:'Dulu satu pabrik dengan Sari', suka:'bubur', mulai:14, butuh:'menyapa', rupa:{t:'ayah',b:'#4a6f9c',r:'#3a3d44',k:'#a8744c',jenggot:1,lengan:'pendek',g:.92,h:1.03},
    kata:['Rini titip salam, Mbak.','Saya beli buat contoh, Mbak. Eh, bukan nyontek.','Kipasnya udah nggak ada, ya, sekarang.','Lipatan lapnya masih sama, Mbak.']},
  imas:  {n:'Ceu Imas',     k:'Pemilik warung nasi uduk', suka:'tim', mulai:17, butuh:'berdamai', rupa:{t:'jilbab',j:'#7a3f3a',b:'#a65f3f',k:'#c08a60',u:.6,g:1.16,h:.98,celemek:'#d8cdb4'},
    kata:['Yang ini kurang asin. Ya iya, buat bayi.','Ibunya suruh makan di saya.','Bangkunya jangan ditarik-tarik.','Rame, ya. Bagus.']},
  iwan:  {n:'Bang Iwan',    k:'Badannya besar, takut kucing', suka:'tim', mulai:15, butuh:'sarapan', rupa:{t:'ayah',b:'#24262b',r:'#33363c',k:'#8f5f3e',jenggot:1,tato:1,lengan:'pendek',g:1.24,h:1.1,botak:1},
    kata:['Bayar, nih. Beneran bayar.','Buat ponakan.','Ada kucing nggak di sini?','Aman, Bu.']},
};
// Tokoh lain dalam cerita
const TOKOH = {
  sari:  {n:'Bunda Sari', rupa:{t:'jilbab',j:'#8c6a57',b:'#466b57',k:'#d8a47c',celemek:1}},
  naya:  {n:'Naya',       rupa:{t:'anak',k:'#dcab83',b:'#d9a63a',r:'#5d7f92'}, skala:.7},
  fajar: {n:'Fajar, kurir', rupa:{t:'ayah',b:'#2f8a48',r:'#2f3f63',k:'#b98259',jaket:1,topi:'#2f8a48',g:.92}},
  guru:  {n:'Bu Guru',    rupa:{t:'jilbab',j:'#5f7fa6',b:'#e3dccb',r:'#38486a',k:'#cf9c74',kcm:1}},
  ibu:   {n:'Pembeli',    rupa:{t:'jilbab',j:'#5b5f7a',b:'#9a6b62',k:'#cf9c74',a:'#cfe0b4'}},
  baru:  {n:'Pembeli baru', rupa:{t:'jilbab',j:'#a9b7a0',b:'#7a8f9c',k:'#dcab83',a:'#e9b8bf'}},
  enokb: {n:'Nenek Enok', rupa:{...WARGA.enok.rupa,a:'#a9c48b'}},
  arif:  {n:'Mas Arif',   rupa:{t:'ayah',b:'#5a6f86',r:'#33363c',k:'#a8744c',jenggot:1,u:.15}},
  ratna: {n:'Bidan Ratna', rupa:{t:'jilbab',j:'#f0ece2',b:'#7fa6b3',k:'#cf9c74',u:.35,kcm:1}},
  ujang: {n:'Ujang',      rupa:{t:'balita',b:'#e07b3c',r:'#4a5a78',k:'#a8744c',helm:'#e2b52f'}, skala:.55},
  kurir: {n:'Kurir',      rupa:{t:'ayah',b:'#2f8a48',r:'#2f3f63',k:'#b98259'}},
};
// Ramainya pagi menurut cerita, hari 1-18
const RAMAI = {2:1.1,7:.85,8:.9,9:1.15,10:1.15,11:.95,14:1.2,15:0,16:.6};
const NAYA = ['Bunda, aku mau sekolah yang ada perosotannya!','Tadi aku hitung ayamnya, ada tiga!','Bunda capek? Sini aku pijat.','Kalau kalengnya penuh, tasku warna kuning, ya?','Aku udah bisa nulis nama sendiri: N-A-Y-A.'];
