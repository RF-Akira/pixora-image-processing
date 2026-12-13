
const $ = (selector) => document.querySelector(selector);

const elements = {
  fileInput: $("#file-input"),
  dropzone: $("#dropzone"),
  error: $("#error-message"),
  fileInformation: $("#file-information"),
  fileName: $("#file-name"),
  fileSize: $("#file-size"),
  fileResolution: $("#file-resolution"),
  fileFormat: $("#file-format"),
  languageToggle: $("#language-toggle"),
  languageLabel: $("#language-label"),
  imageUrl: $("#image-url"),
  urlImportForm: $("#url-import-form"),
  removeImage: $("#remove-image"),

  brightness: $("#brightness"),
  brightnessValue: $("#brightness-value"),
  contrast: $("#contrast"),
  contrastValue: $("#contrast-value"),
  grayscale: $("#grayscale"),
  equalize: $("#equalize"),
  equalizeMode: $("#equalize-mode"),
  stretch: $("#stretch"),
  convolution: $("#convolution"),
  thresholdEnabled: $("#threshold-enabled"),
  threshold: $("#threshold"),
  thresholdValue: $("#threshold-value"),

  originalCanvas: $("#original-canvas"),
  enhancedCanvas: $("#enhanced-canvas"),
  sliderBefore: $("#slider-before"),
  sliderAfter: $("#slider-after"),
  sliderBeforeClip: $("#slider-before-clip"),
  sliderDivider: $("#slider-divider"),
  compareRange: $("#compare-range"),
  sliderStage: $("#slider-stage"),

  emptyWorkspace: $("#empty-workspace"),
  splitView: $("#split-view"),
  sliderView: $("#slider-view"),
  previewFooter: $("#preview-footer"),
  histogram: $("#histogram-canvas"),
  histogramChannel: $("#histogram-channel"),

  reset: $("#reset-button"),
  download: $("#download-button"),
  workspaceStatus: $("#workspace-status"),
  processingTime: $("#processing-time"),

  kernelName: $("#kernel-name"),
  kernelMatrix: $("#kernel-matrix"),
  kernelDescription: $("#kernel-description"),

  infoResolution: $("#info-resolution"),
  infoPixels: $("#info-pixels"),
  infoColor: $("#info-color"),
  infoFormat: $("#info-format"),
  infoProcessing: $("#info-processing"),

  originalDimensions: $("#original-dimensions"),
  enhancedDimensions: $("#enhanced-dimensions"),

  methodTitle: $("#method-title"),
  methodDescription: $("#method-description")
};

const state = {
  image: null,
  originalImageData: null,
  originalFileName: "pixora-image",
  originalFileType: "image/png",
  originalWidth: 0,
  originalHeight: 0,
  currentView: "split",
  processing: false,
  processFrame: 0,
  histogramManualSelection: false,
  loadSequence: 0,
  language: "id",
  currentMethod: "default"
};

const KERNELS = {
  none: {
    name: "IDENTITY",
    matrix: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0]
    ],
    description: "Tidak ada operasi konvolusi yang diterapkan."
  },
  box: {
    name: "BOX BLUR",
    matrix: [
      [1 / 9, 1 / 9, 1 / 9],
      [1 / 9, 1 / 9, 1 / 9],
      [1 / 9, 1 / 9, 1 / 9]
    ],
    description: "Meratakan nilai piksel di sekitar titik untuk mengurangi detail kecil dan noise."
  },
  gaussian: {
    name: "GAUSSIAN BLUR",
    matrix: [
      [1 / 16, 2 / 16, 1 / 16],
      [2 / 16, 4 / 16, 2 / 16],
      [1 / 16, 2 / 16, 1 / 16]
    ],
    description: "Memberi bobot lebih besar pada piksel tengah untuk menghasilkan efek penghalusan."
  },
  sharpen: {
    name: "SHARPEN",
    matrix: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0]
    ],
    description: "Memperkuat perbedaan intensitas antarpiksel untuk menonjolkan detail dan tepi."
  },
  strong: {
    name: "STRONG SHARPEN",
    matrix: [
      [-1, -1, -1],
      [-1, 9, -1],
      [-1, -1, -1]
    ],
    description: "Penajaman lebih kuat dengan meningkatkan respons terhadap perbedaan piksel tetangga."
  },
  sobel: {
    name: "SOBEL EDGE",
    matrix: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1]
    ],
    description: "Mendeteksi perubahan intensitas pada arah horizontal menggunakan operator Sobel."
  },
  prewitt: {
    name: "PREWITT EDGE",
    matrix: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1]
    ],
    description: "Mendeteksi perubahan intensitas menggunakan kernel Prewitt pada arah horizontal."
  },
  emboss: {
    name: "EMBOSS",
    matrix: [
      [-2, -1, 0],
      [-1, 1, 1],
      [0, 1, 2]
    ],
    description: "Menghasilkan efek relief dengan menonjolkan perbedaan intensitas dan arah tepi."
  }
};

const METHOD_INFO = {
  default: {
    title: "Understanding image enhancement",
    description: "Image enhancement merupakan proses untuk meningkatkan kualitas visual citra. Pilih salah satu teknik pada panel untuk melihat perubahan pada gambar."
  },
  brightness: {
    title: "Brightness adjustment",
    description: "Brightness mengubah intensitas piksel dengan menambahkan atau mengurangi nilai konstan. Rumus: g(x,y) = f(x,y) + c."
  },
  contrast: {
    title: "Contrast adjustment",
    description: "Contrast mengatur perbedaan intensitas antara area gelap dan terang sehingga detail citra lebih mudah dibedakan."
  },
  grayscale: {
    title: "Grayscale conversion",
    description: "Konversi grayscale mengubah citra RGB menjadi satu intensitas keabuan. Rumus luminansi: Y = 0.299R + 0.587G + 0.114B."
  },
  stretch: {
    title: "Contrast stretching",
    description: "Contrast stretching memperluas rentang intensitas piksel dari nilai minimum dan maksimum ke rentang 0–255."
  },
  equalize: {
    title: "Histogram equalization",
    description: "Histogram equalization menggunakan distribusi kumulatif (CDF) untuk memetakan ulang intensitas sehingga kontras citra meningkat."
  },
  convolution: {
    title: "2D convolution",
    description: "Konvolusi menerapkan kernel 3×3 pada lingkungan piksel. Setiap nilai kernel dikalikan dengan piksel yang berimpit, kemudian seluruh hasilnya dijumlahkan."
  },
  threshold: {
    title: "Binary thresholding",
    description: "Thresholding mengubah citra menjadi dua nilai intensitas. Piksel dengan luminansi di atas ambang menjadi putih, sedangkan sisanya menjadi hitam."
  },
  preset: {
    title: "Guided enhancement workflow",
    description: "Preset menggabungkan beberapa teknik image enhancement untuk kebutuhan visual tertentu. Setiap proses tetap dapat diubah secara manual."
  }
};

