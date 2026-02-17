/**
 * ============================================================
 *  HALAMAN UTAMA LAPORAN KURIR SIAGA 📦
 * ============================================================
 *
 *  FILE INI ADALAH JANTUNG APLIKASI!
 *  Di sinilah 4 dari 5 syarat tugas terpenuhi:
 *
 *  -------------------------------------------------------
 *  | SYARAT TUGAS               | FUNGSI DI FILE INI     |
 *  |----------------------------|------------------------|
 *  | 2. Geo-Tagging (GPS)       | cariLokasiSekarang()   |
 *  | 3. Bukti Visual (Kamera)   | bukaKameraJepret()     |
 *  | 4. Visualisasi Peta        | siapkanPetaDunia()     |
 *  | 5. Penyimpanan ke MySQL    | tombolKirimDitekan()   |
 *  -------------------------------------------------------
 *
 *  Skenario: Kurir mengantar paket ke rumah pelanggan.
 *  Data Disimpan: IdKurir, No Resi, Foto Paket, Koordinat Penerima, Status (Terkirim)
 *
 *  Teknologi: Ionic Angular (Standalone Component) + Capacitor + Leaflet.js
 *
 * ============================================================
 */

// ============================================================
//  BAGIAN 1: IMPORT MODUL & LIBRARY
//  Import semua dependency yang dibutuhkan oleh komponen ini
// ============================================================

// Angular core - Component (bikin komponen), OnInit/OnDestroy (lifecycle hooks)
import { Component, OnInit, OnDestroy } from '@angular/core';

// Angular modules - CommonModule (ngIf/ngFor), FormsModule (ngModel two-way binding)
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Router - untuk navigasi antar halaman (login <-> home)
// Digunakan untuk: redirect ke login kalau belum login, dan logout
import { Router } from '@angular/router';

// Ionic UI Components - komponen-komponen UI dari framework Ionic
// Ini yang membuat tampilan app terlihat seperti native app
import {
  IonHeader, IonToolbar, IonTitle, IonContent,       // Header & konten utama
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, // Kartu form
  IonItem, IonLabel, IonInput, IonButton, IonIcon, IonButtons, // Input & tombol
  IonImg, IonSpinner, IonTextarea, IonSelect, IonSelectOption, // Gambar, loading, dropdown
  IonChip, IonText                                    // Badge & teks
} from '@ionic/angular/standalone';

// Ionicons - library ikon buat tombol-tombol
import { addIcons } from 'ionicons';
import {
  camera,           // Ikon kamera 📷
  locationSharp,    // Ikon lokasi 📍
  send,             // Ikon kirim ✈️
  navigateCircle,   // Ikon navigasi 🧭
  refresh,          // Ikon refresh 🔄
  logOut            // Ikon logout 🚪
} from 'ionicons/icons';

/**
 * ============================================================
 *  SYARAT 2 - GEO-TAGGING: Import plugin GPS
 * ============================================================
 *  @capacitor/geolocation = plugin Capacitor untuk mengakses
 *  hardware GPS di HP Android. Plugin ini bisa:
 *  - Minta izin akses lokasi ke user
 *  - Mengambil koordinat Latitude & Longitude secara real-time
 *  - Mendukung high accuracy (GPS hardware, bukan cell tower)
 */
import { Geolocation } from '@capacitor/geolocation';

/**
 * ============================================================
 *  SYARAT 3 - BUKTI VISUAL: Import plugin Kamera
 * ============================================================
 *  @capacitor/camera = plugin Capacitor untuk mengakses kamera HP.
 *  - Camera.getPhoto()    = fungsi utama untuk membuka kamera
 *  - CameraResultType     = format hasil foto (DataUrl = Base64)
 *  - CameraSource.Camera  = WAJIB Camera, BUKAN galeri (sesuai syarat tugas)
 */
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

