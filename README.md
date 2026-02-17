# 🚚 GeoPatrol — Aplikasi Mobile Kurir Siaga

<div align="center">

![Ionic](https://img.shields.io/badge/Ionic-8.0-3880FF?style=for-the-badge&logo=ionic&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-20-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8.1-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white)

**Aplikasi pelaporan pengiriman paket berbasis lokasi untuk kurir.**  
Dibangun dengan Ionic Angular + Capacitor + Express.js + MySQL.

</div>

---

## 📋 Deskripsi Singkat

**GeoPatrol Mobile App** adalah aplikasi mobile hybrid yang digunakan oleh kurir untuk melaporkan status pengiriman paket secara real-time. Aplikasi ini memanfaatkan fitur hardware smartphone seperti **GPS** dan **Kamera** untuk memvalidasi pengiriman dengan bukti koordinat dan foto.

### Skenario Penggunaan
> *Seorang kurir mengantar paket ke rumah pelanggan. Saat tiba di lokasi, kurir membuka aplikasi, GPS otomatis mendeteksi lokasi, kurir memfoto paket sebagai bukti, lalu mengirim laporan ke server yang tersimpan di database MySQL.*

---

## ✨ Fitur Utama

| # | Fitur | Deskripsi | Teknologi |
|---|-------|-----------|-----------|
| 1 | 🔐 **Autentikasi** | Login sederhana dengan session (localStorage) | Angular Router + localStorage |
| 2 | 📡 **Geo-Tagging (GPS)** | Mengambil koordinat Latitude & Longitude secara otomatis | `@capacitor/geolocation` |
| 3 | 📷 **Bukti Visual (Kamera)** | Mengambil foto bukti pengiriman langsung dari kamera HP | `@capacitor/camera` |
| 4 | 🗺️ **Visualisasi Peta** | Menampilkan lokasi kurir pada peta interaktif dengan marker | Leaflet.js + OpenStreetMap |
| 5 | 💾 **Penyimpanan Database** | Data laporan tersimpan ke database MySQL via REST API | Express.js + MySQL |

---

## 🏗️ Arsitektur Aplikasi

```
┌────────────────────┐   HTTP POST    ┌────────────────────┐   SQL INSERT   ┌──────────────┐
│   Ionic Angular    │  ───────────►  │   Express.js       │  ───────────►  │    MySQL      │
│   (Frontend)       │   JSON data    │   server-kurir.js  │   query        │   Database    │
│   Port: 8100       │                │   Port: 3000       │                │              │
│                    │  ◄───────────  │                    │  ◄───────────  │              │
│   - Login Page     │   JSON resp    │   /api/lapor-paket │   result       │ db_kurir_    │
│   - Home Page      │                │   /api/cek-server  │                │ siaga        │
│   - GPS + Kamera   │                │                    │                │              │
└────────────────────┘                └────────────────────┘                └──────────────┘
```

---

## 📂 Struktur Proyek

```
geopatrol-mobile-app/
├── src/
│   ├── app/
│   │   ├── home/                      # Halaman utama (Peta + Form + Kamera)
│   │   │   ├── home.page.ts           # Logic: GPS, Kamera, Kirim Data
│   │   │   ├── home.page.html         # Template: UI peta, form, tombol
│   │   │   └── home.page.scss         # Styling halaman utama
│   │   ├── login/                     # Halaman login
│   │   │   ├── login.page.ts          # Logic: autentikasi & session
│   │   │   ├── login.page.html        # Template: form login
│   │   │   └── login.page.scss        # Styling halaman login
│   │   ├── services/
│   │   │   └── kurir-mantap.service.ts # Service HTTP: kirim data ke server
│   │   ├── app.routes.ts              # Konfigurasi routing
│   │   └── app.component.ts           # Root component
│   ├── assets/                        # Asset gambar (ikon marker Leaflet)
│   ├── main.ts                        # Bootstrap aplikasi Angular
│   └── index.html                     # Entry point HTML
├── android/                           # Project Android (Capacitor)
├── server-kurir.js                    # 🖥️ Backend Express.js + MySQL
├── capacitor.config.ts                # Konfigurasi Capacitor (APK)
├── package.json                       # Dependencies & scripts
└── README.md                          # Dokumentasi (file ini)
```

---

## 🚀 Cara Menjalankan

### Prasyarat

- **Node.js** v18+ & npm
- **MySQL** (via XAMPP / Laragon / standalone)
- **Git**
- **Android Studio** (opsional, untuk build APK)

### 1. Clone Repository

```bash
git clone https://github.com/mudio24/geopatrol-mobile-app.git
cd geopatrol-mobile-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database MySQL

Buka **phpMyAdmin** atau terminal MySQL, lalu jalankan SQL berikut:

```sql
CREATE DATABASE IF NOT EXISTS db_kurir_siaga;
USE db_kurir_siaga;

CREATE TABLE IF NOT EXISTS catatan_pengiriman_paket (
  id_catatan INT AUTO_INCREMENT PRIMARY KEY,
  kode_pengantar VARCHAR(50) NOT NULL COMMENT 'ID unik kurir',
  nomor_resi_unik VARCHAR(100) NOT NULL COMMENT 'Nomor resi paket',
  titik_lintang DOUBLE NOT NULL COMMENT 'Latitude GPS',
  titik_bujur DOUBLE NOT NULL COMMENT 'Longitude GPS',
  jepretan_bukti LONGTEXT COMMENT 'Foto bukti pengiriman (Base64)',
  status_kiriman VARCHAR(30) DEFAULT 'Terkirim' COMMENT 'Status pengiriman',
  catatan_tambahan TEXT COMMENT 'Catatan dari kurir (opsional)',
  waktu_lapor TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Waktu laporan dibuat'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 4. Jalankan Backend Server

```bash
node server-kurir.js
```

Server akan berjalan di `http://localhost:3000`.

### 5. Jalankan Frontend (Browser)

```bash
npm start
```

Aplikasi akan terbuka di `http://localhost:8100`.

### 6. Build APK Android (Opsional)

```bash
npm run build
npx cap sync android
npx cap open android
```

Lalu build APK dari Android Studio.

---

## 🔐 Akun Demo

| Username | Password | Nama Lengkap |
|----------|----------|--------------|
| `kurir01` | `pass123` | Ahmad Fadillah |
| `kurir02` | `pass456` | Budi Santoso |
| `admin` | `admin123` | Admin Siaga |

---

## 🛠️ Teknologi yang Digunakan

| Kategori | Teknologi | Versi |
|----------|-----------|-------|
| **Frontend Framework** | Ionic Angular (Standalone) | 8.x |
| **Angular** | Angular | 20.x |
| **Mobile Bridge** | Capacitor | 8.1 |
| **GPS Plugin** | @capacitor/geolocation | 8.1 |
| **Camera Plugin** | @capacitor/camera | 8.0 |
| **Peta Interaktif** | Leaflet.js + OpenStreetMap | 1.9 |
| **Backend** | Express.js | 5.x |
| **Database** | MySQL (via mysql2) | — |
| **Bahasa** | TypeScript, HTML, SCSS | — |

---

## 📱 Data yang Disimpan

Setiap laporan yang dikirim menyimpan data berikut ke database MySQL:

| Field | Kolom Database | Sumber |
|-------|----------------|--------|
| ID Kurir | `kode_pengantar` | Input form |
| Nomor Resi | `nomor_resi_unik` | Input form |
| Latitude | `titik_lintang` | GPS Hardware |
| Longitude | `titik_bujur` | GPS Hardware |
| Foto Bukti | `jepretan_bukti` | Kamera HP (Base64) |
| Status | `status_kiriman` | Dropdown (Terkirim/Gagal/Pending) |
| Catatan | `catatan_tambahan` | Input form (opsional) |
| Waktu | `waktu_lapor` | Auto-generated (TIMESTAMP) |

---

## 📡 API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `POST` | `/api/lapor-paket` | Mengirim laporan pengiriman kurir |
| `GET` | `/api/cek-server` | Mengecek apakah server aktif |

### Contoh Request Body (`POST /api/lapor-paket`)

```json
{
  "kodePengantar": "kurir01",
  "nomorResiUnik": "JKT-2026-001",
  "titikLintangSaya": -6.200000,
  "titikBujurSaya": 106.816666,
  "jepretanPaket": "data:image/jpeg;base64,...",
  "statusKiriman": "Terkirim",
  "pesanTambahan": "Dititip ke tetangga"
}
```

---

## ⚙️ Konfigurasi Penting

### Koneksi Database (`server-kurir.js`)

```javascript
const jembatanDB = koneksiDatabase.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_kurir_siaga'
});
```

### IP Server untuk APK (`kurir-mantap.service.ts`)

Saat menguji di HP (APK), ganti IP ke alamat WiFi laptop:

```typescript
private alamatMarkas = `http://192.168.x.x:3000/api`;
```

> **Catatan:** HP dan laptop harus terhubung ke WiFi yang sama.

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan tugas kuliah **Pemrograman Bergerak — Pertemuan 13 — Semester 7**.

---

<div align="center">

**Dibuat dengan menggunakan Ionic + Angular + Capacitor**

</div>
