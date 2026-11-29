# A Little Wish Tonight 🌙

Web game ulang tahun dengan tema **cozy night**. Pemain menjadi tokoh utama dalam petualangan lima misi, mengumpulkan hadiah, menghias kue, meniup lilin, lalu membuka pesan ulang tahun personal.

## Fitur

- Opening screen, surat misterius, dan mission board.
- Lima misi berurutan: menyusun surat, mencari benda tersembunyi, puzzle simbol, menghias kue, dan perayaan akhir.
- Progress dan inventory tersimpan di Local Storage browser.
- Nama penerima, nama pengirim, dan pesan ulang tahun dapat diedit.
- Efek suara sintetis ringan, tombol sound on/off, dan animasi confetti.
- Layout responsif untuk HP dan laptop.
- Seluruh ilustrasi karakter utama disimpan lokal di `public/assets/character.svg`.

## Personalisasi ucapan ulang tahun

Buka file:

`src/config/birthdayConfig.js`

Ubah bagian ini:

```js
recipientName: 'Birthday Star',
senderName: 'Someone who cares',
birthdayMessage: {
  title: 'Happy Birthday!',
  paragraphs: [
    'Tulis pesan ulang tahunmu di sini.',
    'Tambahkan paragraf berikutnya jika diperlukan.'
  ],
  closing: 'Semoga semua harapan baik menemukan jalannya kepadamu. ♡'
}
```

`recipientName` adalah nama orang yang memainkan game (yang sedang berulang tahun). `senderName` adalah nama pengirim pesan. Isi pesan boleh diganti seluruhnya. Simpan file setelah selesai.

Untuk mengganti ilustrasi karakter, ganti file `public/assets/character.svg` dengan SVG lain yang tetap memakai nama file yang sama.

## Menjalankan di komputer

Persyaratan: Node.js versi 20 atau lebih baru dan npm.

1. Ekstrak ZIP.
2. Buka folder `a-little-wish-tonight` di terminal.
3. Jalankan:

```bash
npm install
npm run dev
```

4. Buka alamat lokal yang ditampilkan Vite (biasanya `http://localhost:5173`).

Untuk memeriksa versi production:

```bash
npm run build
npm run preview
```

Folder hasil build akan dibuat di `dist/`.

## Deploy ke Vercel

Proyek ini sudah memiliki `vercel.json`, `package.json`, dan konfigurasi Vite. Tidak memerlukan environment variable, database, Redis, atau backend.

**Pilihan A — lewat GitHub (disarankan)**

1. Ekstrak ZIP di komputer.
2. Buat repository baru di GitHub.
3. Upload seluruh isi folder proyek ke repository tersebut. Pastikan `package.json` berada di root repository, bukan di dalam folder bertingkat tambahan.
4. Di Vercel, pilih **Add New → Project**, lalu import repository GitHub tadi.
5. Pastikan pengaturan build:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install` (default)
6. Klik **Deploy**. Vercel akan menjalankan build dan menerbitkan URL website.

**Pilihan B — lewat Vercel CLI**

Jika Node.js dan npm sudah terpasang, buka terminal di root folder proyek lalu jalankan:

```bash
npm install
npm run build
npx vercel
```

Ikuti pertanyaan CLI. Untuk menerbitkan production deployment, jalankan `npx vercel --prod`.

## Catatan penyimpanan

Progress disimpan di Local Storage sehingga bertahan saat halaman di-refresh pada browser dan perangkat yang sama. Data tidak otomatis tersinkron ke perangkat lain atau browser lain. Tombol **Restart game** menghapus progress lokal dan memulai ulang permainan.

## Struktur penting

```text
public/assets/       Ilustrasi lokal
src/components/      Komponen tampilan yang dipakai ulang
src/missions/        Logika empat mini-game
src/config/          Data misi dan personalisasi
src/utils/           Penyimpanan lokal dan efek suara
src/App.jsx          Navigasi dan state utama game
src/styles.css       Seluruh styling dan responsivitas
vercel.json          Rewrite untuk single-page app
```

## Troubleshooting

- **`npm` atau `node` tidak dikenali:** Node.js belum terpasang atau terminal belum dibuka ulang setelah instalasi. Deploy melalui GitHub + Vercel tidak membutuhkan Node.js lokal karena build dijalankan oleh Vercel.
- **Build gagal:** pastikan file `package.json` berada di root proyek dan gunakan Node.js 20+ untuk build lokal.
- **Progress lama masih muncul:** gunakan tombol **Restart game** di Mission Board atau hapus data situs dari pengaturan browser.
- **Musik tidak terdengar:** versi ini memakai efek nada sintetis singkat, bukan musik latar penuh. Pastikan Sound on dan lakukan interaksi dengan tombol game.