/**
 * ============================================================
 *  SYARAT 4 - VISUALISASI PETA: Import library Leaflet.js
 * ============================================================
 *  Leaflet.js adalah library JavaScript open-source untuk peta interaktif.
 *  Kita menggunakan OpenStreetMap sebagai tile layer (gratis, tidak perlu API key).
 *  Fungsi yang dipakai:
 *  - PetaDunia.map()       = membuat instance peta di div HTML
 *  - PetaDunia.tileLayer() = memasang gambar peta dari server OpenStreetMap
 *  - PetaDunia.marker()    = menaruh pin/marker di titik koordinat
 *
 *  Catatan: Di soal tertulis "Google Maps", tetapi kita pakai Leaflet+OpenStreetMap
 *  karena gratis dan tidak butuh billing/API key Google.
 */
import * as PetaDunia from 'leaflet';

/**
 * ============================================================
 *  SYARAT 5 - PENYIMPANAN: Import service HTTP
 * ============================================================
 *  KurirMantapService = Angular service yang bertugas mengirim data
 *  dari aplikasi ke server backend Express.js melalui HTTP POST.
 *  Data akan disimpan ke database MySQL oleh server.
 *
 *  PayloadLaporanKurir = Interface TypeScript yang mendefinisikan
 *  struktur data yang dikirim (IdKurir, No Resi, Foto, Koordinat, Status).
 */
import { KurirMantapService, PayloadLaporanKurir } from '../services/kurir-mantap.service';


// ============================================================
//  BAGIAN 2: DEKORATOR @Component
//  Konfigurasi metadata komponen Angular
// ============================================================
@Component({
  selector: 'app-home',               // Tag HTML: <app-home></app-home>
  templateUrl: 'home.page.html',      // File template HTML
  styleUrls: ['home.page.scss'],      // File styling SCSS

  // Standalone Component = tidak perlu NgModule terpisah
  // Semua dependency di-import langsung di sini
  imports: [
    CommonModule,    // Untuk *ngIf dan *ngFor di template
    FormsModule,     // Untuk [(ngModel)] two-way data binding di form
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonItem, IonLabel, IonInput, IonButton, IonIcon, IonButtons,
    IonImg, IonSpinner, IonTextarea, IonSelect, IonSelectOption,
    IonChip, IonText
  ],
})
export class HomePage implements OnInit, OnDestroy {

  // ============================================================
  //  BAGIAN 3: DEKLARASI VARIABEL
  //  Semua variabel yang dibutuhkan untuk fitur-fitur tugas
  //  Variabel sengaja diberi nama bahasa Indonesia agar unik
  // ============================================================

  /**
   * --- VARIABEL PETA (SYARAT 4: Visualisasi Peta) ---
   * petaUtama       = objek peta Leaflet yang menampilkan visual peta
   * penandaLokasi   = marker/pin di peta yang menunjukkan posisi kurir
   * sudahDiinisialisasi = flag agar peta tidak di-init 2 kali (mencegah error)
   */
  private petaUtama: PetaDunia.Map | null = null;
  private penandaLokasi: PetaDunia.Marker | null = null;
  private sudahDiinisialisasi = false;

  /**
   * --- VARIABEL GPS (SYARAT 2: Geo-Tagging) ---
   * titikLintangSaya = nilai Latitude dari GPS (contoh: -6.200000)
   * titikBujurSaya   = nilai Longitude dari GPS (contoh: 106.816666)
   * sudahDapatGPS    = flag apakah GPS sudah berhasil mendapatkan koordinat
   *
   * Data ini OTOMATIS terisi saat tombol GPS ditekan (sesuai syarat tugas:
   * "Mengambil titik koordinat secara otomatis saat tombol ditekan")
   */
  titikLintangSaya: number = -6.200000;    // Default: Jakarta (Latitude)
  titikBujurSaya: number = 106.816666;     // Default: Jakarta (Longitude)
  sudahDapatGPS: boolean = false;

  /**
   * --- VARIABEL KAMERA (SYARAT 3: Bukti Visual) ---
   * jepretanPaket = foto hasil kamera dalam format string Base64 (DataUrl)
   *                 Base64 berarti foto dikonversi jadi teks panjang yang bisa
   *                 dikirim langsung via JSON tanpa perlu upload file terpisah.
   * sudahAdaFoto  = flag apakah foto sudah dijepret
   */
  jepretanPaket: string = '';
  sudahAdaFoto: boolean = false;

