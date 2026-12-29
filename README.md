# Petualangan Juara PJOK - Kelas 6 SD Semester 2

Game edukasi berbasis web (HTML, CSS, JavaScript murni) berbentuk petualangan dengan 25 soal pilihan ganda seputar materi PJOK kelas 6 SD semester 2: permainan bola besar & kecil, atletik, pencak silat, senam lantai, senam irama, renang, kebugaran jasmani, dan kesehatan (P3K, NAPZA, gizi).

**Catatan tentang "Apps Script":** game ini dibangun sebagai situs statis (HTML/CSS/JS tanpa backend) karena ini yang paling cocok untuk hosting di Vercel. Google Apps Script (produk Google untuk Google Sheets/Docs) tidak bisa dipasang di Vercel, jadi tidak dipakai di sini. Semua logika permainan berjalan di browser, dan skor terbaik disimpan otomatis di perangkat pemain (localStorage). Jika yang dimaksud adalah backend Google Apps Script (misalnya menyimpan skor ke Google Sheets), beri tahu saya dan ini bisa ditambahkan sebagai fitur lanjutan.

## Struktur Proyek
```
.
├── index.html       Halaman utama & struktur game
├── style.css        Tampilan & animasi bertema petualangan
├── questions.js      Bank 25 soal PJOK kelas 6 semester 2
├── script.js         Logika permainan (peta pos, timer, skor, hasil)
└── vercel.json       Konfigurasi ringan untuk Vercel
```

## Cara Bermain
1. Pemain memasukkan nama lalu menekan "Mulai Petualangan".
2. Peta berisi 25 pos; pos yang aktif (menyala) diketuk untuk membuka soal.
3. Setiap soal punya 4 pilihan jawaban dan waktu 20 detik.
4. Jawaban benar menambah skor dan membuka pos berikutnya; jawaban salah akan menampilkan pembahasan singkat dan mengurangi "semangat" (nyawa kosmetik), namun permainan tetap berlanjut hingga 25 soal selesai.
5. Di akhir permainan tampil skor, jumlah benar/salah, predikat (Juara Emas/Perak/Perunggu/Semangat Belajar Lagi), dan daftar pembahasan lengkap untuk belajar ulang.
6. Skor terbaik tersimpan otomatis di perangkat (localStorage) dan ditampilkan di layar awal.

## Menjalankan Secara Lokal
Tidak perlu instalasi apa pun karena ini situs statis murni. Buka langsung `index.html` di browser, atau jalankan server lokal sederhana:
```bash
npx serve .
```
lalu buka alamat yang ditampilkan (biasanya http://localhost:3000).

## Deploy ke Vercel
### Opsi A - Vercel CLI
```bash
npm install -g vercel
vercel login
vercel
```
Ikuti instruksi di terminal (pilih "Other"/static saat ditanya framework). Setelah selesai, Vercel akan memberi URL live. Untuk deploy produksi: `vercel --prod`.

### Opsi B - Dashboard Vercel (tanpa CLI)
1. Unggah folder ini ke repository GitHub/GitLab/Bitbucket.
2. Buka https://vercel.com/new dan impor repository tersebut.
3. Biarkan pengaturan default (Framework Preset: *Other*, tanpa Build Command) karena situs ini statis.
4. Klik **Deploy**.

## Mengubah/Menambah Soal
Edit array `QUESTIONS` di `questions.js`. Setiap soal memiliki struktur:
```js
{ topic: "Nama Materi", icon: "🏀", text: "Pertanyaan ...", options: ["A","B","C","D"], answer: 1, explain: "Pembahasan singkat." }
```
`answer` adalah indeks (mulai 0) dari jawaban yang benar di dalam `options`.
