# Ensiklopedia 2026 · "Dengar, Dengar, Dengar"

Landing page kilas balik 2026 untuk Kompas.id. Halaman statis (HTML, CSS, JavaScript) tanpa proses build.

## Isi halaman

- **Hero**: judul "Dengar, Dengar, Dengar" dengan kartu peristiwa yang tersebar saat di-scroll.
- **Lima suara**: cerita audio dari wartawan dan redaktur.
- **Kuis persona**: ajakan ikut kuis dan contoh kartu persona.
- **Dari keresahan, jadi tindakan**: carousel kasus tindak lanjut.
- **Peta suara**: suara warga per provinsi, dengan filter topik.

## Struktur

```
index.html      halaman utama
css/style.css   seluruh gaya
js/main.js      animasi dan interaksi
assets/         gambar, ikon, dan SVG dari Figma
```

## Menjalankan di komputer

```bash
python3 -m http.server 5173
```

Lalu buka http://localhost:5173.

## Deploy

Project terhubung ke Vercel. Setiap push ke branch `main` otomatis memperbarui situs.

## Sebelum rilis

- Ganti tautan "Baca artikel" (`href="#"`) dengan URL artikel Kompas.id.
- Ganti foto placeholder dengan foto Kompas.
- Verifikasi fakta dan angka peristiwa.
