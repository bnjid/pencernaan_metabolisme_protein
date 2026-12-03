# Duel Enzim: Kuis dan Game Dua Grup Real-time

Kuis **Pencernaan dan Metabolisme Protein** (Biokimia, Universitas Surabaya) untuk dua tim yang bertanding secara langsung. Satu orang jadi **host** (proyektor/laptop), peserta bergabung lewat HP dengan kode ruangan atau QR.

Situs: https://bnjid.github.io/pencernaan_metabolisme_protein/

## Cara main

1. Host buka situs, klik **Buat ruangan**. Muncul kode 4 karakter dan QR.
2. Peserta buka situs di HP (atau pindai QR), isi nama, pilih **Tim Pepsin** atau **Tim Tripsin**.
3. Host atur mode, jumlah soal, waktu, topik, lalu **Mulai**.
4. Peserta menjawab di HP. Host menampilkan soal, papan skor, dan pembahasan.

### Mode
- **Duel**: skor tim dijumlah/dirata-rata. Tiap jawaban benar bernilai 100 + bonus kecepatan (maks 100) + bonus beruntun.
- **Tarik tambang**: tim dengan akurasi lebih tinggi pada soal itu menarik tali satu langkah lebih dekat. Tali putus di ujung, tim itu menang.

### Jenis soal
Pilihan ganda, benar/salah, dan **urutkan** (mis. urutan jalur pencernaan, +10 detik). Ada 78 soal dalam 4 topik: struktur protein, pencernaan, absorpsi, metabolisme. Skor seri berlanjut ke *sudden death*. Ada tombol **Main lagi** (rematch).

## Teknis

- Situs statis (HTML/CSS/JS murni, tanpa build). Library ada di `vendor/` (PeerJS 1.5.4, qrcode-generator).
- Real-time lewat **WebRTC (PeerJS)**. Host bertindak sebagai server permainan; peserta terhubung langsung ke host. Broker publik PeerJS hanya dipakai untuk saling menemukan.
- Perlu internet. Tidak ada server TURN, jadi pada jaringan yang memblokir WebRTC (sebagian Wi-Fi kampus) sambungan bisa gagal. Solusi: pakai hotspot HP host.
- Jika host menyegarkan halaman, ruangan dipulihkan dari `localStorage` dan peserta tersambung ulang otomatis.
- `?local=1` memakai BroadcastChannel (tab di satu browser), berguna untuk uji coba tanpa internet.

## Menjalankan lokal

```bash
python3 -m http.server 8123
```

Buka http://localhost:8123/?local=1 untuk uji tanpa jaringan.

## Mengubah soal

Edit `questions.js`. Format: `mcq` (`o[0]` adalah jawaban benar, urutan diacak saat game), `tf` (`a: true/false`), `order` (`o` dalam urutan benar). Field `x` adalah pembahasan.

## Deploy

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