const LANGUAGE_TEXT = {
  id: {
    "header.subtitle": "PENGOLAHAN CITRA DIGITAL",
    "header.title": "STUDIO PENINGKATAN CITRA",
    "header.workspace.title": "Ke ruang kerja gambar",
    "hero.eyebrow": "RUANG KERJA PENGOLAHAN CITRA",
    "hero.title.first": "Lihat lebih",
    "hero.title.second": "jauh dari",
    "hero.title.third": "piksel.",
    "hero.description": "Tingkatkan kualitas citra, temukan detail yang tersembunyi, dan pahami bagaimana setiap proses mengubah gambar.",
    "hero.upload": "Mulai mengolah",
    "hero.sample": "Lihat contoh",
    "hero.art.aria": "Ilustrasi visual pengolahan citra",
    "art.analysis": "ANALISIS PIKSEL",
    "art.original": "GAMBAR ASLI",
    "art.enhancement": "Peningkatan",
    "art.clarity": "Kejernihan gambar",
    "art.histogram": "Histogram",
    "art.distribution": "Distribusi piksel",
    "art.index": "FIG. 001 — LAB PIXORA",
    "workspace.eyebrow": "RUANG KERJA PIXORA",
    "workspace.title": "Ruang kerja gambar",
    "workspace.description": "Ruang kerja untuk menyempurnakan citra dan membandingkan hasil.",
    "status.waiting": "MENUNGGU GAMBAR",
    "status.loaded": "GAMBAR DIMUAT",
    "status.processed": "GAMBAR DIPROSES",
    "status.processing": "SEDANG MEMPROSES",
    "source.kicker": "SUMBER GAMBAR",
    "source.title": "Gambar sumber",
    "source.description": "Unggah file atau tempel URL gambar.",
    "source.dropzone.aria": "Pilih atau jatuhkan gambar",
    "source.dropzone.title": "Jatuhkan gambar di sini",
    "source.dropzone.description": "atau klik untuk memilih file",
    "source.formats": "JPG, PNG, WEBP, BMP",
    "source.url.label": "Atau masukkan URL gambar",
    "source.url.placeholder": "https://contoh.com/gambar.jpg",
    "source.url.load": "Muat",
    "source.url.hint": "Gambar dari URL harus mengizinkan akses lintas origin (CORS).",
    "source.remove": "Hapus gambar",
    "source.sample": "Gunakan gambar contoh",
    "source.sample.generated": "Gambar contoh dibuat",
    "source.file.size.unknown": "Ukuran tidak tersedia",
    "source.format.unknown": "GAMBAR",
    "preset.kicker": "AKSI CEPAT",
    "preset.title": "Preset",
    "preset.description": "Mulai dengan kombinasi metode yang sudah disiapkan.",
    "preset.lowlight.title": "Pemulihan cahaya rendah",
    "preset.lowlight.description": "Meningkatkan detail pada gambar gelap",
    "preset.document.title": "Kejelasan dokumen",
    "preset.document.description": "Memperjelas teks dan kontras",
    "preset.detail.title": "Peningkatan detail",
    "preset.detail.description": "Menonjolkan detail dan tepi",
    "adjust.kicker": "KONTROL MANUAL",
    "adjust.title": "Penyesuaian",
    "adjust.description": "Atur hasil menggunakan setiap metode secara terpisah.",
    "group.tone": "PENYESUAIAN NADA",
    "group.histogram": "HISTOGRAM & RENTANG",
    "group.convolution": "FILTER KONVOLUSI",
    "group.threshold": "AMBANG BATAS",
    "control.brightness": "Kecerahan",
    "control.contrast": "Kontras",
    "control.grayscale": "Konversi ke grayscale",
    "control.grayscale.hint": "Ubah gambar menjadi gradasi abu-abu.",
    "control.equalize": "Ekualisasi histogram",
    "control.equalize.hint": "Atur ulang luminansi untuk meningkatkan kontras.",
    "control.stretch": "Peregangan kontras",
    "control.stretch.hint": "Perluas rentang intensitas gambar.",
    "control.equalize.mode": "Mode ekualisasi",
    "option.luminance": "Warna / Luminansi",
    "option.grayscale": "Grayscale",
    "control.kernel": "Operasi kernel",
    "kernel.none": "Tanpa filter",
    "kernel.box": "Box blur (3×3)",
    "kernel.gaussian": "Gaussian blur (3×3)",
    "kernel.sharpen": "Penajaman (3×3)",
    "kernel.strong": "Penajaman kuat (3×3)",
    "kernel.sobel": "Deteksi tepi Sobel",
    "kernel.prewitt": "Deteksi tepi Prewitt",
    "kernel.emboss": "Emboss (3×3)",
    "kernel.active": "KERNEL AKTIF",
    "kernel.desc.none": "Tidak ada operasi konvolusi yang diterapkan.",
    "kernel.desc.box": "Meratakan nilai piksel sekitar untuk mengurangi detail kecil dan noise.",
    "kernel.desc.gaussian": "Memberi bobot lebih besar pada piksel tengah untuk menghaluskan gambar.",
    "kernel.desc.sharpen": "Memperkuat perbedaan intensitas untuk menonjolkan detail dan tepi.",
    "kernel.desc.strong": "Penajaman kuat yang meningkatkan respons terhadap perbedaan piksel tetangga.",
    "kernel.desc.sobel": "Mendeteksi perubahan intensitas pada arah horizontal menggunakan operator Sobel.",
    "kernel.desc.prewitt": "Mendeteksi perubahan intensitas pada arah horizontal menggunakan kernel Prewitt.",
    "kernel.desc.emboss": "Menghasilkan efek relief dengan menonjolkan perbedaan intensitas dan arah tepi.",
    "control.threshold": "Ambang biner",
    "control.threshold.hint": "Ubah gambar menjadi hitam dan putih.",
    "control.threshold.value": "Nilai ambang",
    "action.reset": "Atur ulang",
    "action.export": "Ekspor PNG",
    "preview.kicker": "HASIL VISUAL",
    "preview.title": "Perbandingan gambar",
    "preview.split": "Berdampingan",
    "preview.slider": "Slider perbandingan",
    "preview.empty.title": "Area kerja siap digunakan.",
    "preview.empty.description": "Unggah gambar untuk melihat hasil pemrosesan di sini.",
    "preview.empty.upload": "Pilih gambar",
    "compare.original": "ASLI",
    "compare.enhanced": "DITINGKATKAN",
    "compare.slider.aria": "Posisi pembanding gambar asli dan hasil",
    "compare.slider.hint": "Geser pemisah pada gambar atau gunakan kontrol di bawah untuk membandingkan hasil.",
    "compare.original.image": "Gambar asli",
    "compare.processed.image": "Gambar hasil proses",
    "histogram.kicker": "ANALISIS GAMBAR",
    "histogram.title": "Distribusi histogram",
    "histogram.rgb": "Kanal RGB",
    "histogram.red": "Kanal merah",
    "histogram.green": "Kanal hijau",
    "histogram.blue": "Kanal biru",
    "histogram.gray": "Grayscale",
    "color.red": "Merah",
    "color.green": "Hijau",
    "color.blue": "Biru",
    "color.gray": "Grayscale",
    "histogram.caption": "Distribusi intensitas piksel dari gambar yang dipilih.",
    "info.kicker": "PROPERTI GAMBAR",
    "info.title": "Informasi gambar",
    "info.resolution": "Resolusi",
    "info.pixels": "Total piksel",
    "info.color": "Mode warna",
    "info.color.rgb": "RGB / 24-bit",
    "info.color.grayscale": "Grayscale / 8-bit",
    "info.format": "Format file",
    "info.processing": "Pemrosesan",
    "processing.original": "Asli",
    "processing.brightness": "Kecerahan",
    "processing.contrast": "Kontras",
    "processing.stretch": "Peregangan",
    "processing.equalize": "Ekualisasi histogram",
    "processing.grayscale": "Grayscale",
    "processing.convolution": "Konvolusi",
    "processing.threshold": "Ambang batas",
    "method.kicker": "PRINSIP PEMROSESAN",
    "method.default.title": "Memahami peningkatan citra",
    "method.default.description": "Peningkatan citra memperbaiki tampilan visual. Pilih metode untuk melihat bagaimana proses tersebut mengubah gambar.",
    "method.brightness.title": "Penyesuaian kecerahan",
    "method.brightness.description": "Kecerahan mengubah intensitas piksel dengan menambahkan atau mengurangi nilai konstan: g(x,y) = f(x,y) + c.",
    "method.contrast.title": "Penyesuaian kontras",
    "method.contrast.description": "Kontras mengatur perbedaan antara area gelap dan terang agar detail lebih mudah dibedakan.",
    "method.grayscale.title": "Konversi grayscale",
    "method.grayscale.description": "Konversi grayscale mengubah RGB menjadi intensitas abu-abu. Luminansi: Y = 0.299R + 0.587G + 0.114B.",
    "method.stretch.title": "Peregangan kontras",
    "method.stretch.description": "Peregangan kontras memperluas rentang intensitas piksel ke rentang 0–255.",
    "method.equalize.title": "Ekualisasi histogram",
    "method.equalize.description": "Ekualisasi histogram memetakan ulang luminansi berdasarkan distribusi kumulatif untuk meningkatkan kontras.",
    "method.convolution.title": "Konvolusi 2D",
    "method.convolution.description": "Konvolusi menerapkan kernel 3×3 pada piksel sekitar untuk menghaluskan, menajamkan, atau mendeteksi tepi.",
    "method.threshold.title": "Ambang biner",
    "method.threshold.description": "Thresholding memetakan piksel di atas ambang menjadi putih dan sisanya menjadi hitam.",
    "method.preset.title": "Alur peningkatan terpandu",
    "method.preset.description": "Preset menggabungkan beberapa metode untuk kebutuhan visual tertentu. Setiap kontrol tetap dapat disesuaikan.",
    "features.eyebrow": "DIRANCANG UNTUK PENGOLAHAN CITRA",
    "features.title": "Satu gambar. Banyak kemungkinan.",
    "features.description": "Setiap metode membantu menampilkan informasi visual dengan cara yang berbeda.",
    "feature.adjust.title": "Peningkatan citra",
    "feature.adjust.description": "Atur kecerahan, kontras, dan rentang intensitas gambar.",
    "feature.adjust.category": "PENYESUAIAN",
    "feature.histogram.title": "Analisis histogram",
    "feature.histogram.description": "Amati distribusi intensitas RGB dan perubahan setelah ekualisasi.",
    "feature.histogram.category": "HISTOGRAM",
    "feature.convolution.title": "Lab konvolusi",
    "feature.convolution.description": "Uji blur, penajaman, dan deteksi tepi untuk melihat perubahan detail.",
    "feature.convolution.category": "KONVOLUSI",
    "feature.comparison.title": "Perbandingan visual",
    "feature.comparison.description": "Bandingkan gambar asli dan hasil melalui tampilan berdampingan atau slider.",
    "feature.comparison.category": "PERBANDINGAN",
    "footer.description": "STUDIO PENINGKATAN CITRA · PENGOLAHAN CITRA DIGITAL",
    "language.title": "Bahasa tampilan: Indonesia",
    "error.image.read": "Gambar terbuka, tetapi browser tidak mengizinkan pembacaan piksel. Untuk URL, pastikan server mengaktifkan CORS.",
    "error.url.load": "Gambar dari URL gagal dimuat. Periksa alamat dan pastikan server mengizinkan CORS.",
    "error.file.type": "File yang dipilih bukan gambar.",
    "error.file.format": "Format belum didukung. Gunakan JPG, PNG, WEBP, atau BMP.",
    "error.url.invalid": "Masukkan URL gambar valid yang diawali http:// atau https://.",
    "error.url.protocol": "URL gambar harus menggunakan http:// atau https://.",
    "error.url.fetch": "Gambar dari URL gagal diambil. Pastikan alamat dapat diakses dan server mengizinkan CORS.",
    "error.process": "Terjadi kesalahan saat memproses gambar.",
    "error.export": "Gagal mengekspor gambar.",
    "error.url.empty": "Masukkan URL gambar terlebih dahulu."
  },
  en: {
    "header.subtitle": "DIGITAL IMAGE PROCESSING",
    "header.title": "IMAGE ENHANCEMENT STUDIO",
    "header.workspace.title": "Go to image workspace",
    "hero.eyebrow": "IMAGE PROCESSING WORKSPACE",
    "hero.title.first": "See beyond",
    "hero.title.second": "the",
    "hero.title.third": "pixels.",
    "hero.description": "Enhance image quality, reveal hidden details, and see how each process transforms your image.",
    "hero.upload": "Start editing",
    "hero.sample": "View sample",
    "hero.art.aria": "Image processing illustration",
    "art.analysis": "PIXEL ANALYSIS",
    "art.original": "ORIGINAL IMAGE",
    "art.enhancement": "Enhancement",
    "art.clarity": "Image clarity",
    "art.histogram": "Histogram",
    "art.distribution": "Pixel distribution",
    "art.index": "FIG. 001 — PIXORA LAB",
    "workspace.eyebrow": "PIXORA WORKSPACE",
    "workspace.title": "Image workspace",
    "workspace.description": "A focused space to refine your image and compare the results.",
    "status.waiting": "WAITING FOR IMAGE",
    "status.loaded": "IMAGE LOADED",
    "status.processed": "IMAGE PROCESSED",
    "status.processing": "PROCESSING",
    "source.kicker": "SOURCE",
    "source.title": "Image source",
    "source.description": "Upload a file or paste an image URL.",
    "source.dropzone.aria": "Choose or drop an image",
    "source.dropzone.title": "Drop your image here",
    "source.dropzone.description": "or click to choose a file",
    "source.formats": "JPG, PNG, WEBP, BMP",
    "source.url.label": "Or enter an image URL",
    "source.url.placeholder": "https://example.com/image.jpg",
    "source.url.load": "Load",
    "source.url.hint": "Remote images must allow cross-origin access (CORS).",
    "source.remove": "Remove image",
    "source.sample": "Use sample image",
    "source.sample.generated": "Generated sample image",
    "source.file.size.unknown": "Size unavailable",
    "source.format.unknown": "IMAGE",
    "preset.kicker": "QUICK ACTIONS",
    "preset.title": "Presets",
    "preset.description": "Start with a tuned combination of tools.",
    "preset.lowlight.title": "Low-light recovery",
    "preset.lowlight.description": "Reveal detail in dark images",
    "preset.document.title": "Document clarity",
    "preset.document.description": "Improve text clarity and contrast",
    "preset.detail.title": "Detail enhancement",
    "preset.detail.description": "Emphasize fine detail and edges",
    "adjust.kicker": "MANUAL CONTROLS",
    "adjust.title": "Adjustments",
    "adjust.description": "Fine-tune the image with individual methods.",
    "group.tone": "TONE ADJUSTMENT",
    "group.histogram": "HISTOGRAM & RANGE",
    "group.convolution": "CONVOLUTION FILTERS",
    "group.threshold": "THRESHOLD",
    "control.brightness": "Brightness",
    "control.contrast": "Contrast",
    "control.grayscale": "Grayscale conversion",
    "control.grayscale.hint": "Convert the image to shades of gray.",
    "control.equalize": "Histogram equalization",
    "control.equalize.hint": "Redistribute luminance for improved contrast.",
    "control.stretch": "Contrast stretching",
    "control.stretch.hint": "Expand the image intensity range.",
    "control.equalize.mode": "Equalization mode",
    "option.luminance": "Color / Luminance",
    "option.grayscale": "Grayscale",
    "control.kernel": "Kernel operation",
    "kernel.none": "No filter",
    "kernel.box": "Box blur (3×3)",
    "kernel.gaussian": "Gaussian blur (3×3)",
    "kernel.sharpen": "Sharpen (3×3)",
    "kernel.strong": "Strong sharpen (3×3)",
    "kernel.sobel": "Sobel edge detection",
    "kernel.prewitt": "Prewitt edge detection",
    "kernel.emboss": "Emboss (3×3)",
    "kernel.active": "ACTIVE KERNEL",
    "kernel.desc.none": "No convolution operation is applied.",
    "kernel.desc.box": "Averages nearby pixels to reduce small details and noise.",
    "kernel.desc.gaussian": "Weights the center pixel more heavily for a smoother result.",
    "kernel.desc.sharpen": "Strengthens intensity differences to emphasize detail and edges.",
    "kernel.desc.strong": "A stronger sharpening response to differences between neighboring pixels.",
    "kernel.desc.sobel": "Detects horizontal intensity changes using the Sobel operator.",
    "kernel.desc.prewitt": "Detects horizontal intensity changes using the Prewitt kernel.",
    "kernel.desc.emboss": "Creates a relief effect by emphasizing intensity and edge direction.",
    "control.threshold": "Binary threshold",
    "control.threshold.hint": "Turn the image into black and white.",
    "control.threshold.value": "Threshold value",
    "action.reset": "Reset",
    "action.export": "Export PNG",
    "preview.kicker": "VISUAL OUTPUT",
    "preview.title": "Image comparison",
    "preview.split": "Split view",
    "preview.slider": "Compare slider",
    "preview.empty.title": "Your canvas is ready.",
    "preview.empty.description": "Upload an image to see the processed result here.",
    "preview.empty.upload": "Choose image",
    "compare.original": "ORIGINAL",
    "compare.enhanced": "ENHANCED",
    "compare.slider.aria": "Before and after comparison position",
    "compare.slider.hint": "Drag the divider on the image or use the control below to compare results.",
    "compare.original.image": "Original image",
    "compare.processed.image": "Processed image",
    "histogram.kicker": "IMAGE ANALYSIS",
    "histogram.title": "Histogram distribution",
    "histogram.rgb": "RGB channels",
    "histogram.red": "Red channel",
    "histogram.green": "Green channel",
    "histogram.blue": "Blue channel",
    "histogram.gray": "Grayscale",
    "color.red": "Red",
    "color.green": "Green",
    "color.blue": "Blue",
    "color.gray": "Grayscale",
    "histogram.caption": "Pixel intensity distribution for the selected image.",
    "info.kicker": "IMAGE PROPERTIES",
    "info.title": "Image information",
    "info.resolution": "Resolution",
    "info.pixels": "Total pixels",
    "info.color": "Color mode",
    "info.color.rgb": "RGB / 24-bit",
    "info.color.grayscale": "Grayscale / 8-bit",
    "info.format": "File format",
    "info.processing": "Processing",
    "processing.original": "Original",
    "processing.brightness": "Brightness",
    "processing.contrast": "Contrast",
    "processing.stretch": "Stretching",
    "processing.equalize": "Histogram EQ",
    "processing.grayscale": "Grayscale",
    "processing.convolution": "Convolution",
    "processing.threshold": "Threshold",
    "method.kicker": "PROCESSING PRINCIPLE",
    "method.default.title": "Understanding image enhancement",
    "method.default.description": "Image enhancement improves visual clarity. Choose a method to see how it transforms your image.",
    "method.brightness.title": "Brightness adjustment",
    "method.brightness.description": "Brightness changes pixel intensity by adding or subtracting a constant: g(x,y) = f(x,y) + c.",
    "method.contrast.title": "Contrast adjustment",
    "method.contrast.description": "Contrast adjusts the difference between dark and light areas so details are easier to distinguish.",
    "method.grayscale.title": "Grayscale conversion",
    "method.grayscale.description": "Grayscale converts RGB to a gray intensity. Luminance: Y = 0.299R + 0.587G + 0.114B.",
    "method.stretch.title": "Contrast stretching",
    "method.stretch.description": "Contrast stretching expands pixel intensities across the 0–255 range.",
    "method.equalize.title": "Histogram equalization",
    "method.equalize.description": "Histogram equalization remaps luminance from its cumulative distribution to improve contrast.",
    "method.convolution.title": "2D convolution",
    "method.convolution.description": "Convolution applies a 3×3 kernel to nearby pixels to smooth, sharpen, or detect edges.",
    "method.threshold.title": "Binary thresholding",
    "method.threshold.description": "Thresholding maps pixels above the threshold to white and the rest to black.",
    "method.preset.title": "Guided enhancement workflow",
    "method.preset.description": "Presets combine methods for common visual needs. Each control can still be adjusted.",
    "features.eyebrow": "BUILT AROUND IMAGE PROCESSING",
    "features.title": "One image. Different possibilities.",
    "features.description": "Each method helps reveal visual information in a different way.",
    "feature.adjust.title": "Image enhancement",
    "feature.adjust.description": "Adjust brightness, contrast, and the image intensity range.",
    "feature.adjust.category": "ADJUSTMENT",
    "feature.histogram.title": "Histogram analysis",
    "feature.histogram.description": "Explore RGB intensity distribution and changes after equalization.",
    "feature.histogram.category": "HISTOGRAM",
    "feature.convolution.title": "Convolution lab",
    "feature.convolution.description": "Try blur, sharpening, and edge detection to see how details change.",
    "feature.convolution.category": "CONVOLUTION",
    "feature.comparison.title": "Visual comparison",
    "feature.comparison.description": "Compare the original and processed image side by side or with a slider.",
    "feature.comparison.category": "COMPARISON",
    "footer.description": "IMAGE ENHANCEMENT STUDIO · DIGITAL IMAGE PROCESSING",
    "language.title": "Interface language: English",
    "error.image.read": "The image opened, but the browser cannot read its pixels. For URLs, make sure the server enables CORS.",
    "error.url.load": "The image URL could not be loaded. Check the address and make sure the server allows CORS.",
    "error.file.type": "The selected file is not an image.",
    "error.file.format": "This format is not supported. Use JPG, PNG, WEBP, or BMP.",
    "error.url.invalid": "Enter a valid image URL beginning with http:// or https://.",
    "error.url.protocol": "Image URLs must use http:// or https://.",
    "error.url.fetch": "The image URL could not be fetched. Check that it is accessible and allows CORS.",
    "error.process": "An error occurred while processing the image.",
    "error.export": "Could not export the image.",
    "error.url.empty": "Enter an image URL first."
  }
};

