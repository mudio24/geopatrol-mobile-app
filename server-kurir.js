/**
 * ============================================================
 *  SERVER KURIR SIAGA 🚀
 *  Backend Express.js + MySQL
 * ============================================================
 *
 *  ► MEMENUHI SYARAT 5: Penyimpanan ke Database MySQL
 *  "Data (Koordinat + Nama Lokasi + Nama User) tersimpan ke Database MySQL"
 *
 *  File ini adalah SERVER BACKEND yang berjalan di laptop/komputer.
 *  Tugasnya:
 *  1. Menerima data laporan dari aplikasi Ionic (frontend) via HTTP POST
 *  2. Memvalidasi data yang masuk
 *  3. Menyimpan data ke database MySQL (tabel catatan_pengiriman_paket)
 *  4. Mengirim response balik ke frontend (sukses/gagal)
 *
 *  Cara menjalankan: node server-kurir.js
 *  Server akan berjalan di http://localhost:3000
 *
 *  Alur lengkap:
 *  ┌────────┐  HTTP POST  ┌────────────────┐  SQL INSERT  ┌──────────────┐
 *  │ Ionic  │ ──────────► │ server-kurir.js│ ───────────► │ MySQL        │
 *  │ App    │  JSON data  │ (Express.js)   │  query       │ db_kurir_    │
 *  │ (HP)   │             │ port 3000      │              │ siaga        │
 *  └────────┘             └────────────────┘              └──────────────┘
 *
 * ============================================================
 */

// ============================================================
//  BAGIAN 1: IMPORT LIBRARY (Node.js Modules)
//  Library yang dibutuhkan oleh server
// ============================================================

/**
 * express     = Framework web Node.js untuk membuat REST API
 *               Digunakan untuk membuat endpoint POST /api/lapor-paket
 * cors        = Middleware untuk mengizinkan Cross-Origin Request
 *               Tanpa ini, frontend Ionic di port 8100 tidak bisa
 *               mengakses server di port 3000 (browser memblokir)
 * body-parser = Middleware untuk mem-parsing body request JSON
 *               Tanpa ini, req.body akan undefined
 * mysql2      = Driver Node.js untuk koneksi ke database MySQL
 *               Digunakan untuk menjalankan query SQL
 */
const expresSiaga = require('express');
const tembokPembatas = require('cors');
const tukangParsBody = require('body-parser');
const koneksiDatabase = require('mysql2');

// Buat instance aplikasi Express
const aplikasiServer = expresSiaga();

// Port server: 3000 (agar tidak bentrok dengan Ionic di 8100)
const nomorGerbang = 3000;


// ============================================================
//  BAGIAN 2: MIDDLEWARE
//  Middleware = fungsi yang dijalankan SEBELUM request sampai ke endpoint
// ============================================================

/**
 * CORS (Cross-Origin Resource Sharing)
 *
 * Browser menerapkan "Same-Origin Policy" yang memblokir request
 * dari domain/port berbeda. Karena:
 * - Frontend Ionic jalan di http://localhost:8100
 * - Backend Express jalan di http://localhost:3000
 *
 * Maka kita butuh CORS untuk mengizinkan frontend mengakses backend.
 * origin: '*' = izinkan semua domain (development mode)
 */
aplikasiServer.use(tembokPembatas({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));

/**
 * Body Parser JSON
 *
 * Middleware ini mem-parsing body request dari format JSON string
 * menjadi objek JavaScript yang bisa diakses via req.body.
 *
 * limit: '50mb' = batas ukuran body request 50MB
 * Ini PENTING karena kita mengirim foto Base64 yang ukurannya bisa besar.
 * Foto kamera HP bisa 2-5MB dalam format Base64.
 */
aplikasiServer.use(tukangParsBody.json({ limit: '50mb' }));
aplikasiServer.use(tukangParsBody.urlencoded({ extended: true, limit: '50mb' }));


// ============================================================
//  BAGIAN 3: KONEKSI DATABASE MYSQL
//  Membuat koneksi ke database MySQL menggunakan mysql2
// ============================================================

/**
 * Konfigurasi koneksi MySQL
 *
 * host     : alamat server MySQL (biasanya 'localhost' jika MySQL di PC sendiri)
 * user     : username MySQL (default XAMPP: 'root')
 * password : password MySQL (default XAMPP: '' / kosong)
 * database : nama database yang dibuat untuk menyimpan data kurir
 *
 * ⚠️ PASTIKAN:
 * 1. MySQL sudah berjalan (bisa via XAMPP / Laragon)
 * 2. Database 'db_kurir_siaga' sudah dibuat (jalankan SQL di bawah)
 */
const jembatanDB = koneksiDatabase.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_kurir_siaga'
});

