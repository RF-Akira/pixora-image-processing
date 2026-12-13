# PIXORA — Image Enhancement Studio

PIXORA adalah aplikasi pengolahan citra berbasis HTML, CSS, JavaScript, dan HTML5 Canvas. Pemrosesan dilakukan di browser; aplikasi tidak mengunggah gambar lokal ke server.

## Menjalankan aplikasi

Buka `index.html` di browser modern. Pilih gambar dari komputer, jatuhkan file ke area unggah, masukkan URL gambar, atau gunakan gambar contoh.

URL gambar memerlukan server yang mengizinkan akses lintas origin (CORS) agar browser dapat membaca pikselnya. File lokal mendukung JPG, PNG, WEBP, dan BMP. Gambar yang sangat besar diperkecil hingga sisi terpanjang 2.200 piksel untuk membatasi pemakaian memori.

## Fitur

- Penyesuaian brightness dan contrast.
- Konversi grayscale, contrast stretching, histogram equalization, convolution (blur, sharpen, Sobel, Prewitt, emboss), dan thresholding.
- Preset low-light, document clarity, dan detail enhancement.
- Perbandingan berdampingan dan slider Before/After.
- Histogram RGB, kanal Red/Green/Blue, dan luminansi Grayscale. Histogram mengikuti hasil proses terbaru; mode grayscale dipilih otomatis saat output menjadi grayscale dan pengguna tetap dapat memilih kanal secara manual.
- Informasi file, resolusi, ukuran piksel, format, proses aktif, durasi pemrosesan, reset, dan ekspor PNG.
- Antarmuka Bahasa Indonesia dan English dengan pilihan bahasa yang tersimpan di browser.

## Cara kerja pemrosesan

Setiap perubahan dihitung ulang dari citra sumber, sehingga efek kontrol tidak menumpuk. Urutan proses adalah brightness, contrast, contrast stretching, histogram equalization, grayscale, convolution, lalu thresholding.

Equalization warna diterapkan pada luminansi agar hue lebih terjaga; mode grayscale memetakan intensitas keabuan. URL eksternal yang tidak mengirim header CORS yang sesuai tidak dapat diproses oleh browser.