function clamp(value, min = 0, max = 255) {
  return Math.max(min, Math.min(max, value));
}

function luminance(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function copyImageData(imageData) {
  return new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );
}

function createCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function setMethod(method) {
  const key = METHOD_INFO[method] ? method : "default";
  state.currentMethod = key;
  elements.methodTitle.textContent = t(`method.${key}.title`);
  elements.methodDescription.textContent = t(`method.${key}.description`);
}

function t(key) {
  return LANGUAGE_TEXT[state.language]?.[key] ?? LANGUAGE_TEXT.en[key] ?? key;
}

function applyLanguage(language) {
  state.language = language === "en" ? "en" : "id";
  document.documentElement.lang = state.language;
  document.title = state.language === "id"
    ? "PIXORA — Studio Peningkatan Citra"
    : "PIXORA — Image Enhancement Studio";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = t(element.dataset.i18n);
    if (value !== element.dataset.i18n) element.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  });

  elements.languageLabel.textContent = state.language.toUpperCase();
  elements.languageToggle.title = t("language.title");
  elements.languageToggle.setAttribute("aria-label", t("language.title"));

  try {
    localStorage.setItem("pixora-language", state.language);
  } catch {
    // Language switching still works when browser storage is unavailable.
  }

  updateKernelPreview();
  setMethod(state.currentMethod || "default");
  if (state.originalImageData) {
    if (state.originalFileName === "pixora-sample") {
      elements.fileSize.textContent = t("source.sample.generated");
    }
    updateProcessingInfo();
  } else {
    elements.workspaceStatus.textContent = t("status.waiting");
    elements.workspaceStatus.dataset.state = "waiting";
    elements.infoProcessing.textContent = t("processing.original");
  }

  const errorKey = elements.error.dataset.messageKey;
  if (errorKey) elements.error.textContent = t(errorKey);
}