// Test koneksi ke database saat server pertama kali dijalankan
jembatanDB.connect((masalahKoneksi) => {
    if (masalahKoneksi) {
        console.error('❌ Waduh, gagal nyambung ke database nih:', masalahKoneksi.message);
        console.error('📋 Pastikan MySQL udah jalan dan database "db_kurir_siaga" sudah dibuat ya!');
        return;
    }
    console.log('✅ Mantap! Database MySQL udah connected, siap terima data!');
});


// ============================================================
//  BAGIAN 4: SQL UNTUK MEMBUAT TABLE
//  ► Jalankan SQL ini di phpMyAdmin atau terminal MySQL
//  
//  Tabel ini menyimpan SEMUA data sesuai syarat tugas:
//  - IdKurir           → kolom: kode_pengantar
//  - No Resi           → kolom: nomor_resi_unik
//  - Foto Paket        → kolom: jepretan_bukti (LONGTEXT, format Base64)
//  - Koordinat Penerima → kolom: titik_lintang + titik_bujur
//  - Status (Terkirim) → kolom: status_kiriman
// ============================================================
/*
  CREATE DATABASE IF NOT EXISTS db_kurir_siaga;
  USE db_kurir_siaga;

  CREATE TABLE IF NOT EXISTS catatan_pengiriman_paket (
    id_catatan INT AUTO_INCREMENT PRIMARY KEY,
    kode_pengantar VARCHAR(50) NOT NULL COMMENT 'ID unik kurir → IdKurir',
    nomor_resi_unik VARCHAR(100) NOT NULL COMMENT 'Nomor resi paket → No Resi',
    titik_lintang DOUBLE NOT NULL COMMENT 'Latitude GPS → Koordinat Penerima',
    titik_bujur DOUBLE NOT NULL COMMENT 'Longitude GPS → Koordinat Penerima',
    jepretan_bukti LONGTEXT COMMENT 'Foto bukti pengiriman Base64 → Foto Paket',
    status_kiriman VARCHAR(30) DEFAULT 'Terkirim' COMMENT 'Status pengiriman → Status (Terkirim)',
    catatan_tambahan TEXT COMMENT 'Catatan dari kurir (opsional)',
    waktu_lapor TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Waktu laporan dibuat (otomatis)'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
*/


