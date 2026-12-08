# PWA Catatan Pengeluaran

## Isi paket
- `index.html`: aplikasi pencatatan, dashboard, dan ekspor CSV.
- `manifest.json`: identitas aplikasi untuk instalasi PWA.
- `sw.js`: service worker untuk cache/offline.
- `icons/`: ikon aplikasi.
- `supabase_schema.sql`: tabel dan aturan keamanan database.

## Penting tentang sinkronisasi
PWA dapat dipasang dan mencatat secara lokal langsung. Sinkronisasi antarperangkat membutuhkan project Supabase (backend cloud) dan konfigurasi URL + anon/publishable key pada `index.html`. Paket ini sengaja tidak menyertakan kredensial karena harus dibuat di akun pemilik aplikasi.

## Mengaktifkan cloud sync (satu pemilik)
1. Buat project di https://supabase.com/.
2. Buka SQL Editor dan jalankan seluruh isi `supabase_schema.sql`.
3. Buka Project Settings > API. Salin Project URL dan anon/publishable key.
4. Pada `index.html`, ganti:
   - `GANTI_DENGAN_SUPABASE_PROJECT_URL`
   - `GANTI_DENGAN_SUPABASE_ANON_KEY`
5. Di Supabase Authentication > URL Configuration, tambahkan alamat domain aplikasi sebagai Site URL dan Redirect URL.
6. Deploy folder ini ke hosting HTTPS (misalnya Netlify, Vercel, atau hosting web sendiri).
7. Buka alamat tersebut pada HP dan laptop. Tekan tombol Sinkronkan, masukkan email pemilik, lalu buka magic link dari email. Gunakan akun/email yang sama di semua perangkat.

## Catatan penggunaan
- Gunakan HTTPS atau localhost agar PWA/service worker dapat bekerja.
- Sinkronisasi pertama sebaiknya dilakukan setelah login pada perangkat utama, lalu login dengan akun yang sama pada perangkat kedua.
- Data lokal tetap tersimpan saat offline. Perubahan lokal dikirim saat perangkat kembali online.
- Penghapusan disimpan sebagai penanda hapus (soft delete) agar tidak muncul kembali saat sinkronisasi.
- Ini starter untuk satu pemilik akun, bukan sistem multi-user. Jangan bagikan URL/key konfigurasi secara publik bersama data akun.
- Untuk pemakaian penting, aktifkan backup berkala di Supabase.