function setControlsEnabled(enabled) {
  const controls = [
    elements.brightness,
    elements.contrast,
    elements.grayscale,
    elements.equalize,
    elements.equalizeMode,
    elements.stretch,
    elements.convolution,
    elements.thresholdEnabled,
    elements.threshold,
    elements.histogramChannel,
    elements.reset,
    elements.download
  ];

  controls.forEach((control) => {
    control.disabled = !enabled;
  });

  document.querySelectorAll(".preset-button").forEach((button) => {
    button.disabled = !enabled;
  });
}

function clearError() {
  elements.error.textContent = "";
  delete elements.error.dataset.messageKey;
}

function showError(message) {
  elements.error.dataset.messageKey = message;
  elements.error.textContent = t(message);
}

function openFilePicker() {
  elements.fileInput.click();
}

function loadImageSource(source, metadata) {
  clearError();
  const image = new Image();
  if (metadata.crossOrigin) image.crossOrigin = "anonymous";

  image.onload = () => {
    if (metadata.revokeUrl) URL.revokeObjectURL(source);
    if (metadata.requestId != null && metadata.requestId !== state.loadSequence) return;
    const maxDimension = 2200;
    let width = image.naturalWidth;
    let height = image.naturalHeight;

    if (width > maxDimension || height > maxDimension) {
      const scale = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = createCanvas(width, height);
    const context = canvas.getContext("2d", { willReadFrequently: true });

    try {
      context.drawImage(image, 0, 0, width, height);
      state.originalImageData = context.getImageData(0, 0, width, height);
    } catch {
      showError("error.image.read");
      return;
    }

    state.image = image;
    state.originalFileName = metadata.name.replace(/\.[^/.]+$/, "") || "pixora-image";
    state.originalFileType = metadata.type || "image/png";
    state.originalWidth = width;
    state.originalHeight = height;

    elements.fileName.textContent = metadata.name;
    elements.fileSize.textContent = metadata.size == null ? t("source.file.size.unknown") : formatBytes(metadata.size);
    elements.fileResolution.textContent = `${width} × ${height} px`;
    elements.fileFormat.textContent = (state.originalFileType.split("/")[1] || t("source.format.unknown")).toUpperCase();
    elements.fileInformation.hidden = false;

    initializeWorkspace();
  };

  image.onerror = () => {
    if (metadata.revokeUrl) URL.revokeObjectURL(source);
    if (metadata.requestId != null && metadata.requestId !== state.loadSequence) return;
    showError(metadata.sourceIsUrl ? "error.url.load" : "error.file.format");
  };

  image.src = source;
  image.addEventListener("load", () => {
    if (metadata.revokeUrl) URL.revokeObjectURL(source);
  }, { once: true });
}

function loadImageFile(file) {
  clearError();
  if (!file) return;
  state.loadSequence += 1;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/bmp"];
  if (!allowedTypes.includes(file.type)) {
    showError(file.type.startsWith("image/") ? "error.file.format" : "error.file.type");
    return;
  }

  const objectUrl = URL.createObjectURL(file);
  loadImageSource(objectUrl, {
    name: file.name,
    size: file.size,
    type: file.type,
    revokeUrl: true,
    requestId: state.loadSequence
  });
}

async function loadImageFromUrl(value) {
  clearError();
  const requestId = ++state.loadSequence;
  let url;
  try {
    url = new URL(value);
  } catch {
    showError("error.url.invalid");
    return;
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    showError("error.url.protocol");
    return;
  }
  let name;
  try {
    name = decodeURIComponent(url.pathname.split("/").pop() || "pixora-image");
  } catch {
    name = url.pathname.split("/").pop() || "pixora-image";
  }
  const extension = name.split(".").pop().toLowerCase();
  const formats = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", bmp: "image/bmp" };

  try {
    const response = await fetch(url.href, { mode: "cors" });
    if (!response.ok) throw new Error("HTTP response was not successful");
    const blob = await response.blob();
    if (requestId !== state.loadSequence) return;
    const type = blob.type.startsWith("image/") ? blob.type : (formats[extension] || "image/remote");
    const objectUrl = URL.createObjectURL(blob);
    loadImageSource(objectUrl, {
      name,
      size: blob.size,
      type,
      revokeUrl: true,
      sourceIsUrl: true,
      requestId
    });
  } catch {
    if (requestId === state.loadSequence) {
      showError("error.url.fetch");
    }
  }
}

function loadSampleImage() {
  state.loadSequence += 1;
  clearError();

  const width = 1000;
  const height = 700;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#293b34");
  sky.addColorStop(0.6, "#78805b");
  sky.addColorStop(1, "#d0a66c");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#d7c98b";
  ctx.beginPath();
  ctx.arc(760, 160, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#536a4d";
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(210, 220);
  ctx.lineTo(460, 500);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#344b3b";
  ctx.beginPath();
  ctx.moveTo(250, 500);
  ctx.lineTo(620, 180);
  ctx.lineTo(1000, 500);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#273d30";
  ctx.fillRect(0, 500, width, 200);

  ctx.fillStyle = "#758052";
  for (let i = 0; i < 15; i++) {
    const x = i * 75;
    ctx.beginPath();
    ctx.moveTo(x, 700);
    ctx.lineTo(x + 35, 480 + Math.sin(i) * 25);
    ctx.lineTo(x + 65, 700);
    ctx.fill();
  }

  ctx.fillStyle = "#e5d9b0";
  ctx.font = "600 34px Arial";
  ctx.fillText(state.language === "id" ? "CONTOH GAMBAR PIXORA" : "PIXORA IMAGE SAMPLE", 40, 70);

  ctx.fillStyle = "#ffffff";
  ctx.font = "18px Arial";
  ctx.fillText(state.language === "id" ? "Peningkatan Gambar / Konvolusi / Histogram" : "Image Enhancement / Convolution / Histogram", 42, 103);

  const imageData = ctx.getImageData(0, 0, width, height);

  state.image = null;
  state.originalImageData = imageData;
  state.originalFileName = "pixora-sample";
  state.originalFileType = "image/png";
  state.originalWidth = width;
  state.originalHeight = height;

  elements.fileName.textContent = "pixora-sample.png";
  elements.fileSize.textContent = t("source.sample.generated");
  elements.fileResolution.textContent = `${width} × ${height} px`;
  elements.fileFormat.textContent = "PNG";
  elements.fileInformation.hidden = false;

  initializeWorkspace();
}

function initializeWorkspace() {
  setControlsEnabled(true);
  state.histogramManualSelection = false;
  elements.histogramChannel.value = "rgb";

  elements.brightness.value = 0;
  elements.contrast.value = 0;
  elements.grayscale.checked = false;
  elements.equalize.checked = false;
  elements.stretch.checked = false;
  elements.equalizeMode.value = "luminance";
  elements.convolution.value = "none";
  elements.thresholdEnabled.checked = false;
  elements.threshold.value = 128;

  updateControlLabels();
  updateKernelPreview();

  elements.emptyWorkspace.hidden = true;
  elements.splitView.hidden = state.currentView !== "split";
  elements.sliderView.hidden = state.currentView !== "slider";
  elements.previewFooter.hidden = false;
  elements.workspaceStatus.textContent = t("status.loaded");
  elements.workspaceStatus.dataset.state = "ready";

  const width = state.originalWidth;
  const height = state.originalHeight;

  elements.infoResolution.textContent = `${width} × ${height}`;
  elements.infoPixels.textContent = (width * height).toLocaleString("id-ID");
  elements.infoColor.textContent = t("info.color.rgb");
    elements.infoFormat.textContent = state.originalFileType.split("/")[1]?.toUpperCase() || "IMAGE";

  elements.originalDimensions.textContent = `${width} × ${height}`;
  elements.enhancedDimensions.textContent = `${width} × ${height}`;

  drawOriginalImage();
  processImage();
  setMethod("default");

}

function drawOriginalImage() {
  const imageData = state.originalImageData;

  elements.originalCanvas.width = imageData.width;
  elements.originalCanvas.height = imageData.height;

  const ctx = elements.originalCanvas.getContext("2d");
  ctx.putImageData(imageData, 0, 0);
  fitCanvasToWrap(elements.originalCanvas);
}

function fitCanvasToWrap(canvas) {
  if (!canvas.width || !canvas.height) return;

  const wrap = canvas.parentElement;
  const style = getComputedStyle(wrap);
  const paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  const paddingY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  let availableWidth = wrap.clientWidth - paddingX;
  const availableHeight = wrap.clientHeight -
    paddingY;
  const maxImageHeight = parseFloat(style.getPropertyValue("--image-preview-max-height")) || availableHeight;
  const card = wrap.closest(".image-card");
  const comparison = card?.parentElement;
  let maxCardWidth = 0;

  if (card && comparison && window.matchMedia("(min-width: 761px)").matches) {
    const gap = parseFloat(getComputedStyle(comparison).columnGap) || 0;
    maxCardWidth = (comparison.clientWidth - gap) / 2;
    availableWidth = maxCardWidth - paddingX;
  }

  if (availableWidth <= 0 || maxImageHeight <= 0) return;

  const scale = Math.min(availableWidth / canvas.width, maxImageHeight / canvas.height);
  const renderedWidth = canvas.width * scale;
  const renderedHeight = canvas.height * scale;

  canvas.style.width = `${renderedWidth}px`;
  canvas.style.height = `${renderedHeight}px`;
  wrap.style.height = `${renderedHeight + paddingY}px`;
  wrap.style.flexBasis = `${renderedHeight + paddingY}px`;

  if (card && comparison) {
    if (maxCardWidth) {
      card.style.width = `${Math.min(maxCardWidth, renderedWidth + paddingX)}px`;
    } else {
      card.style.width = "";
    }
  }
}

function updateControlLabels() {
  elements.brightnessValue.textContent = elements.brightness.value;
  elements.contrastValue.textContent = elements.contrast.value;
  elements.thresholdValue.textContent = elements.threshold.value;
}

function applyBrightness(data, value) {
  const output = new Uint8ClampedArray(data.length);

  for (let i = 0; i < data.length; i += 4) {
    output[i] = clamp(data[i] + value);
    output[i + 1] = clamp(data[i + 1] + value);
    output[i + 2] = clamp(data[i + 2] + value);
    output[i + 3] = data[i + 3];
  }

  return output;
}

function applyContrast(data, value) {
  const output = new Uint8ClampedArray(data.length);
  const factor = (259 * (value + 255)) / (255 * (259 - value));

  for (let i = 0; i < data.length; i += 4) {
    output[i] = clamp(factor * (data[i] - 128) + 128);
    output[i + 1] = clamp(factor * (data[i + 1] - 128) + 128);
    output[i + 2] = clamp(factor * (data[i + 2] - 128) + 128);
    output[i + 3] = data[i + 3];
  }

  return output;
}

function applyGrayscale(data) {
  const output = new Uint8ClampedArray(data.length);

  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(luminance(data[i], data[i + 1], data[i + 2]));

    output[i] = gray;
    output[i + 1] = gray;
    output[i + 2] = gray;
    output[i + 3] = data[i + 3];
  }

  return output;
}

function applyContrastStretching(data) {
  const output = new Uint8ClampedArray(data.length);

  let min = 255;
  let max = 0;

  for (let i = 0; i < data.length; i += 4) {
    const gray = luminance(data[i], data[i + 1], data[i + 2]);
    min = Math.min(min, gray);
    max = Math.max(max, gray);
  }

  const range = max - min;

  if (range === 0) return new Uint8ClampedArray(data);

  for (let i = 0; i < data.length; i += 4) {
    const oldY = luminance(data[i], data[i + 1], data[i + 2]);
    const newY = ((oldY - min) / range) * 255;
    const delta = newY - oldY;

    output[i] = clamp(data[i] + delta);
    output[i + 1] = clamp(data[i + 1] + delta);
    output[i + 2] = clamp(data[i + 2] + delta);
    output[i + 3] = data[i + 3];
  }

  return output;
}

function applyHistogramEqualization(data, mode) {
  const totalPixels = data.length / 4;
  const histogram = new Uint32Array(256);
  const luminances = new Uint8Array(totalPixels);

  for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
    const y = Math.round(luminance(data[i], data[i + 1], data[i + 2]));
    luminances[p] = y;
    histogram[y]++;
  }

  const cdf = new Uint32Array(256);
  let cumulative = 0;

  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i];
    cdf[i] = cumulative;
  }

  let cdfMin = 0;
  for (let i = 0; i < 256; i++) {
    if (cdf[i] > 0) {
      cdfMin = cdf[i];
      break;
    }
  }

  const output = new Uint8ClampedArray(data.length);
  const denominator = totalPixels - cdfMin;

  if (denominator <= 0) return new Uint8ClampedArray(data);

  const lut = new Uint8Array(256);

  for (let i = 0; i < 256; i++) {
    lut[i] = clamp(
      Math.round(((cdf[i] - cdfMin) / denominator) * 255)
    );
  }

  for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
    const oldY = luminances[p];
    const newY = lut[oldY];

    if (mode === "grayscale") {
      output[i] = newY;
      output[i + 1] = newY;
      output[i + 2] = newY;
    } else {
      const delta = newY - oldY;
      output[i] = clamp(data[i] + delta);
      output[i + 1] = clamp(data[i + 1] + delta);
      output[i + 2] = clamp(data[i + 2] + delta);
    }

    output[i + 3] = data[i + 3];
  }

  return output;
}