// ============================================================
//  BAGIAN 5: ENDPOINT POST /api/lapor-paket
//  ► ENDPOINT UTAMA — Menerima dan menyimpan laporan kurir
//
//  Ini endpoint yang dipanggil oleh frontend saat kurir
//  menekan tombol "Kirim Laporan Pengiriman".
//
//  Method : POST
//  URL    : http://[IP]:3000/api/lapor-paket
//  Body   : JSON berisi data laporan kurir
// ============================================================
aplikasiServer.post('/api/lapor-paket', (permintaanMasuk, balasanKeluar) => {

    // ----------------------------------------------------------
    //  LANGKAH 1: Ambil data dari body request (dikirim oleh frontend)
    //
    //  Destructuring = mengekstrak field-field dari req.body
    //  Setiap field sesuai dengan PayloadLaporanKurir di frontend
    // ----------------------------------------------------------
    const {
        kodePengantar,     // → IdKurir: ID kurir yang mengirim paket
        nomorResiUnik,     // → No Resi: Nomor resi paket
        titikLintangSaya,  // → Koordinat: Latitude dari GPS
        titikBujurSaya,    // → Koordinat: Longitude dari GPS
        jepretanPaket,     // → Foto Paket: string Base64 dari kamera
        statusKiriman,     // → Status: 'Terkirim' / 'Gagal' / 'Pending'
        pesanTambahan      // → Catatan tambahan (opsional)
    } = permintaanMasuk.body;

    // ----------------------------------------------------------
    //  LANGKAH 2: Validasi data wajib
    //  Pastikan field-field yang WAJIB ada tidak kosong.
    //  Jika kosong → tolak dengan HTTP 400 (Bad Request)
    // ----------------------------------------------------------
    if (!kodePengantar || !nomorResiUnik || !titikLintangSaya || !titikBujurSaya) {
        console.warn('⚠️ Ada data wajib yang kosong nich, tolak aja bro!');
        return balasanKeluar.status(400).json({
            statusLaporan: 'GAGAL_VALIDASI',
            pesanServer: 'Eh data wajib ada yang kosong nich! Pastiin ID Kurir, Resi, sama GPS udah terisi semua ya.',
            waktuServer: new Date().toISOString()
        });
    }

    // ----------------------------------------------------------
    //  LANGKAH 3: Siapkan query INSERT SQL
    //
    //  Query ini memasukkan data ke tabel catatan_pengiriman_paket.
    //  Tanda ? (placeholder) mencegah SQL Injection.
    //  Urutan kolom harus SAMA dengan urutan values di array.
    //
    //  Kolom yang diisi:
    //  kode_pengantar  → IdKurir
    //  nomor_resi_unik → No Resi
    //  titik_lintang   → Latitude (Koordinat Penerima)
    //  titik_bujur     → Longitude (Koordinat Penerima)
    //  jepretan_bukti  → Foto Paket (Base64)
    //  status_kiriman  → Status (Terkirim/Gagal/Pending)
    //  catatan_tambahan→ Catatan opsional
    // ----------------------------------------------------------
    const queryMasukkanData = `
    INSERT INTO catatan_pengiriman_paket 
    (kode_pengantar, nomor_resi_unik, titik_lintang, titik_bujur, jepretan_bukti, status_kiriman, catatan_tambahan) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

    // Array data yang akan di-INSERT (urutan harus sama dengan kolom di query)
    const isiDataMasuk = [
        kodePengantar,                      // → kode_pengantar
        nomorResiUnik,                      // → nomor_resi_unik
        titikLintangSaya,                   // → titik_lintang
        titikBujurSaya,                     // → titik_bujur
        jepretanPaket || null,              // → jepretan_bukti (boleh null)
        statusKiriman || 'Terkirim',        // → status_kiriman (default 'Terkirim')
        pesanTambahan || null               // → catatan_tambahan (boleh null)
    ];

    // ----------------------------------------------------------
    //  LANGKAH 4: Eksekusi query INSERT ke database MySQL
    //
    //  jembatanDB.query() menjalankan SQL query ke MySQL.
    //  Callback menerima 2 parameter:
    //  - gagalInsert  : objek error jika query gagal
    //  - hasilInsert  : objek hasil jika query berhasil
    //    hasilInsert.insertId = ID auto_increment dari record baru
    // ----------------------------------------------------------
    jembatanDB.query(queryMasukkanData, isiDataMasuk, (gagalInsert, hasilInsert) => {
        if (gagalInsert) {
            // Query gagal → kirim response HTTP 500 (Internal Server Error)
            console.error('❌ Gagal masukin data ke database bro:', gagalInsert.message);
            return balasanKeluar.status(500).json({
                statusLaporan: 'GAGAL_DATABASE',
                pesanServer: 'Server error pas simpen ke database, coba lagi deh.',
                detailError: gagalInsert.message,
                waktuServer: new Date().toISOString()
            });
        }

        // Query berhasil → kirim response HTTP 201 (Created)
        console.log(`🎉 Laporan paket resi [${nomorResiUnik}] dari kurir [${kodePengantar}] berhasil disimpan! ID: ${hasilInsert.insertId}`);

        return balasanKeluar.status(201).json({
            statusLaporan: 'SUKSES_TERSIMPAN',
            pesanServer: `Mantap jiwa! Laporan resi ${nomorResiUnik} berhasil dicatat ke database.`,
            idCatatanBaru: hasilInsert.insertId,  // ID record baru di database
            waktuServer: new Date().toISOString()
        });
    });
});


// ============================================================
//  BAGIAN 6: ENDPOINT GET /api/cek-server
//  Endpoint sederhana untuk mengecek apakah server masih berjalan
// ============================================================
aplikasiServer.get('/api/cek-server', (req, res) => {
    res.json({
        statusServer: 'HIDUP_JAYA',
        pesanServer: 'Server Kurir Siaga aktif dan siap menerima laporan! 🚀',
        waktuServer: new Date().toISOString()
    });
});


// ============================================================
//  BAGIAN 7: JALANKAN SERVER
//  Server mulai mendengarkan request di port yang ditentukan
// ============================================================
aplikasiServer.listen(nomorGerbang, () => {
    console.log('');
    console.log('🏁 ============================================');
    console.log(`🚀 Server Kurir Siaga jalan di port ${nomorGerbang}!`);
    console.log(`📡 Endpoint lapor: http://localhost:${nomorGerbang}/api/lapor-paket`);
    console.log(`🩺 Cek server:     http://localhost:${nomorGerbang}/api/cek-server`);
    console.log('🏁 ============================================');
    console.log('');
});
