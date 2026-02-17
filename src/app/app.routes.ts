/**
 * ============================================================
 *  ROUTING APLIKASI - Kurir Siaga 🗺️
 * ============================================================
 *
 *  ► Terkait SYARAT 1: Autentikasi
 *  Routing diatur agar user HARUS login dulu sebelum bisa
 *  mengakses halaman utama (laporan).
 *
 *  Alur navigasi:
 *  1. User buka app → diarahkan ke /login (default)
 *  2. User login berhasil → pindah ke /home
 *  3. User logout → kembali ke /login
 *
 *  loadComponent = lazy loading (komponen di-load saat dibutuhkan)
 *  Ini menghemat memory karena tidak semua halaman di-load sekaligus.
 *
 * ============================================================
 */
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    // HALAMAN LOGIN (SYARAT 1: Autentikasi)
    // User harus memasukkan username & password di sini
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    // HALAMAN UTAMA (SYARAT 2-5: GPS, Kamera, Peta, Penyimpanan)
    // Halaman ini berisi semua fitur utama tugas
    // Guard sederhana ada di ngOnInit() home.page.ts (cek localStorage)
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    // DEFAULT: Redirect ke login saat pertama kali buka app
    // pathMatch: 'full' → hanya match jika path PERSIS kosong ('')
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