function applyConvolution(data, width, height, kernel) {
  const output = new Uint8ClampedArray(data.length);
  const isEdge = elements.convolution.value === "sobel" ||
    elements.convolution.value === "prewitt";

  const secondKernel = elements.convolution.value === "sobel"
    ? [
        [1, 2, 1],
        [0, 0, 0],
        [-1, -2, -1]
      ]
    : [
        [1, 1, 1],
        [0, 0, 0],
        [-1, -1, -1]
      ];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;

      let sumR2 = 0;
      let sumG2 = 0;
      let sumB2 = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const px = clamp(x + kx, 0, width - 1);
          const py = clamp(y + ky, 0, height - 1);
          const index = (py * width + px) * 4;

          const weight = kernel[ky + 1][kx + 1];

          sumR += data[index] * weight;
          sumG += data[index + 1] * weight;
          sumB += data[index + 2] * weight;

          if (isEdge) {
            const weight2 = secondKernel[ky + 1][kx + 1];

            sumR2 += data[index] * weight2;
            sumG2 += data[index + 1] * weight2;
            sumB2 += data[index + 2] * weight2;
          }
        }
      }

      const outputIndex = (y * width + x) * 4;

      if (isEdge) {
        output[outputIndex] = clamp(Math.hypot(sumR, sumR2));
        output[outputIndex + 1] = clamp(Math.hypot(sumG, sumG2));
        output[outputIndex + 2] = clamp(Math.hypot(sumB, sumB2));
      } else if (elements.convolution.value === "emboss") {
        output[outputIndex] = clamp(sumR + 128);
        output[outputIndex + 1] = clamp(sumG + 128);
        output[outputIndex + 2] = clamp(sumB + 128);
      } else {
        output[outputIndex] = clamp(sumR);
        output[outputIndex + 1] = clamp(sumG);
        output[outputIndex + 2] = clamp(sumB);
      }

      output[outputIndex + 3] = data[outputIndex + 3];
    }
  }

  return output;
}