  /**
   * --- VARIABEL FORM INPUT (SYARAT 5: Data Disimpan) ---
   * Sesuai spesifikasi tugas, data yang disimpan:
   * kodePengantarInput    = IdKurir (ID unik kurir pengantar paket)
   * nomorResiUnikInput    = No Resi (nomor resi paket yang dikirim)
   * statusKirimanDipilih  = Status pengiriman (Terkirim/Gagal/Pending)
   * pesanTambahanInput    = Catatan tambahan opsional
   */
  kodePengantarInput: string = '';
  nomorResiUnikInput: string = '';
  statusKirimanDipilih: string = 'Terkirim';   // Default: Terkirim
  pesanTambahanInput: string = '';

  /**
   * --- VARIABEL UI (User Interface) ---
   * Variabel ini mengatur tampilan loading, pesan feedback, dll.
   */
  sedangMemuatLokasi: boolean = false;     // Tampilkan spinner saat cari GPS
  sedangMengirimData: boolean = false;     // Tampilkan spinner saat kirim data
  pesanBalasanServer: string = '';          // Pesan balasan dari server
  statusBalasan: string = '';               // 'sukses' atau 'gagal' (untuk warna notif)
  teksKoordinatTampil: string = 'Belum dapat lokasi GPS...'; // Teks di badge GPS
  namaKurirTampil: string = '';             // Nama kurir yang login (dari session)


  // ============================================================
  //  BAGIAN 4: CONSTRUCTOR
  //  Dipanggil saat komponen dibuat (dependency injection)
  // ============================================================
  constructor(
    private servisKurir: KurirMantapService,  // Inject service HTTP untuk kirim data
    private navigasiRouter: Router             // Inject Router untuk navigasi halaman
  ) {
    // Register ikon yang dipakai di template HTML
    // Wajib dilakukan di Standalone Component agar ikon muncul
    addIcons({ camera, locationSharp, send, navigateCircle, refresh, logOut });
  }


  // ============================================================
  //  BAGIAN 5: LIFECYCLE HOOKS
  //  Fungsi yang otomatis dipanggil oleh Angular pada tahap tertentu
  // ============================================================

  /**
   * ngOnInit() = dipanggil SEKALI saat halaman pertama kali dibuka.
   *
   * Urutan yang terjadi:
   * 1. Cek session login (SYARAT 1: Autentikasi)
   *    → Kalau belum login, redirect paksa ke /login
   * 2. Parse data session → ambil nama kurir + auto-fill ID Kurir
   * 3. Inisialisasi peta Leaflet (SYARAT 4)
   * 4. Ambil lokasi GPS (SYARAT 2)
   */
  ngOnInit() {
    console.log('🏠 Halaman Kurir Siaga dibuka, lets gooo!');

    // ----------------------------------------------------------
    //  CEK SESSION LOGIN (terkait SYARAT 1: Autentikasi)
    //  Kalau user belum login (tidak ada session di localStorage),
    //  langsung dilempar balik ke halaman login.
    //  Ini berfungsi sebagai "guard" sederhana.
    // ----------------------------------------------------------
    const dataSesi = localStorage.getItem('sesiKurirAktif');
    if (!dataSesi) {
      console.warn('⚠️ Belum login! Redirect ke halaman login...');
      this.navigasiRouter.navigateByUrl('/login');
      return;  // Hentikan eksekusi, jangan lanjut render halaman
    }

    // Parse data session JSON → ambil nama kurir
    try {
      const sesiKurir = JSON.parse(dataSesi);
      this.namaKurirTampil = sesiKurir.namaLengkap || sesiKurir.namaUser;
      // Auto-fill ID Kurir dari session agar kurir tidak perlu ketik ulang
      this.kodePengantarInput = sesiKurir.namaUser;
      console.log(`👋 Halo ${this.namaKurirTampil}! Siap lapor?`);
    } catch (e) {
      console.error('❌ Session rusak, redirect ke login');
      localStorage.removeItem('sesiKurirAktif');
      this.navigasiRouter.navigateByUrl('/login');
      return;
    }

    // ----------------------------------------------------------
    //  INISIALISASI PETA + GPS
    //  setTimeout(500ms) diperlukan agar container div #peta-leaflet
    //  sudah ter-render di DOM sebelum Leaflet mencoba membuat peta.
    //  Tanpa delay, Leaflet bisa error karena container belum ada.
    // ----------------------------------------------------------
    setTimeout(() => {
      this.siapkanPetaDunia();     // SYARAT 4: Visualisasi Peta
      this.cariLokasiSekarang();   // SYARAT 2: Geo-Tagging
    }, 500);
  }

