/**
 * ============================================================
 *  HALAMAN LOGIN KURIR SIAGA 🔐
 * ============================================================
 *
 *  ► MEMENUHI SYARAT 1: Autentikasi
 *  "Login sederhana (Boleh menggunakan materi P12)"
 *
 *  Implementasi:
 *  - Form login sederhana dengan Username & Password
 *  - Data akun kurir di-hardcode (untuk demo, tidak pakai database auth)
 *  - Session disimpan di localStorage browser
 *  - Kalau sudah login, langsung redirect ke /home
 *  - Kalau belum login, tidak bisa akses /home (dicek di home.page.ts)
 *
 *  Alur Autentikasi:
 *  ┌──────────┐    Login    ┌──────────┐    Logout    ┌──────────┐
 *  │  /login  │  ────────►  │  /home   │  ──────────► │  /login  │
 *  │ (form)   │  sukses     │ (peta+   │  hapus       │ (form)   │
 *  │          │  +session   │  form)   │  session     │          │
 *  └──────────┘             └──────────┘              └──────────┘
 *
 * ============================================================
 */

// Import Angular core
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';     // Untuk [(ngModel)] di form login
import { Router } from '@angular/router';         // Untuk navigasi ke /home setelah login

// Import komponen UI Ionic
import {
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonItem, IonInput, IonButton, IonIcon, IonText,
    IonLabel, IonSpinner
} from '@ionic/angular/standalone';

// Import ikon
import { addIcons } from 'ionicons';
import { logIn, personCircle } from 'ionicons/icons';

@Component({
    selector: 'app-login',
    templateUrl: 'login.page.html',
    styleUrls: ['login.page.scss'],
    // Standalone Component Ionic: semua dependency di-import langsung
    imports: [
        CommonModule,
        FormsModule,
        IonHeader, IonToolbar, IonTitle, IonContent,
        IonCard, IonCardHeader, IonCardTitle, IonCardContent,
        IonItem, IonInput, IonButton, IonIcon, IonText,
        IonLabel, IonSpinner
    ],
})
export class LoginPage {

    // ============================================================
    //  VARIABEL FORM LOGIN
    //  Variabel yang di-bind ke input field di template HTML
    // ============================================================
    namaKurirMasuk: string = '';        // Username yang diketik user
    sandiRahasiaMasuk: string = '';     // Password yang diketik user
    sedangProsesLogin: boolean = false;  // Flag loading (tampilkan spinner)
    pesanKesalahanLogin: string = '';    // Pesan error jika login gagal

    /**
     * DAFTAR AKUN KURIR YANG VALID
     *
     * Di aplikasi nyata (production), data akun harusnya disimpan di database
     * dan password di-hash. Tapi karena ini tugas kuliah, kita hardcode
     * beberapa akun demo untuk demonstrasi fitur autentikasi.
     *
     * Setiap akun punya:
     * - namaUser      : username untuk login
     * - sandiRahasia  : password untuk login
     * - namaLengkap   : nama yang ditampilkan di halaman home
     */
    private daftarAkunKurir = [
        { namaUser: 'kurir01', sandiRahasia: 'pass123', namaLengkap: 'Ahmad Fadillah' },
        { namaUser: 'kurir02', sandiRahasia: 'pass456', namaLengkap: 'Budi Santoso' },
        { namaUser: 'admin', sandiRahasia: 'admin123', namaLengkap: 'Admin Siaga' }
    ];

    constructor(private navigasiRouter: Router) {
        addIcons({ logIn, personCircle });

        // ----------------------------------------------------------
        //  CEK SESSION: Apakah user sudah login sebelumnya?
        //  Jika ada data session di localStorage, user langsung
        //  di-redirect ke /home tanpa perlu login ulang.
        //  Ini seperti fitur "Remember Me" yang sudah otomatis.
        // ----------------------------------------------------------
        const sessionAktif = localStorage.getItem('sesiKurirAktif');
        if (sessionAktif) {
            console.log('🔓 Session masih aktif, langsung masuk ke home!');
            this.navigasiRouter.navigateByUrl('/home');
        }
    }

    /**
     * prosesLoginKurir() — FUNGSI UTAMA AUTENTIKASI
     *
     * Dipanggil saat tombol "Masuk" ditekan.
     *
     * Alur kerja:
     * 1. Validasi: cek username & password tidak kosong
     * 2. Cari akun yang cocok di daftarAkunKurir
     * 3. Jika cocok:
     *    → Simpan data session ke localStorage (namaUser, namaLengkap, waktuLogin)
     *    → Redirect ke halaman /home
     * 4. Jika tidak cocok:
     *    → Tampilkan pesan error "Username atau password salah"
     *
     * setTimeout(800ms) digunakan untuk simulasi delay login,
     * agar terlihat realistis seperti sedang memproses login ke server.
     */
    prosesLoginKurir() {
        console.log('🔐 Proses login dimulai...');

        // Validasi: username dan password tidak boleh kosong
        if (!this.namaKurirMasuk.trim() || !this.sandiRahasiaMasuk.trim()) {
            this.pesanKesalahanLogin = 'Username dan password wajib diisi bro! 😤';
            return;
        }

        this.sedangProsesLogin = true;    // Tampilkan spinner loading
        this.pesanKesalahanLogin = '';     // Reset pesan error

        // Simulasi delay login (800ms) 
        setTimeout(() => {
            // Cari akun yang username DAN password-nya cocok
            const akunKetemu = this.daftarAkunKurir.find(
                akun => akun.namaUser === this.namaKurirMasuk.trim() &&
                    akun.sandiRahasia === this.sandiRahasiaMasuk.trim()
            );

            if (akunKetemu) {
                // ✅ LOGIN BERHASIL
                console.log(`✅ Login berhasil! Selamat datang ${akunKetemu.namaLengkap}`);

                // Simpan session ke localStorage
                // Data ini akan dibaca oleh home.page.ts untuk:
                // 1. Menampilkan nama kurir di header
                // 2. Auto-fill ID Kurir di form
                // 3. Memastikan user sudah login (guard)
                localStorage.setItem('sesiKurirAktif', JSON.stringify({
                    namaUser: akunKetemu.namaUser,        // Username akun
                    namaLengkap: akunKetemu.namaLengkap,  // Nama lengkap
                    waktuLogin: new Date().toISOString()   // Waktu login
                }));

                // Redirect ke halaman utama (peta + form laporan)
                this.navigasiRouter.navigateByUrl('/home');
            } else {
                // ❌ LOGIN GAGAL — username/password salah
                console.warn('❌ Login gagal: username atau password salah');
                this.pesanKesalahanLogin = 'Username atau password salah! Coba lagi ya. 🔒';
            }

            this.sedangProsesLogin = false;   // Matikan spinner
        }, 800);
    }
}
