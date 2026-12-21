'use strict';
// Naskah cerita Bab 1 sampai 3 (hari 1-18). Sumber: nayzspot-cerita/dialog-bab-1..3.md
// === id | tempat | jam (menit)        kepala adegan. m = malam setelah hari itu, p = pagi, s = siang, k = kunjungan
// * teks                                keterangan
// tokoh!ekspresi: teks                  ucapan. ekspresi: senang, cemas, kesal, sedih (boleh dikosongkan)
// wa tokoh: teks                        pesan WhatsApp
// > efek; efek                          uang -1000 | hati enok 1 | ingat dicatat | buff viral 9 | borongan 10 20000 | bagi | separuh | porsi tim 1 | bayarpas bubur
// ? pilihan :: efek :: syarat           baris sesudahnya milik pilihan itu sampai ? berikutnya atau /
// { syarat ... | ... }                  baris bersyarat. syarat: dicatat, !dicatat, tini>=3, digabung dengan &
// @ tempat [jam]                        pindah tempat         + tokoh, - tokoh   masuk dan keluar
// # tokoh: teks                         catatan buku pelanggan
// k: teks                               kabar malam
const NASKAH_TEKS=`
=== m0 | dapur | 1140
+ sari, naya, fajar
* Teras kontrakan. Hujan baru reda. Motor kurir berhenti di depan pagar.
fajar: Malam, Bu. Bunda Sari, ya? Dua box. Awas, berat yang bawah.
sari: Iya, betul. Makasih, Mas.
fajar!cemas: (menguap) Aduh, maaf, Bu. Abis ini masih ada kelas.
naya: Om, tadi ada kucing nggak?
fajar!senang: Yang belang? Ada, di depan. Tadi hampir ikut naik motor.
- fajar
> box bubur 10; box tim 10
* Fajar pergi. Sari membuka box pertama di lantai dapur.
naya: Satu, dua, tiga... (jarinya menunjuk satu per satu) ...dua belas, tiga belas, lima belas!
sari: Empat belasnya mana?
naya: Emang ada?
sari!senang: (tertawa kecil) Ada, Nay. Ini semuanya dua puluh.
naya: Kalau laku semua, aku sekolah?
sari: Belum. Nabung dulu, ya.
* Sari mengusap jari manisnya yang kosong, lalu mendekati slow cooker.
sari!cemas: Bismillah. Mudah-mudahan laku.
k: Masak dulu dua box ini, lalu pesan lagi kalau perlu. Ikuti saja tombol oranye.

=== p1a | booth | 355
+ sari, naya
* Langit masih biru kelabu. Sari merapikan sendok yang sudah rapi.
naya: Bunda ngapain? Sendoknya udah rapi.
sari!cemas: Iya. Bunda deg-degan.

=== p1b | booth | 365
+ sari, naya, tini
tini: Eh, udah buka! Kirain besok. Jemuran saya ngalangin nggak, Bun?
sari: Nggak, Bu. Aman.
tini: Bubur satu, ya. Tapi nggak janji abis, nih. Gilang apa-apa dilepeh.
> bayarpas bubur

=== p1c | booth | 372
+ sari, naya, tini
* Gilang menerima suapan pertama. Diam. Lalu melepehnya.
tini!kesal: Tuh, kan. Apa saya bilang.
* Tangan Gilang meraih sendok.
naya!senang: Eh, dia minta lagi!
tini!senang: Lho? (suaranya mengecil) Ya ampun, Nak. Biasanya juga nangis.
> hati tini 1

=== s1 | tk | 600
+ sari, naya, guru
* TK Melati. Pagar warna-warni, dan perosotan yang catnya baru.
naya!senang: Bunda, itu! Perosotannya yang merah!
sari: Iya, bagus, ya.
guru: Uang masuknya satu juta, Bu. Terakhir tanggal tiga puluh.
sari!cemas: Kalau dicicil bisa nggak, Bu?
guru: Maaf, Bu, harus lunas. Tapi masih ada tempat, kok.
* Naya menempelkan wajah ke pagar. Ia tidak minta masuk.
sari: Yuk, pulang dulu.
naya: Sebentar. Aku lagi ngitung tangganya.
* Tujuan baru: uang sekolah Naya, Rp 1.000.000, paling lambat hari 30.

=== m1 | dapur | 1140
+ sari, naya
naya: Bun, uangnya taruh sini aja.
sari: Lho, ini kan kaleng mainan kamu.
naya: Mainannya udah aku pindahin ke plastik.
k: Besok cerah. Bu Tini sudah bercerita ke tetangga, jadi pembeli sedikit bertambah.

=== p2 | booth | 395
+ sari, naya, enok
* Nenek Enok berdiri agak jauh dari booth, menghitung uang di saputangan. Dua kali.
sari: Pagi, Nek. Mau yang mana?
enok: Bubur hiji, Neng. Buat si Dafa.
* Ia menaruh empat lembar seribuan. Membalik saputangannya. Kosong.
enok!cemas: Eh, kurang, ya. Perasaan tadi teh lima.
? Udah, segini aja, Nek. :: uang 4000; porsi bubur 1; hati enok 1; ingat diberi
enok: Ih, jangan atuh, Neng. Nenek jadi nggak enak.
? Bawa dulu aja, Nek. Saya catat, ya. :: uang 4000; porsi bubur 1; hati enok 2; ingat dicatat
enok!senang: Nah, iya, dicatat. Nenek mah nggak mau gratisan.
? Maaf ya, Nek. Belum bisa kurang. :: ingat ditolak
enok!sedih: Oh. Iya, nggak apa-apa. Nenek pulang dulu, atuh.
- enok
* Ia tidak kembali pagi itu.
naya: Neneknya balik lagi nggak, Bun?
sari!sedih: Nggak tahu, Nay.
/

=== m2 | dapur | 1140
+ sari, naya
naya: Bun, seribu tuh banyak nggak?
sari: Kadang banyak, Nay.
k: Besok hujan sejak subuh. Pembeli biasanya berkurang banyak.

=== p3a | booth | 385
+ sari, naya
* Hujan deras. Air menetes dari ujung atap booth.
naya: Kok nggak ada orang?
sari: Hujan, Nay. Tunggu aja.
+ dadang
dadang: (dari balik jas hujan) Tim satu, Bun. Depan banjir.
sari: Neduh dulu, Pak. Deras banget.
dadang!cemas: Nggak bisa. Ujang belum makan.
- dadang
> uang 6500; porsi tim 1
* Ia pergi sebelum Sari sempat bertanya siapa Ujang.

=== p3b | booth | 500
+ sari, naya
* Panci masih terisi. Bubur pagi ini tidak bisa dijual besok.
? Bagikan ke tetangga pagi ini juga :: bagi; hati tini 1; hati enok 1; ingat berbagi
@ tini
+ sari, naya, tini
naya: Kok dikasih? Kan jualan.
sari: Sayang kalau dibuang. Mending dimakan orang.
tini: Ya ampun, ujan-ujan begini! Masuk, masuk. Naya, itu sendalnya kebalik.
{ ditolak
@ enok
+ sari, enok
* Nenek Enok membuka pintu. Ia menatap cup di tangan Sari, lalu Sari.
sari!sedih: Nek, yang kemarin itu... saya minta maaf.
enok: Udah, nggak usah dipikirin. Masuk, itu bajunya basah.
> ingat maaf
}
? Tawarkan setengah harga :: separuh; hati tini 1
+ tini
tini: Udah saya sebar di grup! Tapi salah ketik, jadi "bubur di kosan".
sari!senang: Oh, pantesan tadi ada yang nanya kosannya di mana.
/

=== m3 | dapur | 1140
+ sari, naya
* Sari menulis angka di buku, menghapusnya, menulis lagi.
naya: Hari ini dikit, ya?
sari: Iya. Besok mudah-mudahan nggak hujan.
k: Besok cerah. Setelah hujan, banyak yang berangkat kerja lebih pagi.

=== p4 | booth | 380
+ sari, naya, ibu, dadang
* Tiga orang mengantre. Pak Dadang masuk dari samping. Motornya masih menyala.
dadang: Bun, tim satu. Buru-buru, nih.
ibu!kesal: Pak, antre, dong. Saya udah dari tadi.
dadang: Bentar doang, Bu.
? Bapaknya dulu ya, Bu. Maaf banget. :: uang 10000; porsi tim 1; hati dadang 1; ingat kembalian; buff kesal 4
* Ibu itu menghela napas. Pak Dadang membayar sepuluh ribu dan pergi.
- dadang
sari: Pak! Kembaliannya, Pak!
* Motornya sudah di tikungan.
naya: Ini jangan masuk kaleng, ya, Bun. Kan punya Bapaknya.
? Antre dulu ya, Pak. Bentar, kok. :: uang 6500; porsi tim 1; hati dadang 1; ingat antre
* Ia mundur, melihat jam tiga kali, tetapi menunggu.
dadang: Masih lama, Bun?
sari: Abis ini Bapak.
dadang!cemas: Oh. (menggaruk helm) Maaf, Bun. Kebiasaan.
/

=== m4 | dapur | 1140
+ sari, naya
naya: Pak Ojek kok motornya nyala terus?
sari: Iya, ya. Bunda juga nggak tahu.
k: Besok cerah. Ayah akan menelepon malam harinya.

=== p5 | booth | 400
+ sari, naya, wulan
* Seorang ibu muda memotret booth dari tiga sudut. Bayinya tertidur di gendongan.
wulan!senang: Ih, lucu banget! Baru ya, Bun? Aku di gang sebelah.
sari: Baru lima hari, Mbak.
wulan!senang: Hebat, ih. Aku mandi aja belum tentu sempat.
* Ia tertawa. Tawanya berhenti lebih cepat daripada senyumnya.
sari: Duduk dulu, Mbak. Mumpung bayinya tidur.
wulan: Boleh? Bentar aja, deh.
> hati wulan 1

=== m5 | dapur | 1230
+ sari, naya, arif
* Gambar video membeku di wajah Arif yang sedang tersenyum.
arif!senang: Gimana jualannya?
sari: Lumayan. Mas udah makan?
arif: Udah. Naya mana?
sari: Tidur.
* Naya duduk di sebelahnya, menggeleng kuat-kuat.
naya!senang: Aku tidur, Yah!
arif!senang: Oh, tidur. Ya udah, Ayah matiin, nih.
* Mereka tertawa. Lalu sepi agak lama.
arif!sedih: Sar... yang bulan ini belum turun lagi.
? Nggak apa-apa, Mas. :: ingat memendam
arif: Bener nggak apa-apa?
sari: Iya. Ada, kok. (jarinya mengetuk meja, menghitung)
arif: Ya udah. Kamu tidur, jangan malam-malam.
- arif
* Layar mati. Naya masih menatap Bunda.
naya: Bunda lagi ngitung apa?
? Mas, aku takut nggak cukup. :: ingat jujur
* Arif tidak langsung menjawab. Gambar bergerak lagi, jadi diamnya bukan karena sinyal.
arif!sedih: Iya. Aku juga kepikiran terus, Sar.
sari: Mas beneran udah makan?
arif: Mi. Sebungkus berdua.
sari: Mas, ih. Besok makan nasi, ya. Di sini ada pemasukan, kok, dikit-dikit.
arif: Iya. Maaf ya, Sar.
/
k: Besok cerah. Hari terakhir minggu pertama.

=== p6 | booth | 363
+ sari, naya, tertinggi
{ top_tini
tini!senang: Naya! Gilang tadi nyariin sendok, lho, bangun-bangun.
}
{ top_dadang
dadang: Pagi, Nay. Tim satu, ya. Bilangin Bunda.
}
{ top_enok
enok: Belum ada orang? Kepagian atuh Nenek mah.
}
{ top_wulan
wulan!senang: Aku udah mandi, lho, hari ini. Serius.
}

=== s6 | teras | 640
+ sari, naya, enok
* Nenek Enok datang membawa singkong, masih bertanah.
enok: Ini singkong, Neng, dari kebun. Terima, ya. Berat kalau dibawa pulang lagi.
{ diberi
enok: Yang seribu tea, Nenek ganti ini aja, ya.
}
{ dicatat
enok: Ini yang seribu. Dicoret dulu atuh catatannya.
> uang 1000
* Sari mencoret catatannya. Nenek Enok mengangguk puas.
}
{ ditolak
sari!sedih: Nek, yang waktu itu, saya...
enok: Udah, ah. Nenek juga pernah jualan. Kalau dikurangin terus, ya nggak jalan.
}
* Nenek Enok memandang booth yang sudah tutup, lalu duduk.
enok: Nenek dulu nasi uduk, Neng. Deket stasiun. Dua puluh tahun, ada.
sari: Lama juga, Nek. Nggak capek?
enok: Ya capek atuh.
sari: Terus kok kuat?
enok: Ada masinis, tiap subuh beli. Sambelnya minta dipisah. Nenek sampai apal.
* Naya berhenti menghitung singkong.
enok!senang: Pas pensiun, dia ke warung. Bawa istrinya. Cuma mau bilang makasih, sambelnya nggak pernah salah.
> hati enok 1; ingat hafal

=== m6 | dapur | 1140
+ sari, naya
* Kaleng kelinci diguncang. Bunyinya lebih berat daripada malam pertama.
naya: ...dua belas, tiga belas... (berhenti) ...abis tiga belas apa, Bun?
sari: Empat belas.
naya!senang: Empat belas. (mengulang pelan) Empat belas.
* Lampu dapur mati. Dari ujung jalan terdengar suara orang mengecat sesuatu malam-malam.
naya: Itu siapa, Bun?
sari: Nggak tahu. Udah malam, tidur, yuk.
> bab 1

=== p7 | booth | 375
+ sari, naya
* Dari ujung jalan terdengar musik dari pengeras suara kecil. Baru dua orang yang mengantre.
naya: Bun, kok ada lagu?
sari: Iya, dari mana, ya?
+ dadang
dadang: Udah lihat, Bun? Di jembatan. Ada gerobak baru.
sari: Jualan apa, Pak?
dadang: Bubur. (menggaruk helm) Tiga ribu.
* Sari melihat papan harganya sendiri. Lima ribu.
? Turunkan harga hari ini :: buff diskon 7; ingat turun
- dadang
naya: Empatnya kebalik, Bun.
sari: Ya ampun. Iya.
? Harga tetap :: buff sabar 7; ingat bertahan
- dadang
+ tini
tini: Bun, di sana tiga ribu, lho. Saya sih nggak pindah. Cuma ngasih tahu aja.
sari: Makasih, Bu.
tini: Tapi emang murah, sih. (sadar) Eh, nggak. Bubur satu, Bun.
/

=== m7 | dapur | 1140
+ sari, naya
naya: Yang malam-malam ngecat itu, dia ya, Bun?
sari: Kayaknya iya.
naya: Catnya bagus nggak?
sari!senang: (akhirnya tertawa) Bunda belum lihat.
k: Besok cerah. Gerobak di jembatan masih buka, jadi pembeli sedikit berkurang.

=== p8 | booth | 440
+ sari, naya, wulan
* Mbak Wulan datang membawa tripod kecil.
wulan!senang: Bun, aku mau videoin booth-nya, boleh? Buat akunku.
sari: Saya harus ngapain?
wulan: Nggak usah ngapa-ngapain. Jualan aja biasa.
* Sari langsung lupa cara berdiri biasa.
wulan: Buburnya boleh satu buat contoh?
? Ambil aja, Mbak. :: porsi bubur 1; hati wulan 2; buff viral 9; buff viral2 9
* Mbak Wulan merekam bayinya makan sampai belepotan.
? Boleh, tapi bayar ya, Mbak. :: porsi bubur 1; uang 5000; hati wulan 1; buff viral 9
wulan: Ya iyalah, Bun. Masa minta.
/
wulan: Bun, coba bilang sesuatu ke kamera.
sari!cemas: Sesuatu apa?
naya!senang: (muncul dari bawah meja) Bukanya jam enam!
wulan!senang: Nah. Itu aja udah cukup.

=== m8 | dapur | 1140
+ sari, naya
* Sari memutar video itu sekali. Lalu sekali lagi.
sari: Suara Bunda kayak gitu, ya?
naya: Emang kayak gitu.
k: Besok video tayang. Pembeli bisa jauh lebih banyak, jadi tambah box.

=== p9 | booth | 372
+ sari, naya, baru, enokb, tini
* Antrean sampai pagar Bu Tini. Banyak wajah yang belum pernah datang.
baru!senang: Ini yang di video itu, kan?
naya!senang: Iya! Aku yang bilang jam enam!
sari!cemas: Satu-satu ya, Bu. Maaf, sebentar.
* Di belakang, Nenek Enok menggendong Dafa. Dafa mulai rewel.
tini: Bun, itu Nenek udah lama, lho, berdirinya.
? Nenek duluan ya, Bu. Gendong bayi. :: hati enok 1; ingat langganan; buff kesal 9
* Beberapa orang mundur. Satu orang mendengus, lalu ikut mundur.
enokb!cemas: Ih, malu atuh, Neng. Dilihatin orang.
sari: Dafanya nangis, Nek.
enokb: Iya, iya. Permisi, ya. Punten.
? Sesuai antrean, ya. Bentar lagi, Nek. :: hati tini 1; ingat kursi; buff sabar 9
* Bu Tini mengeluarkan kursi dari rumahnya.
tini: Duduk, Nek, duduk! Ini kursi ruang tamu, tapi nggak apa-apa, lah.
enokb!senang: Eh, empuk.
/

=== m9 | dapur | 1200
+ sari, naya
{ jujur
* Arif mengirim foto nasi bungkus. Lauknya telur.
wa arif: Nih. Nasi. Laporan.
naya: Itu Ayah motret makanan?
sari!senang: Iya. Disuruh Bunda.
|
wa arif: Sinyal jelek. Sehat kan semua?
* Sari mengetik panjang, lalu menghapusnya.
wa sari: Sehat, Mas.
}
k: Besok cerah. Pembeli dari video masih ada, tetapi tidak sebanyak hari ini.

=== p10 | booth | 465
+ sari, naya, wirya
* Pak RT Wirya datang membawa map plastik. Ia menunggu semua pembeli selesai.
wirya: Bunda Sari, saya datang dalam kapasitas sebagai pengurus posyandu.
sari: Iya, Pak?
wirya: Besok penimbangan. Kami butuh sepuluh bubur. Saya ambil pukul delapan.
sari!cemas: Besok, Pak?
wirya: Mendadak, ya. Suratnya sudah saya tulis minggu lalu. (membuka map) Ini. Lupa saya kirim.
? Bisa, Pak. Sepuluh, ya. :: borongan 10 20000; hati wirya 1
wirya!senang: Alhamdulillah. Saya catat. (mencari pulpen)
? Kalau lima dulu gimana, Pak? :: borongan 5 10000; hati wirya 1
wirya: Lima juga baik. Nanti dibagi dua, anak-anak itu makannya sedikit.
/
naya: Pulpennya di telinga, Pak.
wirya: Oh. Pindah tempat dia.

=== m10 | dapur | 1140
+ sari, naya
naya: Kok banyak banget masaknya?
sari: Buat dedek-dedek yang mau ditimbang.
naya: Aku ditimbang juga?
sari: Kamu udah gede.
naya!sedih: Yah.
k: Besok cerah. Porsi posyandu disisihkan dan diambil Pak RT pukul delapan.

=== p11 | booth | 480
+ sari, naya, wirya
{ siap
wirya!senang: Pas jumlahnya. Terima kasih, Bunda Sari.
|
wirya!cemas: Belum siap semua, ya? Saya bawa yang ada saja.
sari!sedih: Maaf, Pak RT.
}
wirya: Mari ikut, Bunda, kalau sudah tutup. Bu Bidan ingin kenal.

=== s11 | balai | 580
+ sari, naya, ratna, imas, wirya
* Balai RT. Kursi plastik, timbangan gantung, bayi-bayi saling menangisi.
ratna: Ini yang jualan bubur? Saya Ratna.
sari: Sari, Bu. Maaf, kalau ada yang kurang.
ratna: Yang beli suka ditanya umurnya nggak?
sari: Kadang, Bu.
ratna: Biasain, ya. Belum enam bulan, suruh ke saya dulu. Jangan dikasih.
sari: Baik, Bu.
naya: (menghitung bayi) Yang itu gigit timbangan, Bu.
ratna!senang: Biarin. Nanti juga bosan.
* Di dekat pintu berdiri Ceu Imas, pemilik warung nasi uduk. Dulu Sari sarapan di sana hampir setiap pagi, selalu memakai masker. Ceu Imas tidak mengenalinya.
imas!kesal: Pak RT, ini ibu-ibunya nggak dikasih camilan?
wirya!cemas: Anu, Ceu. Anggarannya tahun ini untuk bubur dulu.
imas: Oh. Biasanya pesan ke saya.
wirya!cemas: Iya. Nanti kita... bicarakan.
imas!kesal: Nggak usah. Saya cuma nanya.
? Beli gorengan Ceu Imas buat ibu-ibu, Rp 15.000 :: uang -15000; ingat gorengan :: uang>=15000
sari: Ceu, gorengannya masih ada? Lima belas ribu aja.
imas: Buat siapa?
sari: Buat ibu-ibu di sini.
* Ceu Imas menatapnya agak lama.
imas: Tunggu. Saya angetin dulu. Masa dikasih yang dingin.
? Diam saja :: ingat diam
* Sari membuka mulut, lalu Naya menarik bajunya. Saat ia menoleh lagi, Ceu Imas sudah pergi.
- imas
naya: Ibu itu marah, ya?
sari: Nggak tahu, Nay.
naya: Mukanya marah.
/

=== m11 | dapur | 1140
+ sari, naya
sari: Besok kita lihat gerobaknya, yuk.
naya: Yang ada lagunya?
sari: Iya. Dari kemarin cuma denger doang.
k: Besok mendung, tidak hujan. Hari terakhir minggu kedua.

=== p12 | booth | 410
+ sari, naya, dadang
* Dari ujung jalan, musiknya tidak terdengar.
dadang: Bun, yang di jembatan sepi. Dari kemarin.
sari: Oh, ya?
dadang: Kasihan juga, sih. (memasukkan gigi) Yuk, Bun.

=== s12 | jembatan | 600
+ sari, naya, yayan
* Gerobak biru dengan tulisan BUBUR MURAH. Huruf H-nya menetes sampai ke roda. Penjualnya langsung berdiri.
yayan!senang: Silakan, Bu! Bubur, Bu! Tiga ribu aja, masih anget!
sari: Saya cuma lewat, Mas.
yayan!sedih: Oh. Iya. Nggak apa-apa, Bu.
* Ia melipat lap. Dibagi tiga, ditekan, ujungnya diselipkan ke dalam. Tangan Sari berhenti di udara.
* Lipatan itu hanya diajarkan di satu tempat: lini enam, supaya kain tidak bergeser waktu dijahit.
? Mas dulu di garmen, ya? :: hati yayan 2; ingat menyapa
yayan: Lho, kok tahu?
sari: Lini enam?
yayan: Iya. Ibu siapa?
* Sari menutup hidung dan mulutnya dengan telapak tangan, seperti memakai masker.
yayan!senang: (menyipitkan mata) Mbak Sari? Yang duduk deket kipas?
sari!senang: Kipasnya mati terus.
yayan!senang: Iya! Ya Allah. (tertawa, lalu berhenti) Mbak kena juga?
sari: Kena. Bareng, kan, hari Kamis itu.
yayan: Sekarang di mana?
naya: Jualan bubur. Di sana.
* Lama. Yayan melihat tulisan di gerobaknya sendiri.
yayan!cemas: Mbak, sumpah, saya nggak tahu itu punya Mbak.
sari: Saya juga nggak tahu ini punya Mas.
{ turun
yayan: Pantesan kemarin ada yang turun jadi empat ribu. Itu Mbak?
sari!cemas: (malu) Sehari doang.
}
yayan!sedih: Istri saya udah tujuh bulan. Saya bingung mau jualan apa. Lihat bubur rame, ya udah.
sari: Tiga ribu ada untungnya, Mas?
yayan: (menggeleng) Nggak ada.
* Musik di pengeras suara habis. Tidak ada yang menyalakannya lagi.
sari: Besok-besok mampir, Mas. Ngobrol. Jangan cuma lagunya doang yang kedengeran.
# yayan: Dulu satu lini jahit dengan Sari. Istrinya hamil tujuh bulan.
? Pulang tanpa bilang apa-apa :: ingat pergi
* Sari menggandeng Naya dan berjalan cepat.
naya: Bun, kok buru-buru?
sari: Udah siang.
naya: Bunda kenal, ya?
* Sari menoleh sekali. Yayan sedang mengelap gerobak yang sudah bersih.
sari!sedih: Kayaknya.
/

=== m12 | dapur | 1140
+ sari, naya
* Sari melipat lap dapur. Dibagi tiga, ditekan, ujungnya diselipkan.
naya: Kok sama kayak om yang tadi?
sari: Iya, ya.
@ imas 1200
+ imas
* Di dekat pangkalan ojek, warung Ceu Imas masih terang. Ia menaikkan bangku ke atas meja satu per satu. Semua bangku itu masih bersih.
> bab 2

=== p13 | booth | 455
+ sari, naya, iwan
* Seorang laki-laki besar berkaus hitam berdiri di samping booth. Dua pembeli bergeser menjauh.
iwan!kesal: Siapa yang punya?
sari!cemas: Saya, Bang. Mau pesan?
iwan!kesal: Nggak. Uang keamanan. Lima belas ribu.
naya: Emang nggak aman?
* Bang Iwan melihat ke bawah. Cepat-cepat ia menarik mansetnya, menutupi tato.
iwan!cemas: ...Aman. Makanya bayar.
? Bayar Rp 15.000 :: uang -15000; ingat membayar :: uang>=15000
* Sari menghitung uangnya di bawah meja supaya Naya tidak melihat. Naya melihat.
iwan: Nah. Gini kan enak. Yang di sana mah nggak tega saya mintanya.
sari: Di mana, Bang?
iwan: Ceu Imas. Sepi banget. Nggak ada orang.
? Panggil Pak RT :: hati wirya 1; ingat lapor
* Bu Tini sudah menelepon sebelum diminta.
+ wirya
wirya!kesal: Saudara Iwan. Kita sudah pernah membahas ini.
iwan!cemas: Iya, Pak RT. Cuma nanya, kok.
wirya: Kemarin di warung Ceu Imas juga cuma bertanya?
iwan: Nggak jadi, Pak. Kasihan. Kosong warungnya.
? Abang udah sarapan? :: porsi tim 1; hati iwan 1; ingat sarapan
* Bang Iwan menengok ke belakang, memastikan pertanyaan itu untuk dirinya.
iwan: Belum. (sadar) Eh, bukan itu maksud saya.
sari: Ini, Bang. Nasi tim. Masih anget.
* Ia makan sambil berdiri, membelakangi orang-orang. Habis dalam enam suap.
iwan!sedih: Terakhir ada yang nawarin saya makan, Ceu Imas. Dulu, waktu masih rame.
sari: Sekarang sepi?
iwan: Kosong. (menaruh mangkuk pelan-pelan) Saya nggak jadi minta, deh.
/

=== m13 | dapur | 1140
+ sari, naya
sari: (menulis pesanan titipan) Ceu Imas sepi, ya. Kok bisa.
{ gorengan
naya: Yang gorengannya diangetin?
|
naya: Yang mukanya marah?
}
sari: Iya. Dulu Bunda kalau ke sana harus nunggu kursi.
wa wulan: Bun, besok video kedua tayang yaa!
k: Besok cerah dan ramai. Beberapa langganan sudah menitip pesanan.

=== p14 | booth | 495
+ sari, naya
* HP Sari bergetar di saku celemek. Lalu bergetar lagi. Lalu tidak berhenti.
* Video Mbak Wulan: Naya tertawa, antrean panjang, dan judul besar.
* "SARAPAN KAMPUNG INI SEKARANG PINDAH KE SINI!"
wa imas: Bagus videonya
wa imas: 12 tahun saya jualan. Baru sekarang langganan saya diambil orang
wa tini: Ceu jangan gitu atuh 🙏
wa tini: Eh tapi rame sih emang
wa tini: Maaf salah kirim
wa wirya: Mohon kita semua menjaga kerukunan. Terima kasih.
{ menyapa
wa yayan: Mbak Sari orangnya baik kok Ceu. Saya kenal
}
naya: Bun, HP-nya marah?
sari!cemas: (membaca lagi dari atas) Bukan HP-nya.
? Balas di grup: "Maaf Ceu, saya nggak niat begitu." :: ingat membalas
* Terbaca 41 orang. Tidak ada yang membalas.
? Diam dulu :: ingat menunggu
* Sari menaruh HP di laci, menutupnya, lalu membukanya lagi.
? Nanti siang datang ke warungnya :: ingat mendatangi
sari: Nanti Bunda ke sana aja.
naya: Aku ikut?
sari: Kamu sama Bu Tini dulu, ya.
/

=== s14 | imas | 620
+ sari
* Warung Ceu Imas. Pintunya terbuka lebar. Lampunya menyala.
sari: Ceu, saya Sari. Yang jualan bubur.
+ imas
imas!kesal: Warung tutup.
sari!cemas: Saya cuma mau...
imas!kesal: Tutup.
sari!sedih: Iya, Ceu. Maaf.
> hati imas 1

=== m14 | dapur | 1140
+ sari, naya
wa wulan: Bun maaf bangettt. Aku nggak kepikiran sampe situ 😭
* Sari mengetik "Nggak apa-apa, Mbak", lalu menghapusnya.
wa sari: Besok kita ngobrol ya, Mbak.
k: Beberapa pesanan titipan dibatalkan. Besok kemungkinan sepi sekali. Masak satu box saja.

=== p15 | booth | 460
+ sari, naya
* Pukul 07.40. Semua panci masih penuh. Orang-orang lewat sambil melihat HP, atau pura-pura melihat HP.
naya: Itu Pak Ojek.
* Pak Dadang melambat, mengangguk serba salah, lalu jalan terus.
naya!sedih: Kok nggak berhenti?
sari: Buru-buru, kali.
+ enok
{ dicatat
enok: Satu, Neng. Bayar, lho, ini. Nggak usah dicatat.
}
{ diberi
enok: Satu, Neng. Uangnya pas. Udah Nenek hitung dari rumah.
}
{ ditolak
enok: Satu, Neng. Pas, nih, sekarang mah.
}
> bayarpas bubur
sari: Nenek nggak baca grup?
enok: Grup apa? HP Nenek cuma bisa buat nelepon.
enok: Kok sepi, Neng?
sari!sedih: Katanya saya ngambil langganan Ceu Imas.
enok: Oh. (lama) Nenek juga dulu pernah musuhan. Sama warung sebelah. Tiga bulan nggak negur.
sari: Terus?
enok: Terus Nenek sakit. Yang jagain warung, ya dia-dia juga.
> hati enok 1
- enok
@ booth 530
+ sari, naya, fajar
fajar: Bu, tumben masih banyak.
sari: Mau bawa, Mas? Buat temen-temen kos. Tapi dimakan sekarang, ya, jangan disimpan.
fajar!senang: Serius, Bu? Wah. Anak kos mah nggak pernah nyimpan makanan.
> bagi

=== m15 | dapur | 1140
+ sari, naya
naya: Kelincinya kosong hari ini?
sari: Ada, kok. (memasukkan uang Nenek Enok) Lima ribu.
naya: Bunyinya kecil.
k: Besok cerah. Masih sepi, tetapi beberapa langganan sudah menitip pesanan lagi.

=== p16 | booth | 365
+ sari, naya, tini
tini!cemas: Bun, saya tuh nggak enak sama Bunda, nggak enak juga sama Ceu Imas. Jadi kemarin saya sarapan mi.
sari: Nggak apa-apa, Bu.
tini: Orang-orang juga gitu. Pada bingung. Pada makan mi semua, kayaknya.

=== s16 | imas | 970
+ sari, imas
* Sore. Meja kayu panjang, taplak plastik, toples kerupuk yang masih penuh. Ceu Imas mengelap meja yang sudah bersih.
{ gorengan
imas: Kamu lagi. Mau beli gorengan lagi?
|
imas!kesal: Mau apa? Mau lihat warung sepi? Tuh, lihat.
}
sari: Mau pesan, Ceu. Nasi uduk satu.
* Ceu Imas menyendok nasi tanpa bicara. Porsinya tetap banyak.
sari: Dulu saya sering ke sini. Sebelum masuk pagi.
imas: (berhenti menyendok) Kamu anak garmen? Yang maskeran terus itu?
sari: Iya. Udah nggak, sekarang.
* Lama. Ceu Imas memandang bangku-bangkunya.
imas!sedih: Ini semeja dulu anak garmen semua.
sari: Iya. Saya duduknya di situ. Deket kerupuk.
imas: Terus sebulan pada hilang. Saya kira pada bosan.
sari!sedih: Diberhentiin, Ceu. Empat ratus orang.
* Ceu Imas duduk. Baru kali ini ia duduk.
imas!sedih: Anak saya yang gede tinggal dua semester lagi.
+ wulan
* Mbak Wulan muncul di pintu, menggendong bayinya. Matanya sembap.
wulan!sedih: Ceu... aku yang bikin videonya. Bukan Bunda Sari.
imas: Saya tahu. Suara kamu ada di situ.
wulan!sedih: Udah aku hapus. Maaf ya, Ceu.
imas: Sini, duduk. Bayi kok dibawa sore-sore, anginnya gede.
? Ceu, gimana kalau jualannya bareng? :: hati imas 2; ingat berdamai
imas: Bareng gimana? Kamu bubur, saya uduk.
sari: Bayinya makan bubur di saya. Ibunya makan uduk di sini.
* Ceu Imas diam. Lalu mengambil pensil dari balik kerudungnya.
imas: Terus namanya apa? Harus ada namanya.
wulan!senang: Sarapan Berdua?
imas!senang: (menulis di papan menu) Jelek. Tapi ya udah.
? Kita minta Pak RT bantu bicarain, ya? :: hati imas 1; hati wirya 1; ingat berdamai
+ wirya
wirya: Baik. Kita dengarkan kedua belah pihak.
imas: Udah, Pak. Udah beres dari tadi.
wirya!senang: Oh. (menutup map) Kalau begitu, nasi uduknya masih ada?
? Habiskan nasi, bayar, lalu pulang :: uang -10000; ingat belumselesai :: uang>=10000
sari: Makasih, Ceu. Berapa?
imas: Sepuluh ribu.
* Sari sudah di pintu.
imas: Rasanya masih sama?
sari: Masih, Ceu.
imas!senang: Ya udah.
/
{ berdamai
* Terbuka: Sarapan Berdua. Kalau pembeli bertanya makanan untuk ibunya, arahkan ke warung Ceu Imas.
}

=== m16 | dapur | 1140
+ sari, naya
naya: Bunda bau bawang goreng.
sari: Abis dari warung Ceu Imas.
naya: Aku nggak diajak?
* Naya menyandarkan kepala ke lengan Bunda. Keningnya hangat, tetapi Sari mengira itu karena dekat kompor.
k: Besok mendung. Pesanan titipan kembali banyak.

=== p17 | dapur | 285
+ sari, naya
* Pukul 04.40. Dapur masih gelap. Panci sudah matang. Naya berdiri di pintu, membawa bantalnya.
naya!sedih: Bun... badanku nggak enak.
* Sari menyentuh keningnya, lalu lehernya, lalu keningnya lagi.
sari!cemas: Ya Allah, Nay. Dari semalam, ya?
naya!sedih: Pancinya jangan ditinggal.
sari: Udah. Panci mah gampang.
? Tutup hari ini, temani Naya :: bagi; ingat menemani
* Sari menulis di kertas: "Tutup. Anak sakit." Tulisannya miring. Bubur yang sudah matang dibagikan Bu Tini ke tetangga.
naya!sedih: Nanti kelincinya gimana?
sari: Kelincinya libur juga.
? Minta tolong Bu Tini menjaga booth :: hati tini 1; ingat menitip; otomatis 50 :: tini>=3
@ booth 350
+ sari, tini
* Lama Sari mencari kalimatnya.
sari!cemas: Bu Tini, Naya panas. Saya mau... boleh nggak, Bu, kalau...
tini: Kunci booth-nya mana?
sari: Ibu belum tahu saya mau minta apa.
tini: Halah. Mana kuncinya.
/

=== s17 | kamar | 640
+ sari, naya, ratna
* Bidan Ratna datang. Bu Tini yang memanggilnya.
ratna: Panasnya dari kapan?
sari!cemas: Semalam, Bu. Kayaknya. Saya nggak sadar.
ratna: Minumnya mau?
sari: Mau. Dikit-dikit.
ratna: Bagus. Terusin. Obatnya sesuai takaran yang saya tulis, ya.
ratna: Kalau besok lusa belum turun, atau lemes, nggak mau minum, bawa ke puskesmas. Jangan ditunggu.
sari: Iya, Bu.
ratna: Ibunya udah makan?
sari: ...Nanti, Bu.
ratna!kesal: Sekarang.

=== m17 | kamar | 1260
+ sari, naya
* Slow cooker menyala di dapur. Sari duduk di samping Naya. Cuma sebentar, niatnya.
naya: Bun, besok jualan?
sari: Lihat besok. Tidur, ya.
naya: Bunda yang tidur. Matanya merem-merem.
sari: Nggak. Ini cuma...
* Lampu masih menyala. Sari tertidur sambil memegang kain kompres.

=== p18 | kamar | 430
+ sari, naya
* Pukul 07.10. Cahaya matahari sudah masuk dari celah jendela.
sari!cemas: Ya Allah! Jam berapa ini?
* Naya masih tidur. Keningnya sudah tidak sepanas kemarin.
{ dijaga
* Dari luar terdengar suara sendok, orang mengobrol, dan mesin motor.
@ booth2 432
+ sari, tini, dadang, enok
* Booth sudah buka.
tini!senang: Lima ribu, uangnya sepuluh, kembali... kembali lima! Betul, kan? Betul!
dadang: Antre, Bu. Dari belakang, ya.
{ antre
dadang!senang: Saya juga dulu disuruh antre.
}
enok: Eh, udah bangun. Masuk lagi atuh, temenin Naya.
sari: Ini... siapa yang...
tini: Kemarin kan kuncinya di saya. Eh, atau saya ambil dari pot, ya? Pokoknya pancinya udah mateng!
{ berdamai
+ imas
* Ceu Imas datang memanggul bangku panjang dari warungnya. Ia menaruhnya di depan booth.
imas: Orang nunggu kok disuruh berdiri. Tuh, duduk.
sari: Ceu, bangkunya nggak dipakai?
imas: Ada yang lain. Udah, sana. Anakmu nyariin.
}
{ sarapan
+ iwan
* Bang Iwan menahan payung booth yang miring tertiup angin. Dengan satu tangan, dari tadi.
iwan!senang: Pagi, Bu. Ini... aman.
}
@ booth2 550
+ sari, tini, dadang, enok
* Booth tutup. Bu Tini menghitung uangnya tiga kali.
tini: Bun, ini lebih.
sari: Lebih gimana?
tini!cemas: Lebih seribu. Saya salah ngasih kembalian siapa, ya? Aduh.
* Nenek Enok sibuk melipat saputangannya.
enok: Ya udah, nggak usah dicari.
* Sari melihat saputangan itu. Lalu Nenek Enok. Ia tidak jadi bertanya.
sari!senang: Makasih, ya. Saya nggak tahu harus...
dadang: Bun. Udah.
* Mesin motornya mati. Tidak ada yang menyadari sejak kapan.
> otomatis 100; uang 1000
|
* Di luar sepi. Booth masih tertutup terpal. Di gagang pintu tergantung kantong plastik.
* Isinya dua bungkus nasi uduk, masih hangat. Tidak ada namanya.
sari!sedih: (mencium bau bawang goreng) ...Ceu Imas.
naya: (membuka satu mata) Bun, aku laper.
sari!senang: Alhamdulillah.
> bagi; ingat sendiri
}

=== m18 | dapur | 1140
+ sari, naya
* Naya sudah minta makan dua kali.
naya: Bun, tadi pagi siapa aja yang dateng?
{ dijaga
sari!senang: Banyak.
naya: Berapa?
sari: Bunda nggak ngitung.
naya!sedih: (kecewa) Yah, Bunda.
|
sari: Nggak ada. Kan tutup.
naya: Terus nasinya dari siapa?
sari!senang: Nah, itu. Besok kita bilang makasih, ya.
}
* Setetes air jatuh di ujung tikar. Sari melihat ke langit-langit, lalu menggeser tikarnya sedikit.
> bab 3

=== k_tini | tini | 660
+ sari, tini
* Televisi menyala pelan. Tidak ada yang menonton.
tini: Masuk, Bun, masuk! Berantakan, ya, maaf. TV-nya nggak ada yang nonton itu.
sari: Bapaknya Gilang kerja, Bu?
tini: Tidur. Shift malam dia. Pulang, tidur, bangun, berangkat lagi.
* Ia menawarkan teh, lalu lupa menuangnya.
tini!sedih: Saya tuh kalau ada orang jadi ngomong terus. Abis seharian berdua doang sama Gilang.
* Gilang menepuk pipi ibunya. "Ba!"
tini!senang: Iya, Sayang. (ke Sari) Besok main lagi ya, Bun.
# tini: Senang kalau ditanya kabarnya dulu, baru pesanannya.

=== k_enok | enok | 660
+ sari, enokb
* Rumah bilik tua. Tungku masih hangat.
enokb: Duduk, Neng. Jangan yang itu, kakinya patah.
sari: Dafa tinggal sama Nenek terus?
enokb!sedih: Iya. Ibunya kerja di kota. Baru nelepon kemarin. (diam) Eh, Lebaran, deng.
* Ia merapikan foto di dinding yang tidak miring.
enokb: Nenek mah masih pakai tungku, Neng. Gas mahal. Listrik suka mati.
# enok: Ingin buburnya lembut dan tidak terlalu panas. Masih memasak dengan tungku.

=== k_dadang | pangkalan | 660
+ sari, dadang, ujang
* Pangkalan ojek. Motornya menyala. Pak Dadang menyuapi anak kecil berhelm kartun.
sari: Jadi ini Ujang.
dadang!senang: Iya. Dua tahun. Helmnya nggak mau lepas.
ujang: Ngeng.
dadang: Ibunya masuk pagi. Saya anter dulu. Pulang, nyuapin ini. Baru narik.
sari: Tiap hari begitu, Pak?
dadang: Tiap hari. Motor juga udah tua. Kalau dimatiin, susah nyalanya.
{ kembalian
sari: Ini kembalian yang waktu itu, Pak. Disimpenin Naya.
dadang!senang: Eh, masih inget aja. (memasukkannya ke saku) Makasih, Bun. Bilangin Naya.
> uang -3500
}
{ antre
dadang!cemas: Yang waktu itu, Bun. Maaf, ya. Nggak enak saya sama ibu itu.
}
# dadang: Selalu memesan nasi tim. Buru-buru karena menyuapi Ujang dulu.

=== k_wirya | balai | 640
+ sari, wirya
* Balai RT. Papan pengumuman penuh staples. Pak RT mencari pulpen yang ada di sakunya.
wirya: Bunda Sari! Usaha warga itu ibarat pohon. Disiram, dipupuk, lalu... (diam) ...ya, pokoknya disiram.
sari: Saya mau lapor buka usaha, Pak.
wirya: Sudah saya catat. Bu Tini lapor hari pertama, jam enam lewat tujuh.
sari: Pak, itu pulpennya di saku.
wirya!senang: Oh, iya. (meraba saku) Terima kasih. Dari tadi saya cari.
# wirya: Ikut mengurus posyandu. Pulpennya selalu hilang di badannya sendiri.

=== k_wulan | kos | 660
+ sari, wulan
* Kamar kos kecil. Lampu sorot menyala di satu sudut yang rapi. Sudut lainnya tidak.
wulan!cemas: Jangan lihat sebelah sana, ya, Bun. Malu. Belum diberesin.
sari: Tenang, Mbak. Rumah saya lebih parah.
* Mbak Wulan tertawa. Kali ini sampai selesai.
wulan!sedih: Abis lahiran tuh aku nangis mulu, Bun. Nggak tahu kenapa. Terus iseng bikin video.
sari: Jadi mendingan?
wulan: Lumayan. Seenggaknya ada yang komen.
sari: Kalau suntuk, ke booth aja, Mbak. Nggak beli juga nggak apa-apa.
# wulan: Suka diajak mengobrol sebentar. Videonya ceria, orangnya sering lelah.

=== k2_tini | tini | 660
+ sari, tini
* Bu Tini sedang melipat baju.
tini: Bun, sini, sini. Saya mau tanya, tapi jangan ketawa.
sari: Kenapa, Bu?
tini!cemas: Cara ngitung kembalian yang cepet itu gimana, sih? Saya kalau di pasar suka bengong.
sari: Saya juga dibantuin Naya, Bu.
tini: Serius? Anak lima tahun?
sari!senang: Dia yang jaga kaleng.
tini!senang: (ke Gilang) Denger, tuh. Kamu cepet gede, ya.
# tini: Diam-diam belajar menghitung kembalian.

=== k2_enok | enok | 660
+ sari, enok
* Nenek Enok menjemur kerupuk di atas tampah. Ayamnya diikat ke tiang.
sari: Ayamnya kenapa, Nek?
enok!kesal: Dihukum. Makanin kerupuk.
sari: Dafa mana?
enok: Tidur. Semalam rewel. Manggil-manggil "Mah".
* Ia membalik kerupuk yang belum perlu dibalik.
enok!sedih: Nenek jawab aja. Dia mah nggak tahu ini.
# enok: Dafa lebih tenang kalau Naya menyapanya.

=== k2_dadang | pangkalan | 660
+ sari, dadang, ujang
* Motornya mati. Bukan sengaja. Pak Dadang mengengkolnya untuk kesekian kali.
sari: Mogok, Pak?
dadang: Biasa.
ujang: Ngeng?
dadang: Belum, Jang. Belum ngeng.
* Sari memegangi Ujang supaya Pak Dadang bisa memakai dua tangan. Sekali engkol lagi, motornya menyala.
ujang!senang: Ngeng!
dadang!senang: Makasih, Bun. (mengelap tangan) Kalau butuh nganter apa-apa, bilang.
# dadang: Mau mengantar pesanan besar.

=== k2_wulan | kos | 660
+ sari, wulan
* Mbak Wulan duduk di lantai, membaca komentar. Lampu sorotnya mati.
wulan: Bun, videonya rame banget. Yang nonton sampai sepuluh ribu.
sari: Alhamdulillah. Kok mukanya gitu?
wulan!sedih: Ada yang komen badanku. Satu orang doang, sih.
sari: Terus?
wulan!sedih: Ya yang aku baca itu terus.
* Bayi Mbak Wulan meraih HP dan menjatuhkannya.
sari!senang: Nah. Udah, jangan dibaca dulu, kata dedeknya.
# wulan: Selalu membaca semua komentar.

=== k2_wirya | balai | 640
+ sari, wirya
* Pak RT menulis pengumuman, meremasnya, lalu menulis lagi.
sari: Sibuk, Pak?
wirya: Saya sedang menyusun kalimat yang tidak menyinggung siapa pun.
sari: Udah dapat, Pak?
wirya: Sudah. (membaca) "Selamat pagi."
* Ia meletakkan kertasnya.
wirya!sedih: Istri saya bilang, saya ini takut dimusuhi. Mungkin betul.
# wirya: Selalu memilih jalan tengah, juga saat jalannya hanya dua.

=== k_yayan | jembatan | 640
+ sari, naya, yayan
* Yayan mengecat ulang huruf H di gerobaknya.
yayan!sedih: Mbak, saya naikin jadi empat ribu. Langsung nggak ada yang beli.
sari: Coba jualan yang lain aja, Mas. Yang saya nggak punya.
yayan: Apaan?
naya!senang: Es!
yayan: Pagi-pagi, Neng?
sari: Istri Mas bisa masak apa?
yayan!senang: (berpikir) Bubur kacang ijo. Enak banget, Mbak. Saya aja yang nggak pede.
# yayan: Istrinya bernama Rini. Bubur kacang hijaunya resep dari ibunya.

=== k_iwan | mini | 640
+ sari, iwan
* Bang Iwan memegang botol susu di minimarket, membaca harganya berkali-kali.
sari: Buat siapa, Bang?
iwan!cemas: (kaget, menyembunyikan botolnya) Ponakan. Bapaknya kabur.
sari: Umurnya berapa?
iwan: Mau setahun. (lama) Kalau yang umur segitu, buburnya yang mana, Bu?
sari: Besok pagi ke booth aja. Saya kasih tahu.
iwan!senang: Saya bayar, ya. Beneran bayar.
# iwan: Mencari kerja yang tidak perlu membentak orang.

=== r1 | booth | 390
+ sari, naya, tini
tini: Bun, temen arisan saya mau nyoba. Ada potongan nggak hari ini?
? Boleh, khusus hari ini :: buff diskon 0; hati tini 1
tini!senang: Asyik. Saya kabarin sekarang, ya!
? Harganya tetap ya, Bu ::
tini: Oh, ya udah. Tetap saya ajak, kok.
/

=== r2 | booth | 440
+ sari, naya, wirya
wirya: Besok posyandu lagi, Bunda. Sepuluh bubur, bisa? Suratnya kali ini tidak lupa.
? Bisa, Pak :: borongan 10 20000; hati wirya 1
wirya!senang: Terima kasih. Pukul delapan saya ambil.
? Besok belum bisa, Pak ::
wirya: Baik. Lain kali saya kabari lagi.
/

=== r3 | booth | 420
+ sari, naya, wulan
wulan: Bun, aku bikin video lagi, ya? Judulnya aku tanya dulu ke Bunda, deh, sekarang.
? Boleh, ini buburnya :: porsi bubur 1; hati wulan 1; buff viral 1
wulan!senang: Makasih! "Sarapan Berdua", ya, judulnya. Aman.
? Lain kali ya, Mbak ::
wulan: Siap, Bun.
/
`;
// Kunjungan siang: pemain memilih satu
const KUNJUNGAN=[
  {id:'k_tini',siapa:'tini',mulai:2,di:'Rumah Bu Tini'},{id:'k_enok',siapa:'enok',mulai:2,tolak:4,di:'Rumah Nenek Enok'},{id:'k_dadang',siapa:'dadang',mulai:3,di:'Pangkalan ojek'},
  {id:'k_wirya',siapa:'wirya',mulai:3,di:'Balai RT'},{id:'k_wulan',siapa:'wulan',mulai:5,di:'Kos Mbak Wulan'},
  {id:'k2_tini',siapa:'tini',mulai:7,sesudah:'k_tini',di:'Rumah Bu Tini'},{id:'k2_enok',siapa:'enok',mulai:7,sesudah:'k_enok',di:'Rumah Nenek Enok'},{id:'k2_dadang',siapa:'dadang',mulai:7,sesudah:'k_dadang',di:'Pangkalan ojek'},
  {id:'k2_wulan',siapa:'wulan',mulai:9,sesudah:'k_wulan',di:'Kos Mbak Wulan'},{id:'k2_wirya',siapa:'wirya',mulai:13,sesudah:'k_wirya',di:'Balai RT'},
  {id:'k_yayan',siapa:'yayan',mulai:13,syarat:'menyapa',di:'Jembatan'},{id:'k_iwan',siapa:'iwan',mulai:13,syarat:'sarapan',di:'Minimarket'},
];
// Adegan yang muncul saat jualan: [id, menit]
const PAGI={1:[['p1b',360],['p1c',360]],2:[['p2',395]],3:[['p3a',380],['p3b',500]],4:[['p4',380]],5:[['p5',400]],6:[['p6',360]],7:[['p7',375]],8:[['p8',440]],9:[['p9',372]],10:[['p10',465]],11:[['p11',480]],12:[['p12',410]],13:[['p13',455]],14:[['p14',495]],15:[['p15',368]],16:[['p16',362]]};
const SIANG_TETAP={1:'s1',6:'s6',11:'s11',12:'s12',16:'s16',17:'s17'}, AKHIR_NASKAH=18;
const BAB={
  1:{n:'Panci Pertama',buka:'Kemampuan baru: Diingat. Pesanan kesukaan langganan yang hatinya 2 atau lebih langsung terisi ke cup.',tutup:{dicatat:'Utang Nenek Enok sudah lunas. Seribu rupiah.',diberi:'Malam itu Sari dan Naya makan singkong rebus.',ditolak:'Nenek Enok sudah memaafkan. Sari belum.'}},
  2:{n:'Gerobak di Ujung Jalan',buka:'Kemampuan baru: Titip pesan. Langganan yang hatinya 3 atau lebih memesan sejak malam, jadi pasti datang.',tutup:{menyapa:'Dulu mereka duduk berdekatan dua tahun, dan hampir tidak pernah mengobrol.',pergi:'Sari masih ingat kipas yang mati itu. Dan siapa yang selalu memukulnya supaya menyala.'}},
  3:{n:'Langganan Siapa',buka:'Cerita berikutnya sedang ditulis. Sementara itu, jualan tetap bisa diteruskan.',tutup:{dijaga:'Uang lebihnya disimpan di saku celemek. Tidak pernah dipakai.',sendiri:'Bungkus nasi itu masih ada baunya sampai sore.'}},
};
const CELETUK={
  1:['Bun, bapak itu kumisnya gede.','Bun, ayamnya Nenek Enok lepas lagi.','Aku boleh yang ngasih kembaliannya nggak?','Masih ada orang, Bun.','Bun, aku laper.'],
  2:['Bun, orangnya baru semua.','Yang di sana lagunya itu-itu terus.','Ibu ini yang kemarin, bukan?','Bun, buburnya tinggal dikit.'],
  3:['Bun, ibu itu cuma lewat. Dua kali.','HP Bunda bunyi lagi.','Bun, Om yang gede itu takut sama kucing.'],
};