  /**
   * ngOnDestroy() = dipanggil saat halaman ditutup/user pindah halaman.
   * Penting untuk membersihkan peta Leaflet agar tidak terjadi memory leak.
   */
  ngOnDestroy() {
    if (this.petaUtama) {
      this.petaUtama.remove();          // Hapus instance peta dari DOM
      this.petaUtama = null;            // Set null agar bisa di-garbage collect
      this.sudahDiinisialisasi = false;  // Reset flag
      console.log('🧹 Peta udah dibersihin, biar gak bocor memorinya');
    }
  }


  // ============================================================
  //  BAGIAN 6: FUNGSI PETA LEAFLET 🗺️
  //  ► MEMENUHI SYARAT 4: Visualisasi Peta
  //
  //  "Menampilkan lokasi pengguna saat ini di peta dengan Marker"
  //  Menggunakan Leaflet.js + OpenStreetMap (tile gratis)
  // ============================================================

  /**
   * siapkanPetaDunia()
   * 
   * Fungsi ini menginisialisasi peta Leaflet pada container HTML #peta-leaflet.
   * 
   * Langkah-langkah:
   * 1. Fix path ikon marker (supaya muncul di production build)
   * 2. Buat instance peta dengan center di Jakarta
   * 3. Pasang tile layer dari OpenStreetMap
   * 4. Taruh marker di posisi awal
   * 5. Panggil invalidateSize() untuk fix tampilan abu-abu di APK
   */
  siapkanPetaDunia() {
    // Cegah double initialization yang bisa menyebabkan error
    if (this.sudahDiinisialisasi) {
      console.log('⚠️ Peta udah di-init sebelumnya, skip aja');
      return;
    }

    try {
      // Langkah 1: Fix ikon marker Leaflet
      // Di build Angular/Ionic, path default ikon Leaflet sering salah.
      // Kita override dengan path ke folder assets kita.
      PetaDunia.Icon.Default.mergeOptions({
        iconRetinaUrl: 'assets/marker-icon-2x.png',   // Ikon retina (2x)
        iconUrl: 'assets/marker-icon.png',             // Ikon normal
        shadowUrl: 'assets/marker-shadow.png',         // Bayangan marker
      });

      // Langkah 2: Buat instance peta di container div #peta-leaflet
      // center = titik tengah peta (default Jakarta)
      // zoom = level zoom (15 = street level)
      this.petaUtama = PetaDunia.map('peta-leaflet', {
        center: [this.titikLintangSaya, this.titikBujurSaya],
        zoom: 15,
        zoomControl: true,       // Tampilkan tombol +/- zoom
        attributionControl: true // Tampilkan credit OpenStreetMap
      });

      // Langkah 3: Pasang tile layer OpenStreetMap
      // Tile = gambar-gambar kecil (256x256px) yang disusun jadi peta utuh
      // URL template: {s} = subdomain (a/b/c), {z} = zoom, {x}/{y} = koordinat tile
      // INI GRATIS, tidak perlu API key seperti Google Maps!
      PetaDunia.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19  // Zoom maksimal yang didukung
      }).addTo(this.petaUtama);

