/**
 * ============================================================
 *  CAPACITOR CONFIG - Konfigurasi Build APK
 * ============================================================
 *
 *  File ini mengkonfigurasi Capacitor — bridge antara web app
 *  (Ionic Angular) dan native app (Android APK).
 *
 *  Capacitor memungkinkan:
 *  - Akses hardware HP: Kamera (@capacitor/camera), GPS (@capacitor/geolocation)
 *  - Membangun APK dari web app
 *  - Menjalankan web app di WebView Android
 *
 *  Konfigurasi penting untuk APK:
 *  - cleartext: true → izinkan HTTP (bukan HTTPS) untuk development
 *  - androidScheme: 'http' → pastikan request di Android pakai HTTP
 *
 *  Tanpa konfigurasi ini, APK tidak bisa berkomunikasi dengan
 *  server Express yang berjalan di laptop via HTTP.
 *
 * ============================================================
 */
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Identitas aplikasi di Android
  appId: 'geopatrol.mobile.app',       // Package name (seperti com.example.app)
  appName: 'geopatrol-mobile-app',     // Nama app yang tampil di HP
  webDir: 'www',                        // Folder output build Angular (hasil ng build)

  // ============================================================
  //  KONFIGURASI SERVER/NETWORK
  //
  //  ⚠️ KRUSIAL UNTUK APK:
  //  Secara default, Android 9+ memblokir semua request HTTP (non-HTTPS).
  //  Karena server Express kita pakai HTTP (http://localhost:3000),
  //  maka kita HARUS mengaktifkan cleartext traffic.
  //
  //  Tanpa setting ini → APK tidak bisa mengirim data ke server Express!
  // ============================================================
  server: {
    cleartext: true,         // Izinkan HTTP (bukan cuma HTTPS)
    androidScheme: 'http'    // Scheme default untuk Android: HTTP
  },

  // Konfigurasi per-plugin
  plugins: {
    // ► SYARAT 3: Plugin Kamera
    Camera: {
      // Kamera menggunakan FileProvider yang sudah di-setup di AndroidManifest.xml
      // Foto sementara disimpan di cache directory aplikasi
    },
    // ► SYARAT 2: Plugin GPS/Geolocation
    Geolocation: {
      // Permission GPS sudah didaftarkan di AndroidManifest.xml:
      // ACCESS_FINE_LOCATION dan ACCESS_COARSE_LOCATION
    }
  }
};

export default config;