// ---------- Pembaca naskah ----------
const NASKAH={};
(()=>{
  const baca=baris=>{ const akar=[], tumpuk=[{isi:akar}], atas=()=>tumpuk[tumpuk.length-1];
    for(const l of baris){ const c=l[0];
      if(l.startsWith('? ')){ const [t,e='',s='']=l.slice(2).split('::').map(x=>x.trim()); if(atas().pilih===undefined){ const n={j:'pilih',p:[]}; atas().isi.push(n); tumpuk.push({pilih:n,isi:null}) } const o={t,e,s,isi:[]}; atas().pilih.p.push(o); atas().isi=o.isi }
      else if(l==='/') tumpuk.pop();
      else if(l.startsWith('{ ')){ const n={j:'jika',s:l.slice(2),ya:[],tidak:[]}; atas().isi.push(n); tumpuk.push({n,isi:n.ya}) }
      else if(l==='|') atas().isi=atas().n.tidak;
      else if(l==='}') tumpuk.pop();
      else if(c==='>') atas().isi.push({j:'efek',e:l.slice(2)});
      else if(c==='@'){ const [t,m]=l.slice(2).split(' '); atas().isi.push({j:'tempat',t,m:m&&+m}) }
      else if(c==='+'||c==='-') atas().isi.push({j:c==='+'?'masuk':'keluar',o:l.slice(2).split(',').map(x=>x.trim())});
      else if(c==='#'){ const i=l.indexOf(':'); atas().isi.push({j:'buku',o:l.slice(2,i),t:l.slice(i+2)}) }
      else if(l.startsWith('* ')) atas().isi.push({j:'ket',t:l.slice(2)});
      else if(l.startsWith('k: ')) atas().isi.push({j:'kabar',t:l.slice(3)});
      else { const w=l.startsWith('wa '), i=l.indexOf(': '), [o,x]=l.slice(w?3:0,i).split('!'); atas().isi.push({j:w?'wa':'kata',o,x,t:l.slice(i+2)}) } }
    if(tumpuk.length!==1) throw Error('Naskah tidak seimbang'); return akar };
  for(const blok of NASKAH_TEKS.split('=== ').slice(1)){ const b=blok.split('\n').map(x=>x.trim()).filter(Boolean), [id,tempat,menit]=b.shift().split('|').map(x=>x.trim()); try{ NASKAH[id]={id,tempat,menit:+menit,isi:baca(b)} }catch(e){ e.message+=' di '+id; throw e } }
})();
