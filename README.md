# QuizCeria

Website kuis anak SD menggunakan HTML, CSS, dan JavaScript murni (tanpa React, tanpa database).

## Menjalankan
Buka `index.html` melalui Live Server atau deploy sebagai static site. Karena soal dimuat dengan `fetch`, jangan membuka file HTML langsung lewat `file://`.

## Deploy ke Vercel
1. Upload seluruh isi folder ini ke repository GitHub.
2. Di Vercel pilih **Add New → Project**, lalu import repository.
3. Framework Preset pilih **Other**.
4. Build Command dan Output Directory dikosongkan (atau output directory `.` bila diminta).
5. Klik Deploy.

Tidak perlu backend atau environment variable.

## Mengubah soal
Edit `data/questions.json`. Setiap soal memiliki:
- `q`: teks pertanyaan
- `options`: empat pilihan jawaban
- `answer`: indeks jawaban benar (A=0, B=1, C=2, D=3)
- `explain`: pembahasan singkat

## Penyimpanan riwayat
Riwayat menggunakan LocalStorage pada browser/perangkat yang mengerjakan quiz. Data tidak tersinkron antarperangkat dan dapat terhapus jika data situs/browser dibersihkan.

## Catatan isi
Bank soal yang disertakan adalah soal contoh untuk menguji fungsi aplikasi, bukan transkripsi lengkap dari kisi-kisi sekolah. Ganti atau lengkapi soal di `data/questions.json` sesuai kisi-kisi resmi sebelum dipakai untuk penilaian.
