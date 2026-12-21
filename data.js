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
  {n:'Booth Etalase',    isi:'Menu lauk dan mashed potato, 3 slow cooker, etalase kaca', orang:45, biaya:250000},
  {n:'Booth Juragan',    isi:'Menu mac & cheese dan camilan, QRIS, roll banner, payung', orang:130, biaya:600000},
];
const TABUNGAN = 1000000;

const WARGA = {
  tini:  {n:'Bu Tini',      k:'Tetangga sebelah, ibunya Gilang', suka:'bubur', rupa:{t:'jilbab',j:'#1f7a8c',b:'#ffb1c8',r:'#2f3f63',k:'#e3a878',a:'#ffd44d'},
    kata:['Gilang baru belajar makan, Bun. Semoga cocok ya.','Tadi Gilang habis semangkuk. Biasanya dilepeh terus!','Saya ceritakan ke grup arisan ya, biar pada mampir.','Kalau butuh apa-apa, ketuk saja rumah saya.']},
  dadang:{n:'Pak Dadang',   k:'Tukang ojek pangkalan, selalu buru-buru', suka:'tim', sabar:.7, rupa:{t:'ayah',b:'#2f9e37',r:'#3b3b40',k:'#cf9163'},
    kata:['Cepat ya, Bun. Ada penumpang nunggu.','Anak saya si Ujang suka yang ada wortelnya.','Penumpang saya sering tanya bubur ini, saya tunjukkan jalannya.','Kalau kurir telat, bilang saya saja.']},
  enok:  {n:'Nenek Enok',   k:'Mengasuh cucu sendirian', suka:'bubur', sabar:1.6, rupa:{t:'nenek',b:'#8a3b62',r:'#6a7b3a',k:'#e3a878',a:'#b5e08a'},
    kata:['Pelan-pelan saja, Neng. Nenek tidak buru-buru.','Cucu Nenek ditinggal ibunya kerja di kota.','Dulu Nenek juga jualan, nasi uduk di dekat stasiun.','Neng ini rajin. Ibumu pasti bangga.']},
  wulan: {n:'Mbak Wulan',   k:'Ibu muda yang suka bikin video', suka:'mashed', rupa:{t:'jilbab',j:'#d59a1c',b:'#7a5aa0',r:'#2f3f63',k:'#f2c49b',a:'#8fd8ea'},
    kata:['Lucu banget booth-nya! Boleh difoto?','Followers-ku banyak yang tanya MPASI, lho.','Yang kuning ini enak difoto, enak dimakan juga.','Nanti aku bikin seri “sarapan si kecil” di sini ya.']},
  hasan: {n:'Pak RT Hasan', k:'Ketua RT dan pengurus posyandu', suka:'tim', rupa:{t:'ayah',b:'#1f7a8c',r:'#2f3f63',k:'#e3a878'},
    kata:['Usaha warga begini harus didukung.','Tempatnya bersih. Bagus, pertahankan.','Posyandu butuh makanan tambahan, nanti kita obrolkan.','Kalau ada yang mengganggu, lapor saya.']},
};
const NAYA = ['Bunda, aku mau sekolah yang ada perosotannya!','Tadi aku hitung ayamnya, ada tiga!','Bunda capek? Sini aku pijat.','Kalau tabungannya penuh, tasku warna kuning ya?','Aku sudah bisa nulis nama sendiri: N-A-Y-A.'];

