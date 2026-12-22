# Camel Motion Pack 1.0.0

Panel CEP untuk After Effects 2024 di Windows. Ada 14 alat, 18 gaya animasi teks dan empat bentuk kursor. Tema utama memakai gradasi merah maroon dengan siluet unta di bukit pasir.

![Camel Motion Pack dalam tema maroon](preview/dock.png)

## Mulai

1. Buka **Window > Extensions > Camel Motion Pack**. Seret tab ke sisi jendela AE untuk memasangnya di workspace.
2. Buka comp dan pilih layer di timeline. Posisikan playhead di awal gerak. Pastikan sisa durasi layer mencukupi.
3. Klik alat. Untuk Text Animation dan Cursor, pilih gaya. Atur slider atau klik angka untuk mengetik nilai. Klik ikon putar di area contoh untuk mengulang gerakan.
4. Tekan **Apply**. Contoh di panel memakai grafis contoh. Periksa gerak pada layer asli di Composition Viewer. Tekan **U** di timeline untuk melihat keyframe atau **EE** untuk expression. Gunakan **Ctrl + Z** segera sesudah Apply jika ingin membatalkan.

Ikon matahari atau bulan mengganti tema. Ikon panah melingkar di kanan judul mengembalikan pengaturan alat. Tombol Back dan tombol Escape kembali ke halaman sebelumnya. Panel mengingat pengaturan lokal per alat dan gaya.

## Cari dan simpan favorit

- Tekan **/** untuk mencari alat atau nama preset. Tekan **Enter** untuk membuka hasil pertama.
- Arahkan mouse ke alat atau preset dan klik bintang. Klik **Favorites** untuk menampilkan pilihan tersimpan.
- Tekan **Replay** untuk memutar ulang contoh. Panah kiri dan kanan di bawah preview berpindah antarpreset.
- Lebarkan panel untuk meletakkan preview di sebelah pengaturan. Di panel sempit, gulir area utama untuk menjangkau kontrol lainnya.

## Panduan alat

| Alat | Cara pakai |
| --- | --- |
| Text Animation | Pilih teks. Gunakan salah satu dari 18 gaya, atur urutan, jarak dan stagger. Slider progress dan Text Animator tetap editable. |
| Typing | Pilih teks statis. Tentukan huruf atau kata, simbol kursor, kedipan dan durasi. Warna mengikuti teks. |
| Exploder | Pisahkan sampai 150 bagian berdasarkan huruf, kata, atau baris. Tiap salinan memakai teks lengkap dengan selector isolasi agar kerning tetap utuh. Layer sumber disembunyikan. Amount 0 memisahkan tanpa sebaran. |
| Counter | Pilih layer teks statis. Untuk angka Indonesia, pilih pemisah 1.000 dan atur desimal. Prefix dan suffix bebas diisi. |
| UI Sequence | Pilih beberapa layer. Atur urutan, jeda dalam detik, posisi, opacity, skala dan opsi 3D. |
| Bounce | Pilih Scale, X, Y atau Rotation. Sesuaikan frekuensi dan redaman. |
| Carousel | Pilih minimal dua layer tanpa parent dengan Position tergabung. AE membuat null CMP Carousel. Edit Slide pada null atau pilih null lalu Apply lagi untuk berganti layout. |
| Wipe Reveal | Atur arah, durasi, dan feather. |
| Gradient Reveal | Warna transisi berangsur kembali ke gambar sumber saat masuk. Peta luminans ada di precomp terpisah. |
| Pixel Wipe | Pilih In, Out atau In & Out. Gerakkan marker di layer untuk mengganti waktu dan tarik ujungnya untuk durasi. In & Out menyelesaikan gerak keluar di ujung layer. Aktifkan Color pixels bila perlu. |
| Cursor | Pilih target sesuai urutan tujuan. Jika kosong, kursor diarahkan ke tengah. Titik tujuan direkam ketika Apply. Untuk mengubah jalur, edit Position pada shape layer kursor. |
| Hover | Buat Cursor dulu, lalu pilih layer yang bereaksi, misalnya tiga tombol. Pilih driver di Hovering layer. Geser driver mendekati titik anchor target. Radius, rotasi, skala dan jarak bisa diedit di Effect Controls. |
| Glass | Pilih satu shape 2D di atas gambar latar. Hindari matte dan adjustment layer. Bentuk asli dipakai sebagai matte untuk efek buram di bawahnya. |
| Gradient | Pilih Linear, Radial atau Center. Pilih preset atau dua warna. |

Remove tersedia pada UI Sequence, Bounce, Carousel dan Pixel Wipe. Pilih layer yang semula menerima efek atau null Carousel. Setelah menghapus wipe, precomp peta yang tidak digunakan dapat tertinggal di Project. Panel menjaga sumber media dan tidak menjalankan ekspor.

## Paket dan pemindahan

Folder `extension` berisi kode CEP dan ExtendScript. Setelah mengedit sumber JavaScript atau CSS, jalankan `node build.cjs` dari folder ini untuk memperbarui index.html sebelum instalasi ulang. Tidak ada permintaan jaringan, aktivasi, pengunduhan tambahan atau instalasi layanan. ZIP ini berisi panel lokal tanpa tanda tangan ZXP. Untuk instalasi di lingkungan CEP yang mengizinkan extension lokal, ekstrak seluruh ZIP dan jalankan `Install.ps1` dari PowerShell. Installer memeriksa salinan file dan mencadangkan instalasi Camel Motion Pack yang sudah ada ke `%LOCALAPPDATA%\Camel Motion Pack\Backups`. Pengaturan registry tidak diubah.

Jika panel belum terdaftar setelah pemasangan, simpan pekerjaan dan buka ulang AE. Untuk melepas panel, tutup AE dan pindahkan folder `%APPDATA%\Adobe\CEP\extensions\id.urbancognition.camelmotionpack` ke luar direktori extensions. Animasi yang sudah terpasang memakai fitur bawaan AE.
