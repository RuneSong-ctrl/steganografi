# Integrasi ChaCha20 dan Steganografi LSB

Proyek ini adalah aplikasi berbasis web yang dirancang untuk mengamankan informasi digital dengan menggabungkan algoritma kriptografi aliran (stream cipher) ChaCha20 dan metode steganografi Least Significant Bit (LSB) pada media citra digital (gambar). 

Pengembangan sistem ini mengacu pada penelitian terbaru guna memastikan kerahasiaan data yang tinggi serta meminimalisir degradasi kualitas pada citra penampung (cover object). Aplikasi ini dilengkapi dengan fitur penghitungan metrik evaluasi secara otomatis, yaitu PSNR (Peak Signal-to-Noise Ratio) dan SSIM (Structural Similarity Index), untuk mengukur kualitas citra steganografi yang dihasilkan.

## Fitur Utama

- Enkripsi dan Dekripsi Teks: Menggunakan algoritma ChaCha20 yang aman dan cepat.
- Steganografi LSB (Encode & Decode): Menyisipkan pesan terenkripsi ke dalam piksel gambar tanpa merusak visual gambar secara kasat mata.
- Evaluasi Kualitas Citra: Menampilkan nilai PSNR dan SSIM secara instan setelah proses penyisipan (encode) selesai.
- Antarmuka Responsif: Dibangun dengan teknologi web modern untuk kemudahan penggunaan.

## Teknologi yang Digunakan

Bagian Frontend (Klien):
- React.js (via Vite)
- Tailwind CSS v4

Bagian Backend (Server):
- Python 3
- Flask & Flask-CORS
- Cryptography (Implementasi ChaCha20)
- OpenCV & Numpy (Pemrosesan citra digital)
- Scikit-Image (Perhitungan metrik PSNR dan SSIM)

## Persyaratan Sistem

Sebelum menjalankan proyek ini, pastikan sistem Anda telah terinstal:
- Node.js (versi 18 atau lebih baru)
- Python (versi 3.8 atau lebih baru)

## Cara Menjalankan Proyek

Proyek ini terdiri dari dua bagian yang harus dijalankan secara bersamaan: Backend dan Frontend.

### 1. Menjalankan Backend (Python Flask)

Buka terminal dan arahkan direktori ke folder backend (`stego-backend`).

a. Buat dan aktifkan lingkungan virtual (Virtual Environment):
   Untuk Windows:
   ```bash
       python -m venv venv
       venv\Scripts\activate
   ```
   Untuk macOS/Linux:
   ```bash
       python3 -m venv venv
       source venv/bin/activate
   ```

b. Instal semua dependensi yang dibutuhkan melalui file requirements:
 ```bash
       python -m pip install -r requirements.txt
 ```

c. Jalankan server Flask:
```bash
       python app.py
```

   Server backend akan berjalan di `http://127.0.0.1:5000`. Biarkan terminal ini tetap terbuka.

### 2. Menjalankan Frontend (React Vite)

Buka terminal baru dan arahkan direktori ke folder frontend (`stego-frontend`).

a. Instal dependensi Node.js:
```bash
       npm install
```

b. Jalankan server pengembangan Vite:
```bash
       npm run dev
```

c. Buka aplikasi di peramban (browser) Anda. Vite biasanya akan menjalankan antarmuka web di `http://localhost:5173/`.

## Penggunaan Aplikasi

1. Proses Encode (Menyembunyikan Pesan):
   - Buka tab "Sembunyikan (Encode)".
   - Unggah gambar sampul (cover image) berekstensi .png atau .jpg.
   - Masukkan pesan rahasia yang ingin disembunyikan.
   - Masukkan kata sandi (kunci rahasia).
   - Klik tombol proses. Sistem akan menampilkan metrik PSNR/SSIM dan menyediakan tautan unduh untuk citra steganografi.

2. Proses Decode (Membongkar Pesan):
   - Buka tab "Bongkar (Decode)".
   - Unggah citra steganografi yang telah diunduh sebelumnya.
   - Masukkan kata sandi yang sama persis saat proses encode.
   - Klik tombol proses untuk mengekstrak dan mendekripsi pesan rahasia.