// Kejadian cerita. siapa = warga yang datang, jam = menit sejak tengah malam. Efek: uang, rep, hati, lalu fungsi khusus.
const CERITA = [
  {id:'utang',  hari:2, jam:395, siapa:'enok', t:'Neng, uang Nenek kurang. Boleh minta bubur satu buat cucu? Nanti Nenek bayar.',
    p:[{l:'Gratis saja, Nek',o:'Ya Allah, terima kasih, Neng. Nenek doakan laris.',uang:-2500,rep:.15,hati:2},
       {l:'Boleh, saya catat dulu',o:'Nenek pasti bayar. Dua hari lagi ya, Neng.',rep:.05,hati:1,piutang:5000},
       {l:'Maaf, belum bisa',o:'Tidak apa-apa, Neng. Nenek mengerti.',rep:-.1,hati:-1}]},
  {id:'saingan',hari:3, jam:380, siapa:'dadang', t:'Bun, sudah lihat? Di ujung jalan ada yang jualan bubur murah. Orang-orang mulai ke sana.',
    p:[{l:'Beri potongan harga hari ini',o:'Nah, begitu dong! Saya kabari penumpang saya.',buff:['diskon',1]},
       {l:'Tetap jaga mutu dan kebersihan',o:'Betul juga. Buat anak kecil, orang cari yang bersih.',rep:.2}], lalu:'saingan'},
  {id:'video',  hari:4, jam:440, siapa:'wulan', t:'Bun, aku mau bikin video booth ini. Boleh minta satu porsi buat contoh?',
    p:[{l:'Boleh, silakan',o:'Asyik! Besok tayang ya, siap-siap ramai!',uang:-2500,hati:2,buff:['viral',2]},
       {l:'Bayar seperti biasa ya',o:'Hehe, oke. Fotonya nanti aku kirim saja.',uang:5000}]},
  {id:'posyandu',hari:5, jam:430, siapa:'hasan', t:'Besok pagi ada posyandu. Bisa siapkan 10 porsi bubur bayi? Saya ambil jam 8, dibayar lebih Rp 20.000.',
    p:[{l:'Siap, Pak RT!',o:'Mantap. Masak lebih malam ini, saya ambil jam 8 ya.',hati:1,borongan:1},
       {l:'Belum sanggup, Pak',o:'Tidak apa-apa. Lain kali saya kabari lagi.'}]},
  {id:'preman', hari:7, jam:455, siapa:'preman', t:'Jualan di sini ada uang keamanannya, Bu. Lima belas ribu sehari.',
    p:[{l:'Bayar Rp 15.000',o:'Nah, gitu dong. Besok-besok saya mampir lagi.',uang:-15000},
       {l:'Panggil Pak RT',o:'Pak RT datang dan orang itu buru-buru pergi. Warga bertepuk tangan.',butuh:['hasan',2],rep:.25},
       {l:'Tolak dengan tegas',o:'Dia menggerutu dan menakuti pembeli. Hari ini agak sepi.',buff:['sepi',1]}]},
  {id:'demam',  hari:8, jam:368, siapa:'naya', t:'Bunda... badanku panas.',
    p:[{l:'Temani Naya sampai jam 7',o:'Naya tidur nyenyak setelah dikompres. Demamnya turun.',jam:420,rep:.1},
       {l:'Titip Naya ke Bu Tini',o:'Bu Tini senang membantu dan Naya cepat pulih.',butuh:['tini',2]}]},
  // Kejadian acak setelah hari ke-8
  {id:'r1', jam:390, siapa:'tini', t:'Bun, teman arisan saya mau coba. Boleh dapat potongan harga hari ini?',
    p:[{l:'Boleh, khusus hari ini',o:'Asyik, saya kabari mereka sekarang!',hati:1,buff:['diskon',1]},{l:'Harga tetap ya, Bu',o:'Oh, baik. Tetap saya ajak kok.'}]},
  {id:'r2', jam:440, siapa:'hasan', t:'Besok posyandu lagi. Bisa 10 porsi bubur bayi jam 8? Tambahannya tetap Rp 20.000.',
    p:[{l:'Siap, Pak RT!',o:'Terima kasih. Jam 8 saya ambil.',hati:1,borongan:1},{l:'Belum sanggup, Pak',o:'Baik, lain kali ya.'}]},
  {id:'r3', jam:420, siapa:'wulan', t:'Videonya ramai lagi! Mau kubuatkan yang baru? Cukup satu porsi gratis.',
    p:[{l:'Mau, ini satu porsi',o:'Oke, besok tayang!',uang:-2500,hati:1,buff:['viral',2]},{l:'Lain kali saja',o:'Siap, Bun.'}]},
  {id:'r4', jam:460, siapa:'enok', t:'Neng, ini singkong dari kebun. Terima ya, buat Naya.',
    p:[{l:'Terima kasih banyak, Nek!',o:'Nenek yang terima kasih. Buburnya bikin cucu Nenek gemuk.',hati:1,rep:.1}]},
];