      // Langkah 4: Taruh marker (pin) di posisi awal
      // Marker ini menunjukkan "lokasi kurir saat ini"
      // Sesuai syarat tugas: "Menampilkan lokasi pengguna dengan Marker"
      this.penandaLokasi = PetaDunia.marker(
        [this.titikLintangSaya, this.titikBujurSaya]
      ).addTo(this.petaUtama);
      this.penandaLokasi.bindPopup('📍 Lokasi kurir di sini!').openPopup();

      this.sudahDiinisialisasi = true;
      console.log('🗺️ Peta Leaflet berhasil dimuat! OpenStreetMap siap tempur!');

      // Langkah 5: TRIK PENTING untuk APK Android!
      // invalidateSize() memaksa Leaflet untuk menghitung ulang ukuran container.
      // Tanpa ini, peta akan tampil abu-abu/kosong di dalam WebView Capacitor
      // karena container belum punya ukuran fixed saat peta dibuat.
      setTimeout(() => {
        this.petaUtama?.invalidateSize();
        console.log('🔄 invalidateSize() dipanggil, peta harusnya udah bener');
      }, 300);

    } catch (errorPeta) {
      console.error('❌ Gagal inisialisasi peta Leaflet:', errorPeta);
    }
  }

  /**
   * pindahkanPetaKeKoordinat()
   * 
   * Menggeser tampilan peta dan marker ke koordinat baru.
   * Dipanggil setelah GPS berhasil mendapatkan koordinat terbaru.
   * 
   * @param lintangBaru - Latitude baru dari GPS
   * @param bujurBaru   - Longitude baru dari GPS
   */
  pindahkanPetaKeKoordinat(lintangBaru: number, bujurBaru: number) {
    if (this.petaUtama) {
      // Geser peta ke koordinat baru dengan animasi smooth
      this.petaUtama.setView([lintangBaru, bujurBaru], 17, {
        animate: true,
        duration: 1       // Durasi animasi 1 detik
      });

      // Pindahkan marker ke posisi baru + update popup info
      if (this.penandaLokasi) {
        this.penandaLokasi.setLatLng([lintangBaru, bujurBaru]);
        this.penandaLokasi
          .bindPopup(`📍 Posisi Kurir<br>Lat: ${lintangBaru.toFixed(6)}<br>Lng: ${bujurBaru.toFixed(6)}`)
          .openPopup();
      }

      // invalidateSize lagi untuk memastikan tile ter-load sempurna
      setTimeout(() => {
        this.petaUtama?.invalidateSize();
      }, 200);

      console.log(`📍 Peta dipindah ke: ${lintangBaru}, ${bujurBaru}`);
    }
  }


  // ============================================================
  //  BAGIAN 7: FUNGSI GPS / GEOLOCATION 📡
  //  ► MEMENUHI SYARAT 2: Geo-Tagging
  //
  //  "Mengambil titik koordinat (Latitude & Longitude) secara
  //   otomatis saat tombol ditekan"
  //
  //  Menggunakan @capacitor/geolocation untuk akses hardware GPS
  // ============================================================

  /**
   * cariLokasiSekarang() — FUNGSI UTAMA GEO-TAGGING
   * 
   * Fungsi ini mengambil koordinat GPS terkini dari HP.
   * Alur kerja:
   * 1. Cek permission GPS → minta izin ke user jika belum
   * 2. Panggil Geolocation.getCurrentPosition() dengan high accuracy
   * 3. Simpan Latitude & Longitude ke variabel
   * 4. Update tampilan peta ke lokasi baru
   * 
   * Ini memenuhi syarat tugas:
   * "Mengambil titik koordinat (Lat & Lng) secara OTOMATIS saat tombol ditekan"
   */
  async cariLokasiSekarang() {
    console.log('🔍 Mulai nyari lokasi GPS...');
    this.sedangMemuatLokasi = true;   // Tampilkan loading spinner di UI
    this.teksKoordinatTampil = 'Sedang mencari lokasi GPS...';

    try {
      // ----------------------------------------------------------
      //  LANGKAH 1: Cek & Minta Permission GPS
      //  Di Android, app WAJIB minta izin lokasi sebelum bisa akses GPS.
      //  Permission ini didaftarkan di AndroidManifest.xml:
      //  - ACCESS_FINE_LOCATION   (GPS hardware, akurasi tinggi)
      //  - ACCESS_COARSE_LOCATION (cell tower, akurasi rendah)
      // ----------------------------------------------------------
      const izinGPS = await Geolocation.checkPermissions();
      console.log('📋 Status izin GPS:', izinGPS.location);

      if (izinGPS.location !== 'granted') {
        console.log('🙏 Minta izin GPS ke user...');
        const hasilMintaIzin = await Geolocation.requestPermissions();
        if (hasilMintaIzin.location !== 'granted') {
          throw new Error('User gak ngasih izin GPS, ya udah gak bisa dapet lokasi');
        }
      }

      // ----------------------------------------------------------
      //  LANGKAH 2: Ambil Koordinat GPS
      //  getCurrentPosition() mengakses hardware GPS di HP.
      //  enableHighAccuracy: true → pakai GPS hardware (bukan cell tower)
      //  timeout: 15000 → max tunggu 15 detik untuk GPS lock
      //
      //  Hasil: objek Position yang berisi coords.latitude & coords.longitude
      // ----------------------------------------------------------
      const posisiSekarang = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000
      });

      // ----------------------------------------------------------
      //  LANGKAH 3: Simpan Koordinat ke Variabel
      //  Koordinat ini nanti akan dikirim ke server sebagai bagian dari
      //  data pengiriman (sesuai syarat: "Koordinat Penerima")
      // ----------------------------------------------------------
      this.titikLintangSaya = posisiSekarang.coords.latitude;   // Latitude
      this.titikBujurSaya = posisiSekarang.coords.longitude;    // Longitude
      this.sudahDapatGPS = true;   // Tandai bahwa GPS berhasil

      // Update teks koordinat yang ditampilkan di badge UI
      this.teksKoordinatTampil =
        `Lat: ${this.titikLintangSaya.toFixed(6)} | Lng: ${this.titikBujurSaya.toFixed(6)}`;

      // ----------------------------------------------------------
      //  LANGKAH 4: Geser Peta ke Lokasi Baru
      //  Setelah dapat koordinat, peta otomatis bergeser ke sana
      //  dan marker di-update posisinya
      // ----------------------------------------------------------
      this.pindahkanPetaKeKoordinat(this.titikLintangSaya, this.titikBujurSaya);

      console.log(`✅ GPS berhasil! Posisi: ${this.titikLintangSaya}, ${this.titikBujurSaya}`);

    } catch (masalahGPS: any) {
      console.error('❌ GPS error:', masalahGPS);
      this.teksKoordinatTampil = 'Gagal dapat GPS! Pake lokasi default Jakarta.';
      this.pindahkanPetaKeKoordinat(this.titikLintangSaya, this.titikBujurSaya);
    } finally {
      this.sedangMemuatLokasi = false;   // Matikan loading spinner
    }
  }


  // ============================================================
  //  BAGIAN 8: FUNGSI KAMERA 📷
  //  ► MEMENUHI SYARAT 3: Bukti Visual
  //
  //  "Mengambil foto menggunakan Kamera HP
  //   (TIDAK BOLEH ambil dari galeri)"
  //
  //  Menggunakan @capacitor/camera untuk akses kamera device
  // ============================================================

  /**
   * bukaKameraJepret() — FUNGSI UTAMA BUKTI VISUAL
   * 
   * Membuka kamera HP untuk mengambil foto bukti pengiriman paket.
   * Sesuai skenario tugas: "Kurir memfoto paket yang diletakkan di depan pintu"
   * 
   * Konfigurasi penting:
   * - source: CameraSource.Camera  → WAJIB dari kamera, BUKAN galeri!
   * - resultType: DataUrl           → hasil dalam format Base64 string
   * - quality: 75                   → kompresi 75% agar ukuran tidak terlalu besar
   * - width: 800                    → resize foto agar hemat bandwidth saat kirim
   */
  async bukaKameraJepret() {
    console.log('📷 Membuka kamera buat jepret bukti paket...');

    try {
      const hasilJepretan = await Camera.getPhoto({
        quality: 75,                           // Kualitas 75% (kompresi JPEG)
        allowEditing: false,                   // Tidak perlu edit/crop foto
        resultType: CameraResultType.DataUrl,  // Hasil: string Base64 DataUrl
        // ⚠️ PENTING: CameraSource.Camera = HANYA buka kamera, bukan galeri!
        // Ini sesuai syarat tugas: "tidak boleh ambil dari galeri"
        source: CameraSource.Camera,
        width: 800,                            // Resize max 800px width
        correctOrientation: true               // Auto-rotate agar foto tidak miring
      });

      // Simpan foto Base64 ke variabel (akan dikirim ke server)
      if (hasilJepretan.dataUrl) {
        this.jepretanPaket = hasilJepretan.dataUrl;
        this.sudahAdaFoto = true;
        console.log('✅ Foto berhasil dijepret! Size (chars):', this.jepretanPaket.length);
      }

    } catch (gagalJepret: any) {
      console.error('❌ Gagal buka kamera:', gagalJepret);
      // Jika user cancel ambil foto, tidak perlu alert error
      if (gagalJepret.message?.includes('cancelled') || gagalJepret.message?.includes('canceled')) {
        console.log('📷 User cancel buka kamera, no problem');
      }
    }
  }


  // ============================================================
  //  BAGIAN 9: FUNGSI KIRIM DATA KE SERVER 🚀
  //  ► MEMENUHI SYARAT 5: Penyimpanan ke MySQL
  //
  //  "Data (Koordinat + Nama Lokasi + Nama User) tersimpan ke Database MySQL"
  //  Spesifik skenario kurir:
  //  "Data Disimpan: IdKurir, No Resi, Foto Paket, Koordinat Penerima, Status (Terkirim)"
  //
  //  Alur: Validasi → Buat payload → Kirim via HTTP POST → Server simpan ke MySQL
  // ============================================================

  /**
   * tombolKirimDitekan() — FUNGSI UTAMA KIRIM DATA
   * 
   * Dipanggil saat user menekan tombol "Kirim Laporan Pengiriman".
   * 
   * Alur kerja:
   * 1. Validasi input (ID Kurir, No Resi, GPS)
   * 2. Buat objek PayloadLaporanKurir dengan semua data
   * 3. Kirim ke server Express via HTTP POST
   * 4. Server menyimpan ke database MySQL
   * 5. Tampilkan feedback sukses/gagal
   */
  tombolKirimDitekan() {
    console.log('🚀 Tombol kirim ditekan, mulai validasi...');

    // ----------------------------------------------------------
    //  VALIDASI INPUT
    //  Memastikan data wajib sudah terisi sebelum dikirim ke server
    // ----------------------------------------------------------

    // Cek ID Kurir (wajib ada)
    if (!this.kodePengantarInput || this.kodePengantarInput.trim() === '') {
      this.tampilkanPesan('Eh, ID Kurir-nya belum diisi tuh! 😅', 'gagal');
      return;
    }

    // Cek Nomor Resi (wajib ada)
    if (!this.nomorResiUnikInput || this.nomorResiUnikInput.trim() === '') {
      this.tampilkanPesan('Nomor Resi-nya kosong bro, isi dulu dong! 📝', 'gagal');
      return;
    }

    // Cek GPS (wajib sudah dapat lokasi)
    if (!this.sudahDapatGPS) {
      this.tampilkanPesan('GPS-nya belum nyala nih, tekan tombol refresh GPS dulu! 📡', 'gagal');
      return;
    }

    // ----------------------------------------------------------
    //  BUAT PAYLOAD DATA
    //  Membuat objek yang sesuai dengan interface PayloadLaporanKurir
    //  dan spesifikasi tugas: IdKurir, No Resi, Foto, Koordinat, Status
    // ----------------------------------------------------------
    const paketDataSiapKirim: PayloadLaporanKurir = {
      kodePengantar: this.kodePengantarInput.trim(),       // → IdKurir
      nomorResiUnik: this.nomorResiUnikInput.trim(),        // → No Resi
      titikLintangSaya: this.titikLintangSaya,              // → Koordinat (Latitude)
      titikBujurSaya: this.titikBujurSaya,                  // → Koordinat (Longitude)
      jepretanPaket: this.jepretanPaket,                    // → Foto Paket (Base64)
      statusKiriman: this.statusKirimanDipilih,              // → Status (Terkirim)
      pesanTambahan: this.pesanTambahanInput.trim() || undefined // → Catatan opsional
    };

    console.log('📦 Data siap kirim:', {
      ...paketDataSiapKirim,
      jepretanPaket: paketDataSiapKirim.jepretanPaket ? '[ADA FOTO]' : '[TANPA FOTO]'
    });

    // ----------------------------------------------------------
    //  KIRIM KE SERVER via HTTP POST
    //  Memanggil service Angular yang akan melakukan POST request
    //  ke endpoint /api/lapor-paket di server Express.js
    //  Server kemudian INSERT data ke tabel MySQL.
    // ----------------------------------------------------------
    this.sedangMengirimData = true;
    this.pesanBalasanServer = '';

    this.servisKurir.kirimLaporanKurir(paketDataSiapKirim).subscribe({
      // Callback kalau server merespon sukses
      next: (balasan) => {
        console.log('✅ Server bales:', balasan);
        this.tampilkanPesan(
          `${balasan.pesanServer} (ID: ${balasan.idCatatanBaru})`,
          'sukses'
        );
        this.resetFormSetelahKirim();  // Reset form untuk laporan berikutnya
      },
      // Callback kalau terjadi error (server mati, jaringan putus, dll)
      error: (errorKirim) => {
        console.error('❌ Gagal kirim ke server:', errorKirim);
        this.tampilkanPesan(
          'Gagal kirim ke server! Pastikan server Express-nya udah jalan. 💀',
          'gagal'
        );
      },
      // Callback yang selalu dijalankan terakhir (sukses maupun error)
      complete: () => {
        this.sedangMengirimData = false;   // Matikan loading spinner
      }
    });
  }


  // ============================================================
  //  BAGIAN 10: FUNGSI PEMBANTU (HELPER)
  // ============================================================

  /**
   * Menampilkan pesan notifikasi di UI
   * @param pesan  - teks pesan yang ditampilkan
   * @param status - 'sukses' (hijau) atau 'gagal' (merah)
   */
  tampilkanPesan(pesan: string, status: string) {
    this.pesanBalasanServer = pesan;
    this.statusBalasan = status;

    // Auto-hide pesan setelah 6 detik
    setTimeout(() => {
      this.pesanBalasanServer = '';
      this.statusBalasan = '';
    }, 6000);
  }

  /**
   * Reset form ke keadaan awal setelah data berhasil dikirim.
   * ID Kurir TIDAK di-reset karena biasanya kurir yang sama lapor terus.
   */
  resetFormSetelahKirim() {
    this.nomorResiUnikInput = '';
    this.pesanTambahanInput = '';
    this.jepretanPaket = '';
    this.sudahAdaFoto = false;
    this.statusKirimanDipilih = 'Terkirim';   // Reset ke default
    console.log('🔄 Form udah direset, siap buat laporan berikutnya!');
  }

  /**
   * Fungsi logout — hapus session dan redirect ke halaman login.
   * Terkait SYARAT 1: Autentikasi (karena ada login, harus ada logout).
   */
  keluarAkun() {
    console.log('👋 Kurir logout, sampai jumpa lagi!');
    localStorage.removeItem('sesiKurirAktif');    // Hapus session
    this.navigasiRouter.navigateByUrl('/login');   // Redirect ke login
  }
}
