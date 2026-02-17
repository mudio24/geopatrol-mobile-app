/**
 * ============================================================
 *  MAIN.TS - Entry Point Aplikasi Angular
 * ============================================================
 *
 *  File ini adalah TITIK AWAL aplikasi Angular.
 *  Fungsinya:
 *  1. Memulai (bootstrap) Angular application
 *  2. Mendaftarkan provider-provider yang dibutuhkan seluruh app
 *  3. Mengkonfigurasi routing
 *
 *  Provider penting:
 *  - IonicRouteStrategy  → Strategi routing khusus Ionic
 *  - provideIonicAngular  → Mengaktifkan komponen-komponen Ionic
 *  - provideHttpClient    → WAJIB! Mengaktifkan HttpClient untuk HTTP request
 *                          Tanpa ini, service KurirMantapService tidak bisa
 *                          POST data ke server Express (SYARAT 5: Penyimpanan)
 *  - provideRouter        → Mengaktifkan sistem routing (login ↔ home)
 *
 * ============================================================
 */

import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';

// ⚠️ PENTING: provideHttpClient WAJIB diimport dan didaftarkan!
// Tanpa ini, Angular HttpClient tidak tersedia → data tidak bisa dikirim ke server
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// Bootstrap (memulai) aplikasi Angular dengan semua konfigurasi
bootstrapApplication(AppComponent, {
  providers: [
    // Strategi routing Ionic (mengatur cache halaman)
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },

    // Mengaktifkan framework Ionic (komponen UI, animasi, gesture)
    provideIonicAngular(),

    // ► SYARAT 5: Mengaktifkan HttpClient untuk kirim data ke MySQL via Express
    // Jika baris ini dihapus → KurirMantapService error: "No provider for HttpClient"
    provideHttpClient(),

    // Mengaktifkan routing + preload semua modul (agar navigasi cepat)
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
