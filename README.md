# ZEROX AI (ANDROID) — gabungan ZEROX AI Study Ver dan Mark LVIII

Satu aplikasi Android (Capacitor) berisi seluruh fitur belajar ZEROX AI dan versi seluler dari fitur Mark LVIII. Nama sistem dan nama AI bisa diganti admin kapan saja.

## Jadikan APK (tanpa Android Studio)
1. Ekstrak zip. Folder `.github` tersembunyi, jangan dihapus.
2. Buat repo di github.com, upload seluruh isi folder (termasuk `.github`), commit.
3. Tab **Actions**: build jalan otomatis (5-8 menit). Unduh artifact `zerox-ai-apk`, kirim `app-debug.apk` ke HP, izinkan instal dari sumber tidak dikenal.

Build manual: Node 20, JDK 17, Android SDK. `npm install`, `npx cap add android`, tambahkan izin seperti di workflow, `npx cap sync android`, `cd android && ./gradlew assembleDebug`.
Ikon dan splash dari folder `assets/`. APK ini versi debug; Google Play butuh AAB bertanda tangan.

## Pertama kali dibuka
Layar **Siapkan aplikasi**: kamu membuat akun admin sendiri (tidak ada lagi akun bawaan admin/admin123), mengisi nama sistem dan nama AI. Lalu tambahkan API key AI (Gemini disarankan: suara, video, pencarian Google).

## Peta fitur: dari mana ke mana
| Asal | Fitur | Di Android |
|---|---|---|
| ZEROX | Unggah PDF/DOCX/PPTX/XLSX/gambar/audio/video/TXT, tempel, YouTube, rekam suara jadi pelajaran | Sama, tab Belajar dan Beranda |
| ZEROX | Bab, mode belajar, kuis, flashcard, mindmap, podcast, tanya AI, ujian, prediksi soal | Sama (tab Belajar, Ujian) |
| ZEROX | Profil belajar, persona per tingkat, XP, streak, lencana, misi, fokus timer, folder | Sama |
| ZEROX | OTP email/HP, multi-akun, kelola 10 provider AI | Sama + Ollama, LM Studio, Together; tangga cadangan otomatis |
| Mark | Asisten suara (Gemini Live) | Ketuk mikrofon: rekam, transkripsi Gemini, jawab, bacakan lewat TTS Android |
| Mark | Kata panggil "Hey Jarvis" | Mode siaga (ikon gelombang). Memakai satu panggilan Gemini per ucapan dan hanya aktif saat aplikasi terbuka |
| Mark | HUD, Arc Core, Reaktor, Wajah, panel Look | Inti animasi 3 pilihan, tema, latar, gerak, cahaya, kaca, garis pindai, panel beranda |
| Mark | Ingatan + panel ingatan | Alat > Ingatan; asisten menyimpan dan mencari sendiri |
| Mark | Pengingat OS-native | Notifikasi Android terjadwal, tetap bunyi saat aplikasi ditutup |
| Mark | Rutinitas, jam tenang, briefing pagi, cek-in, ingatan sesi | Alat > Rutinitas; briefing di Beranda; harian/mingguan dijadwalkan ke Android |
| Mark | Tugas latar, riset mendalam yang memeriksa kutipan, agen berupa file | Alat > Tugas latar; agen bisa diedit admin |
| Mark | Cari web (news/research/price/compare) | Alat > Cari web (Gemini bersumber Google, cadangan DuckDuckGo) |
| Mark | Cuaca nyata | MET Norway + OpenStreetMap, cadangan Open-Meteo |
| Mark | Pantau topik | Alat > Pantau topik |
| Mark | Monitor perangkat | Baterai, jaringan, penyimpanan + peringatan |
| Mark | Papan klip pintar | Alat > Papan klip |
| Mark | Layar/webcam ke AI | Alat > Lihat dan tombol kamera di chat |
| Mark | Pemutar video | YouTube tertanam dan berkas lokal |
| Mark | Kirim pesan, buka aplikasi | WhatsApp/Telegram/SMS/Email dan buka aplikasi lewat intent; kamu menekan Kirim sendiri |
| Mark | Pencari tiket, bantuan kode, pemroses berkas | Alat |
| Mark | Konfirmasi nyata, urungkan, batas konten luar | Tindakan berisiko menunggu tombolmu; Urungkan; konten web dibungkus sebagai data |
| Mark | Face Lock + PIN | Kunci PIN (PBKDF2 berbumbu), jeda kunci, penundaan salah PIN |
| Mark | Kustomisasi nama asisten, suara | Panel Admin |
| Mark | Dasbor ponsel via QR | Alat > PC jarak jauh |

## Yang tidak bisa dipindah ke ponsel (dan jalan keluarnya)
Kendali jendela/desktop/mouse/keyboard, tangkap layar PC, kontrol browser PC, agen pengembang file, pembaruan game, kunci wajah komputer, pelaporan CPU/GPU PC: ini perintah ke sistem operasi komputer dan tidak ada padanannya di Android. Semuanya tetap dijalankan Mark LVIII di PC; dari ponsel kamu mengendalikannya lewat **Alat > PC jarak jauh** (dasbor bawaan Mark, satu Wi-Fi atau VPN).

Batas Android lain: asisten tidak mendengarkan saat aplikasi ditutup; tugas latar berjalan saat aplikasi terbuka dan dilanjutkan dari titik terakhir; Android tidak mengizinkan kirim pesan atau telepon tanpa tombol pengguna; suhu dan beban CPU tidak tersedia untuk aplikasi biasa.

## Panel Admin (Profil > Pengaturan > Panel Admin)
Identitas (nama sistem, nama AI, tagline, kata panggil, logo, bahasa), persona dan prompt (templat sistem, batasan, prompt belajar), AI dan API key, suara (voice, kecepatan, nada), fitur (nyalakan/matikan 18 modul), pengguna (peran, nonaktif, reset password, pendaftaran, OTP), keamanan (wajib PIN, password admin), agen tugas, aplikasi kustom, alamat PC jarak jauh, data (ekspor/pulihkan/hapus/reset).

## Catatan keamanan
API key disimpan di penyimpanan aplikasi pada perangkat (IndexedDB). Ekspor cadangan tanpa key kecuali kamu menyalakannya. OTP tanpa server pengirim berjalan sebagai mode demo (kode tampil di layar); isi URL pengirim di Panel Admin untuk OTP sungguhan.
