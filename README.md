# YU.DAWET — Platform Pemesanan & POS Keliling Minuman Tradisional

**YU.DAWET** adalah aplikasi web mobile-first berbasis **Laravel 13**, **Inertia.js**, dan **React (TypeScript)** yang dirancang untuk mendigitalisasi operasional bisnis minuman dawet — mulai dari pemesanan online oleh pelanggan, sistem kasir keliling (*Mobile POS*) untuk mitra driver, hingga pemantauan armada dan penjualan secara *real-time* oleh pemilik usaha (Admin).

---

## Mengapa YU.DAWET Dibuat? (Product Overview)

Pelaku usaha minuman tradisional keliling dan gerai UMKM sering menghadapi tiga kendala utama:
1. **Sulit memantau posisi dan performa penjual keliling (driver)** saat jam operasional berlangsung.
2. **Transaksi tunai dan QRIS statis rawan salah hitung** karena pembeli harus mengetik nominal pembayaran secara manual.
3. **Pelanggan tidak punya saluran pemesanan online terpusat** untuk memilih gerai terdekat, kustomisasi topping, dan melacak pesanan.

**YU.DAWET** menyatukan ketiga kebutuhan tersebut dalam satu platform dengan **pemisahan alur kerja berdasarkan peran (*role-based experience*)**.

---

## Ekosistem & Fitur Utama

### 1. Customer (Pembeli)
- **Registrasi & Login Fleksibel**: Daftar khusus sebagai Customer via form email atau **Google OAuth** (`/register/customer`).
- **Katalog Interaktif & Kustomisasi Menu**: Pilih varian ukuran/rasa, atur level gula & es, serta tambahkan topping.
- **Pemilihan Outlet & Promo**: Pilih gerai terdekat dan lihat banner promo aktif.
- **Keranjang, Favorit & Lacak Pesanan**: Simpan menu favorit, checkout, dan pantau status pesanan beserta riwayat belanja.
- **Profil Lengkap**: Kelola foto profil, nomor WhatsApp, jenis kelamin, tanggal lahir, dan alamat pengiriman.

### 2. Driver / Mitra Penjual Keliling (Mobile POS)
- **Registrasi Terpisah untuk Mitra**: Daftar sebagai Driver (`/register/driver`) dan otomatis mendapatkan kode mitra unik (`DRV-XXXXX`).
- **Mode Kasir POS**: Tampilan khusus kasir untuk menunjukkan menu ke pembeli di lapangan dan mencatat transaksi langsung.
- **GPS Wajib Aktif**: Sistem memantau status GPS perangkat driver secara berkala dan memblokir checkout jika GPS tidak aktif, sehingga posisi penjual selalu akurat.
- **Dynamic QRIS Generator (EMVCo)**: Mengonversi payload QRIS statis merchant menjadi **QRIS Dinamis** dengan nominal transaksi yang sudah terkunci otomatis dan dihitung ulang *checksum* CRC-16/CCITT-FALSE-nya. Pembeli cukup scan dan langsung bayar tanpa input nominal manual.
- **Riwayat Penjualan Driver**: Rekap transaksi dan total omzet harian milik driver.

### 3. Admin / Pemilik Usaha (Owner Dashboard)
- **Ringkasan Bisnis**: Pantau total pendapatan, jumlah pesanan, driver aktif/online, dan daftar pelanggan.
- **Live GPS Tracking Map**: Peta interaktif berbasis **Leaflet** yang menampilkan lokasi *real-time* seluruh driver aktif, status GPS, serta kontrol aktivasi akun driver.
- **Manajemen Produk, Outlet & Pesanan**: CRUD produk (beserta upload gambar, varian, topping), pengelolaan gerai, dan pembaruan status pesanan.
- **Monitoring Customer**: Daftar pelanggan terdaftar beserta metode registrasi (Google/Email), jumlah pesanan, dan total belanja.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Backend** | PHP 8.3, Laravel 13, Laravel Breeze, Laravel Socialite (Google OAuth) |
| **Frontend** | React 18, TypeScript, Inertia.js, Tailwind CSS, Motion, Lucide Icons |
| **Peta & QRIS** | Leaflet (Live GPS Map), `qrcode` + Custom `QrisService` (EMVCo CRC-16) |
| **Database** | MySQL / MariaDB (SQLite untuk automated testing) |
| **Testing & Quality** | PHPUnit 12, Laravel Pint, TypeScript (`tsc`) |

---

## Menjalankan Proyek di Lokal

### Prasyarat
- PHP >= 8.3
- Composer
- Node.js & npm
- MySQL / MariaDB

### Langkah Instalasi

```bash
# 1. Clone repository
git clone https://github.com/nyuannata/YU.DAWET.git
cd YU.DAWET

# 2. Install dependency backend & frontend
composer install
npm install

# 3. Siapkan file environment
cp .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi database dan Google OAuth di `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dawet_in
DB_USERNAME=root
DB_PASSWORD=

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://127.0.0.1:8080/auth/google/callback
```

Jalankan migrasi, seeder, storage link, dan build asset:

```bash
php artisan migrate --seed
php artisan storage:link
npm run build
php artisan serve --port=8080
```

Buka `http://127.0.0.1:8080` di browser.

---

## Akun Demo (Hasil Seeder)

| Role | Email | Password | Akses |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@dawetin.com` | `password` | Panel Admin (`/admin`) |
| **Driver** | `driver@dawetin.com` | `password` | Mode Kasir POS & GPS (`/`) |
| **Customer** | `customer@dawetin.com` | `password` | Pemesanan Online (`/`) |

---

## Pengujian (Automated Testing)

Proyek ini dilengkapi dengan feature & unit test menggunakan PHPUnit untuk alur autentikasi, Google OAuth, registrasi terpisah, layanan QRIS dinamis, profil pengguna, dan alur transaksi driver POS:

```bash
php artisan test
```

---

## Lisensi

Proyek ini dibuat sebagai portofolio pengembangan sistem aplikasi full-stack dan tersedia di bawah lisensi [MIT](https://opensource.org/licenses/MIT).