function applyThreshold(data, threshold) {
  const output = new Uint8ClampedArray(data.length);

  for (let i = 0; i < data.length; i += 4) {
    const y = luminance(data[i], data[i + 1], data[i + 2]);
    const value = y >= threshold ? 255 : 0;

    output[i] = value;
    output[i + 1] = value;
    output[i + 2] = value;
    output[i + 3] = data[i + 3];
  }

  return output;
}

function createProcessedImage() {
  const original = state.originalImageData;
  let data = new Uint8ClampedArray(original.data);

  const width = original.width;
  const height = original.height;

  if (elements.brightness.value !== "0") {
    data = applyBrightness(data, Number(elements.brightness.value));
  }

  if (elements.contrast.value !== "0") {
    data = applyContrast(data, Number(elements.contrast.value));
  }

  if (elements.stretch.checked) {
    data = applyContrastStretching(data);
  }

  if (elements.equalize.checked) {
    data = applyHistogramEqualization(data, elements.equalizeMode.value);
  }

  if (elements.grayscale.checked) {
    data = applyGrayscale(data);
  }

  const kernelName = elements.convolution.value;

  if (kernelName !== "none") {
    data = applyConvolution(
      data,
      width,
      height,
      KERNELS[kernelName].matrix
    );
  }

  if (elements.thresholdEnabled.checked) {
    data = applyThreshold(data, Number(elements.threshold.value));
  }

  return new ImageData(data, width, height);
}

function processImage() {
  if (!state.originalImageData || state.processing) return;

  state.processing = true;
  const start = performance.now();

  try {
    updateControlLabels();
    updateKernelPreview();

    const result = createProcessedImage();

    drawResult(result);
    syncHistogramChannel();
    drawHistogram(result);

    const duration = performance.now() - start;
    elements.processingTime.textContent = `${duration.toFixed(1)} ms`;

    updateProcessingInfo();
    updateMethodDescription();

  } catch (error) {
    console.error(error);
    showError("error.process");
  } finally {
    state.processing = false;
  }
}

function syncHistogramChannel() {
  if (state.histogramManualSelection) return;

  elements.histogramChannel.value = isGrayscaleOutput() ? "gray" : "rgb";
}

function isGrayscaleOutput() {
  return elements.grayscale.checked ||
    elements.thresholdEnabled.checked ||
    (elements.equalize.checked && elements.equalizeMode.value === "grayscale");
}

function drawResult(imageData) {
  const canvas = elements.enhancedCanvas;

  canvas.width = imageData.width;
  canvas.height = imageData.height;

  const ctx = canvas.getContext("2d");
  ctx.putImageData(imageData, 0, 0);
  fitCanvasToWrap(canvas);

  drawSliderComparison(imageData);
}

