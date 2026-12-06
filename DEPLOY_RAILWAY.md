# Deploy ke Railway

Repo ini menggunakan frontend React/Vite dan API Laravel yang terpisah. Deploy keduanya bersama service MySQL Railway dalam satu project.

## 1. Buat project dan database

1. Push repo ke GitHub dan buat project baru di Railway dari repo tersebut.
2. Tambahkan service **MySQL** dari Railway Template.
3. Tambahkan dua service dari repo yang sama:
   - **Backend**: set Root Directory ke `/bookstore-backend`; gunakan Dockerfile yang sudah ada.
   - **Frontend**: set Root Directory ke `/bookstore-frontend`; Railway akan membangun Dockerfile di direktori itu.
4. Generate domain publik Railway untuk kedua service web. Catat URL frontend dan URL backend.

## 2. Atur service backend

Tambahkan variabel berikut pada service backend. Buat `APP_KEY` dengan `php artisan key:generate --show` menggunakan PHP 8.3 atau lebih baru, lalu simpan nilainya sebagai secret di Railway.

```text
APP_ENV=production
APP_DEBUG=false
APP_KEY=<secret yang dihasilkan Laravel>
APP_URL=https://<domain-backend>
FRONTEND_URL=https://<domain-frontend>
DB_CONNECTION=mysql
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_DATABASE=${{MySQL.MYSQLDATABASE}}
DB_USERNAME=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
FILESYSTEM_DISK=public
SESSION_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=sync
```

Ganti `MySQL` pada referensi variabel dengan nama service database di project. `FRONTEND_URL` boleh berisi beberapa origin dipisahkan koma jika diperlukan; jangan sertakan slash di akhir URL. Jangan mengunggah `.env` atau menaruh kredensial dalam repo.

Jalankan `php artisan migrate --force` sebagai Pre-deploy Command service backend setelah variabel database tersedia. Jangan jalankan `db:seed` di production tanpa meninjau seeder: seeder saat ini membuat akun contoh dengan password tetap.

### File upload yang persisten

Laravel menyimpan cover buku dan bukti pembayaran di disk `public`. Tambahkan volume pada service backend dengan mount path:

```text
/var/www/html/storage/app/public
```

Image backend membuat `public/storage` symbolic link ke direktori tersebut. Volume menjaga file upload tetap ada setelah service di-deploy ulang; storage volume memakai resource/batas Railway tersendiri.

Database MySQL juga memerlukan penyimpanan persisten. Paket Free Railway saat ini mencakup satu volume; jika volume MySQL memakai kuota itu, volume backend tambahan mungkin memerlukan paket/kuota lain. Alternatifnya adalah menyimpan upload di Railway Bucket, tetapi aplikasi perlu dikonfigurasi untuk memakai disk S3-compatible terlebih dahulu. Jangan mengandalkan filesystem container untuk data yang harus bertahan setelah redeploy.

## 3. Atur service frontend

Set variabel berikut pada service frontend sebelum build:

```text
VITE_API_BASE_URL=https://<domain-backend>/api
```

Dockerfile frontend memakai variabel itu saat `npm run build`; jika URL API berubah, update variabel lalu redeploy frontend. Nginx menyajikan SPA dan mengarahkan path React Router ke `index.html`.

## 4. Deploy dan cek

1. Deploy service MySQL, backend, lalu frontend.
2. Periksa build/deploy logs di Railway. Pastikan migrasi berjalan tanpa error dan domain backend melayani `https://<domain-backend>/up`.
3. Buka URL frontend, cek katalog dan login, lalu pastikan request API berhasil. Uji upload cover/bukti pembayaran dan pastikan gambar masih dapat dibuka setelah backend di-redeploy.
4. Jika browser melaporkan CORS, pastikan `FRONTEND_URL` tepat sama dengan origin frontend (termasuk `https://`) dan redeploy backend.

## Biaya Railway

Railway tidak mengenakan tarif tetap hanya karena membuat service tambahan; biaya mengikuti resource yang digunakan tiap service serta storage dan bandwidth. Pricing saat ini mencantumkan paket Free seharga $0 dengan kredit pemakaian $5/bulan, batas 3 service, dan satu volume; service dapat tidur saat idle dan berhenti ketika kredit bulanan habis. Frontend, backend, dan MySQL masing-masing memakai bagian dari kredit/resource tersebut, jadi tiga service tidak berarti penggunaan tanpa batas. Paket Hobby saat ini berharga $5/bulan termasuk $5 kredit pemakaian; penggunaan di atas kredit dikenakan tambahan. Periksa dashboard Usage dan batas pengeluaran Railway sebelum membiarkan aplikasi aktif. Harga dan batas paket dapat berubah; cek [pricing Railway](https://railway.com/pricing) terbaru.
