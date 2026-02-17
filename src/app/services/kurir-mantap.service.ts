/**
 * ============================================================
 *  SERVICE KURIR MANTAP 🚚
 * ============================================================
 *
 *  ► TERKAIT SYARAT 5: Penyimpanan ke Database MySQL
 *
 *  Service ini adalah JEMBATAN antara frontend (Ionic Angular)
 *  dan backend (Express.js + MySQL).
 *
 *  Alur data:
 *  ┌──────────────┐   HTTP POST    ┌────────────────┐   INSERT    ┌──────────┐
 *  │  HomePage     │  ───────────►  │  Express.js    │  ────────► │  MySQL   │
 *  │  (Angular)    │   JSON data    │  server-kurir  │   query    │  DB      │
 *  └──────────────┘                 └────────────────┘            └──────────┘
 *
 *  Service ini menggunakan Angular HttpClient untuk mengirim
 *  data laporan kurir ke endpoint /api/lapor-paket di server.
 *
 * ============================================================
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * INTERFACE: PayloadLaporanKurir
 *
 * Mendefinisikan struktur data yang dikirim ke server.
 * Sesuai spesifikasi tugas:
 * "Data Disimpan: IdKurir, No Resi, Foto Paket, Koordinat Penerima, Status (Terkirim)"
 *
 * Interface ini memastikan TypeScript mengetahui tipe data di setiap field,
 * sehingga IDE bisa memberikan autocomplete dan error checking.
 */
export interface PayloadLaporanKurir {
    kodePengantar: string;       // → IdKurir (ID unik kurir pengantar)
    nomorResiUnik: string;       // → No Resi (nomor resi paket)
    titikLintangSaya: number;    // → Koordinat Penerima: Latitude dari GPS
    titikBujurSaya: number;      // → Koordinat Penerima: Longitude dari GPS
    jepretanPaket: string;       // → Foto Paket: string Base64 dari kamera
    statusKiriman: string;       // → Status: 'Terkirim' / 'Gagal' / 'Pending'
    pesanTambahan?: string;      // → Catatan tambahan (opsional, tanda ? = boleh null)
}

/**
 * INTERFACE: BalasanServer
 *
 * Mendefinisikan struktur response yang dikirim balik oleh server
 * setelah berhasil/gagal menyimpan data ke database.
 */
export interface BalasanServer {
    statusLaporan: string;       // Status: 'SUKSES_TERSIMPAN' / 'GAGAL_DATABASE'
    pesanServer: string;         // Pesan dari server (human-readable)
    idCatatanBaru?: number;      // ID record baru yang dibuat di database (auto-increment)
    waktuServer: string;         // Timestamp dari server
}

/**
 * @Injectable({ providedIn: 'root' })
 * = Service ini otomatis tersedia di seluruh aplikasi (singleton)
 * = Tidak perlu di-import manual di setiap komponen
 * = Angular yang mengelola lifecycle-nya
 */
@Injectable({
    providedIn: 'root'
})
export class KurirMantapService {

    // ============================================================
    //  KONFIGURASI ALAMAT SERVER
    // ============================================================
    //
    //  ⚠️  PENTING UNTUK APK:
    //  Saat test di browser → pakai 'localhost'
    //  Saat test di HP (APK) → GANTI ke IP WiFi laptop!
    //
    //  Cara cari IP laptop:
    //  1. Buka CMD (Command Prompt)
    //  2. Ketik: ipconfig
    //  3. Cari "IPv4 Address" di bagian WiFi adapter
    //  4. Contoh: 192.168.1.10
    //
    //  HP dan laptop HARUS terhubung ke WiFi yang sama!
    // ============================================================
    private ipLaptopKamu = 'localhost';  // ← GANTI INI kalau test di HP!
    private alamatMarkas = `http://192.168.0.102:3000/api`;

    // Header HTTP: memberitahu server bahwa data kita berformat JSON
    private kepalaSurat = new HttpHeaders({
        'Content-Type': 'application/json'
    });

    /**
     * Constructor: Angular meng-inject HttpClient secara otomatis.
     * HttpClient ini yang melakukan request HTTP ke server.
     */
    constructor(private tukangKirimHttp: HttpClient) {
        console.log(`📡 KurirMantapService siap! Target server: ${this.alamatMarkas}`);
    }

    /**
     * kirimLaporanKurir() — FUNGSI UTAMA PENGIRIMAN DATA
     *
     * Mengirim data laporan kurir ke server Express.js melalui HTTP POST.
     *
     * Alur:
     * 1. Terima parameter dataMantap (PayloadLaporanKurir) dari homepage
     * 2. POST ke URL: http://[IP]:3000/api/lapor-paket
     * 3. Server Express menerima → validasi → INSERT ke MySQL
     * 4. Server membalas dengan BalasanServer (status & ID record)
     * 5. Observable dikembalikan → homepage subscribe untuk mendapat respon
     *
     * @param dataMantap  - Objek berisi IdKurir, No Resi, Foto, Koordinat, Status
     * @returns Observable<BalasanServer> - Respon dari server (async)
     */
    kirimLaporanKurir(dataMantap: PayloadLaporanKurir): Observable<BalasanServer> {
        const urlTujuan = `${this.alamatMarkas}/lapor-paket`;
        console.log('🚀 Nembak data ke server:', urlTujuan);
        console.log('📦 Payload yang dikirim (tanpa foto biar gak kegedean log-nya):', {
            ...dataMantap,
            jepretanPaket: dataMantap.jepretanPaket ? '[ADA FOTO BASE64]' : '[KOSONG]'
        });

        // HTTP POST request ke server Express
        // tukangKirimHttp.post<T>(url, body, options) mengembalikan Observable<T>
        return this.tukangKirimHttp.post<BalasanServer>(
            urlTujuan,           // URL endpoint server
            dataMantap,          // Body request (JSON otomatis)
            { headers: this.kepalaSurat }  // Header Content-Type: application/json
        );
    }

    /**
     * cekServerHidup() — Endpoint health check
     *
     * Digunakan untuk mengecek apakah server Express masih berjalan.
     * GET ke: http://[IP]:3000/api/cek-server
     */
    cekServerHidup(): Observable<any> {
        return this.tukangKirimHttp.get(`${this.alamatMarkas}/cek-server`);
    }
}