function drawSliderComparison(imageData) {
  const before = elements.sliderBefore;
  const after = elements.sliderAfter;

  before.width = state.originalWidth;
  before.height = state.originalHeight;
  after.width = imageData.width;
  after.height = imageData.height;

  before.getContext("2d").putImageData(state.originalImageData, 0, 0);
  after.getContext("2d").putImageData(imageData, 0, 0);

  const stage = $("#slider-stage");
  const availableWidth = stage.parentElement.clientWidth;
  const stageHeight = stage.clientHeight;
  if (!availableWidth || !stageHeight) return;

  const scale = Math.min(
    availableWidth / imageData.width,
    stageHeight / imageData.height
  );

  const renderedWidth = imageData.width * scale;
  const renderedHeight = imageData.height * scale;
  const sidePadding = Math.min(72, Math.max(24, renderedWidth * 0.12));
  const stageWidth = Math.min(availableWidth, renderedWidth + sidePadding * 2);
  stage.style.width = `${stageWidth}px`;
  stage.style.marginInline = "auto";
  const offsetX = (stageWidth - renderedWidth) / 2;
  const offsetY = (stageHeight - renderedHeight) / 2;

  [before, after].forEach((canvas) => {
    canvas.style.width = `${renderedWidth}px`;
    canvas.style.height = `${renderedHeight}px`;
  });
  after.style.left = `${offsetX}px`;
  after.style.top = `${offsetY}px`;
  after.style.right = "auto";
  after.style.bottom = "auto";
  before.style.left = "0px";
  before.style.top = "0px";

  elements.sliderBeforeClip.style.left = `${offsetX}px`;
  elements.sliderBeforeClip.style.top = `${offsetY}px`;
  elements.sliderBeforeClip.style.height = `${renderedHeight}px`;
  elements.sliderDivider.style.top = `${offsetY}px`;
  elements.sliderDivider.style.height = `${renderedHeight}px`;
  elements.compareRange.style.width = `${renderedWidth}px`;
  elements.compareRange.style.marginLeft = `${(availableWidth - renderedWidth) / 2}px`;
  handleSliderChange();
}

function handleSliderChange() {
  const value = Number(elements.compareRange.value);
  const stage = elements.sliderStage;
  const imageWidth = Number.parseFloat(elements.sliderAfter.style.width) || stage.clientWidth;
  const imageLeft = Number.parseFloat(elements.sliderAfter.style.left) || 0;
  elements.sliderBeforeClip.style.width = `${imageWidth * value / 100}px`;
  elements.sliderDivider.style.left = `${imageLeft + imageWidth * value / 100}px`;
}

function updateComparisonFromPointer(event) {
  const stageRect = elements.sliderStage.getBoundingClientRect();
  const imageWidth = Number.parseFloat(elements.sliderAfter.style.width);
  const imageLeft = Number.parseFloat(elements.sliderAfter.style.left) || 0;
  if (!imageWidth || !stageRect.width) return;

  const imageStart = stageRect.left + imageLeft;
  const position = clamp(((event.clientX - imageStart) / imageWidth) * 100, 0, 100);
  elements.compareRange.value = String(Math.round(position));
  handleSliderChange();
}

function startComparisonDrag(event) {
  if (event.button !== 0 || !state.originalImageData) return;
  event.preventDefault();
  state.comparisonDragging = true;
  elements.sliderDivider.classList.add("dragging");
  elements.sliderDivider.setPointerCapture?.(event.pointerId);
  updateComparisonFromPointer(event);
}

function continueComparisonDrag(event) {
  if (!state.comparisonDragging) return;
  updateComparisonFromPointer(event);
}

function stopComparisonDrag(event) {
  if (!state.comparisonDragging) return;
  state.comparisonDragging = false;
  elements.sliderDivider.classList.remove("dragging");
  if (elements.sliderDivider.hasPointerCapture?.(event.pointerId)) {
    elements.sliderDivider.releasePointerCapture(event.pointerId);
  }
}

function drawHistogram(imageData) {
  const canvas = elements.histogram;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const width = rect.width;
  const height = rect.height;

  ctx.clearRect(0, 0, width, height);

  const histR = new Uint32Array(256);
  const histG = new Uint32Array(256);
  const histB = new Uint32Array(256);
  const histGray = new Uint32Array(256);

  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    histR[data[i]]++;
    histG[data[i + 1]]++;
    histB[data[i + 2]]++;

    const gray = Math.round(luminance(data[i], data[i + 1], data[i + 2]));
    histGray[gray]++;
  }

  const channel = elements.histogramChannel.value;
  document.querySelectorAll("[data-histogram-legend]").forEach((item) => {
    item.hidden = channel !== "rgb" && item.dataset.histogramLegend !== channel;
  });
  const selectedHistograms = [];

  if (channel === "rgb" || channel === "red") {
    selectedHistograms.push({ data: histR, color: "#ff6672" });
  }

  if (channel === "rgb" || channel === "green") {
    selectedHistograms.push({ data: histG, color: "#72d69a" });
  }

  if (channel === "rgb" || channel === "blue") {
    selectedHistograms.push({ data: histB, color: "#6da8ff" });
  }

  if (channel === "gray") {
    selectedHistograms.push({ data: histGray, color: "#c5ff43" });
  }

  let maxValue = 1;
  selectedHistograms.forEach((histogram) => {
    for (let i = 0; i < histogram.data.length; i++) {
      maxValue = Math.max(maxValue, histogram.data[i]);
    }
  });

  ctx.strokeStyle = "#263026";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = (height / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  selectedHistograms.forEach((histogram) => {
    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * width;
      const y = height - (histogram.data[i] / maxValue) * (height - 7);

      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.globalAlpha = channel === "rgb" ? 0.09 : 0.15;
    ctx.fillStyle = histogram.color;
    ctx.fill();

    ctx.globalAlpha = 0.9;
    ctx.beginPath();

    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * width;
      const y = height - (histogram.data[i] / maxValue) * (height - 7);

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = histogram.color;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  ctx.globalAlpha = 1;
}

function updateKernelPreview() {
  const name = elements.convolution.value;
  const kernel = KERNELS[name];

  elements.kernelName.textContent = kernel.name;
  elements.kernelDescription.textContent = t(`kernel.desc.${name}`);

  elements.kernelMatrix.innerHTML = "";

  kernel.matrix.forEach((row) => {
    row.forEach((value) => {
      const cell = document.createElement("span");
      cell.textContent = Number.isInteger(value)
        ? value
        : Number(value.toFixed(3));

      elements.kernelMatrix.appendChild(cell);
    });
  });
}

function updateProcessingInfo() {
  const activeMethods = [];
  const grayscaleOutput = isGrayscaleOutput();

  if (Number(elements.brightness.value) !== 0) activeMethods.push(t("processing.brightness"));
  if (Number(elements.contrast.value) !== 0) activeMethods.push(t("processing.contrast"));
  if (elements.stretch.checked) activeMethods.push(t("processing.stretch"));
  if (elements.equalize.checked) activeMethods.push(t("processing.equalize"));
  if (elements.grayscale.checked) activeMethods.push(t("processing.grayscale"));
  if (elements.convolution.value !== "none") activeMethods.push(t("processing.convolution"));
  if (elements.thresholdEnabled.checked) activeMethods.push(t("processing.threshold"));

  elements.infoProcessing.textContent = activeMethods.length
    ? activeMethods.join(" + ")
    : t("processing.original");
  elements.infoColor.textContent = t(grayscaleOutput ? "info.color.grayscale" : "info.color.rgb");

  elements.workspaceStatus.textContent = activeMethods.length
    ? t("status.processed")
    : t("status.loaded");
  elements.workspaceStatus.dataset.state = activeMethods.length ? "processed" : "ready";
}

function updateMethodDescription() {
  if (elements.thresholdEnabled.checked) {
    setMethod("threshold");
  } else if (elements.convolution.value !== "none") {
    setMethod("convolution");
  } else if (elements.equalize.checked) {
    setMethod("equalize");
  } else if (elements.stretch.checked) {
    setMethod("stretch");
  } else if (elements.grayscale.checked) {
    setMethod("grayscale");
  } else if (Number(elements.brightness.value) !== 0) {
    setMethod("brightness");
  } else if (Number(elements.contrast.value) !== 0) {
    setMethod("contrast");
  } else {
    setMethod("default");
  }
}

function setView(view) {
  state.currentView = view;
  const hasImage = Boolean(state.originalImageData);

  elements.splitView.hidden = view !== "split" || !hasImage;
  elements.sliderView.hidden = view !== "slider" || !hasImage;

  document.querySelectorAll(".view-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  if (view === "split" && state.originalImageData) {
    fitCanvasToWrap(elements.originalCanvas);
    fitCanvasToWrap(elements.enhancedCanvas);
  } else if (view === "slider" && state.originalImageData) {
    const result = createProcessedImage();
    drawSliderComparison(result);
  }
}

function applyPreset(preset) {
  if (!state.originalImageData) return;

  elements.brightness.value = 0;
  elements.contrast.value = 0;
  elements.grayscale.checked = false;
  elements.equalize.checked = false;
  elements.equalizeMode.value = "luminance";
  elements.stretch.checked = false;
  elements.convolution.value = "none";
  elements.thresholdEnabled.checked = false;
  elements.threshold.value = 128;

  if (preset === "lowlight") {
    elements.brightness.value = 25;
    elements.contrast.value = 22;
    elements.equalize.checked = true;
    elements.equalizeMode.value = "luminance";
  }

  if (preset === "document") {
    elements.grayscale.checked = true;
    elements.stretch.checked = true;
    elements.convolution.value = "sharpen";
    elements.contrast.value = 25;
  }

  if (preset === "detail") {
    elements.contrast.value = 25;
    elements.convolution.value = "strong";
  }

  updateControlLabels();
  processImage();
  setMethod("preset");
}

function resetImage() {
  if (!state.originalImageData) return;

  elements.brightness.value = 0;
  elements.contrast.value = 0;
  elements.grayscale.checked = false;
  elements.equalize.checked = false;
  elements.equalizeMode.value = "luminance";
  elements.stretch.checked = false;
  elements.convolution.value = "none";
  elements.thresholdEnabled.checked = false;
  elements.threshold.value = 128;
  state.histogramManualSelection = false;
  elements.histogramChannel.value = "rgb";

  updateControlLabels();
  processImage();
  setMethod("default");
}

function downloadImage() {
  if (!state.originalImageData) return;

  const canvas = elements.enhancedCanvas;

  canvas.toBlob((blob) => {
    if (!blob) {
      showError("error.export");
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${state.originalFileName}-enhanced.png`;
    link.click();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}

function removeImage() {
  state.loadSequence += 1;
  state.image = null;
  state.originalImageData = null;

  elements.fileInput.value = "";
  elements.fileInformation.hidden = true;
  elements.emptyWorkspace.hidden = false;
  elements.splitView.hidden = true;
  elements.sliderView.hidden = true;
  elements.previewFooter.hidden = true;

  elements.workspaceStatus.textContent = t("status.waiting");
  elements.workspaceStatus.dataset.state = "waiting";

  elements.infoResolution.textContent = "—";
  elements.infoPixels.textContent = "—";
  elements.infoColor.textContent = "—";
  elements.infoFormat.textContent = "—";
  elements.infoProcessing.textContent = t("processing.original");

  elements.originalCanvas.getContext("2d").clearRect(
    0, 0, elements.originalCanvas.width, elements.originalCanvas.height
  );

  elements.enhancedCanvas.getContext("2d").clearRect(
    0, 0, elements.enhancedCanvas.width, elements.enhancedCanvas.height
  );

  elements.histogram.getContext("2d").clearRect(
    0, 0, elements.histogram.width, elements.histogram.height
  );

  setControlsEnabled(false);
  clearError();
}

function bindEvents() {
  elements.languageToggle.addEventListener("click", () => {
    applyLanguage(state.language === "id" ? "en" : "id");
  });

  $("#theme-indicator").addEventListener("click", () => {
    $("#workspace").scrollIntoView({ behavior: "auto", block: "start" });
  });

  $("#hero-upload").addEventListener("click", () => {
    $("#workspace").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#empty-upload").addEventListener("click", openFilePicker);

  $("#hero-sample").addEventListener("click", () => {
    loadSampleImage();
    $("#workspace").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#sample-image").addEventListener("click", loadSampleImage);

  $("#btn-upload")?.addEventListener("click", openFilePicker);

  elements.dropzone.addEventListener("click", openFilePicker);
  elements.dropzone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFilePicker();
    }
  });

  elements.fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    loadImageFile(file);
  });

  elements.urlImportForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!elements.imageUrl.value.trim()) {
      showError("error.url.empty");
      elements.imageUrl.focus();
      return;
    }
    loadImageFromUrl(elements.imageUrl.value.trim());
  });

  elements.dropzone.addEventListener("dragover", (event) => {
    event.preventDefault();
    elements.dropzone.classList.add("dragover");
  });

  elements.dropzone.addEventListener("dragleave", () => {
    elements.dropzone.classList.remove("dragover");
  });

  elements.dropzone.addEventListener("drop", (event) => {
    event.preventDefault();
    elements.dropzone.classList.remove("dragover");

    const file = event.dataTransfer.files[0];
    loadImageFile(file);
  });

  elements.removeImage.addEventListener("click", removeImage);

  const processingControls = [
    elements.brightness,
    elements.contrast,
    elements.grayscale,
    elements.equalize,
    elements.equalizeMode,
    elements.stretch,
    elements.convolution,
    elements.thresholdEnabled,
    elements.threshold
  ];

  processingControls.forEach((control) => {
    control.addEventListener("input", scheduleProcessImage);
  });

  elements.histogramChannel.addEventListener("change", () => {
    state.histogramManualSelection = true;
    if (state.originalImageData) {
      const result = createProcessedImage();
      drawHistogram(result);
    }
  });

  elements.reset.addEventListener("click", resetImage);
  elements.download.addEventListener("click", downloadImage);

  elements.compareRange.addEventListener("input", handleSliderChange);
  elements.sliderDivider.addEventListener("pointerdown", startComparisonDrag);
  elements.sliderDivider.addEventListener("pointermove", continueComparisonDrag);
  elements.sliderDivider.addEventListener("pointerup", stopComparisonDrag);
  elements.sliderDivider.addEventListener("pointercancel", stopComparisonDrag);

  document.querySelectorAll(".view-button").forEach((button) => {
    button.addEventListener("click", () => {
      setView(button.dataset.view);
    });
  });

  document.querySelectorAll(".preset-button").forEach((button) => {
    button.addEventListener("click", () => {
      applyPreset(button.dataset.preset);
    });
  });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => {
      if (state.originalImageData && state.currentView === "slider") {
        drawSliderComparison(createProcessedImage());
      }
      if (state.originalImageData && state.currentView === "split") {
        fitCanvasToWrap(elements.originalCanvas);
        fitCanvasToWrap(elements.enhancedCanvas);
      }
      if (state.originalImageData) drawHistogram(createProcessedImage());
    });
    observer.observe($("#slider-stage"));
    observer.observe(elements.sliderView);
    document.querySelectorAll(".image-canvas-wrap").forEach((wrap) => observer.observe(wrap));
    observer.observe(elements.histogram.parentElement);
  } else {
    window.addEventListener("resize", () => {
      if (!state.originalImageData) return;
      const result = createProcessedImage();
      if (state.currentView === "slider") drawSliderComparison(result);
      if (state.currentView === "split") {
        fitCanvasToWrap(elements.originalCanvas);
        fitCanvasToWrap(elements.enhancedCanvas);
      }
      drawHistogram(result);
    });
  }
}

function scheduleProcessImage() {
  cancelAnimationFrame(state.processFrame);
  elements.workspaceStatus.textContent = t("status.processing");
  elements.workspaceStatus.dataset.state = "processing";
  state.processFrame = requestAnimationFrame(() => {
    state.processFrame = requestAnimationFrame(processImage);
  });
}

function initializeApp() {
  setControlsEnabled(false);
  bindEvents();
  let savedLanguage = "id";
  try {
    savedLanguage = localStorage.getItem("pixora-language") || "id";
  } catch {
    savedLanguage = "id";
  }
  applyLanguage(savedLanguage);
  updateControlLabels();
  setView("split");
}

initializeApp();
