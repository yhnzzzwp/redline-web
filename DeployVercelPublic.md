# Portal pelanggan Redline

Gunakan root repo redline-web dan preset Next.js. Atur API_BASE_URL ke domain produksi HTTPS milik staff dengan akhiran /api/v1. Isi REDLINE_API_KEY dengan nilai server yang sama seperti project staff dalam lingkungan yang sama. Simpan sebagai secret tanpa awalan NEXT_PUBLIC. Atur NEXT_PUBLIC_WA_PHONE ke nomor toko. Jangan salin MONGODB_URI, CUSTOMER_ACCESS_SECRET, CUSTOMER_DATA_KEY atau POS_STORAGE_SECRET ke sini.

Pengunjung dapat membaca katalog, kategori, dan promo. Status servis memerlukan nomor resi dan kode pribadi. Nota memerlukan tautan dari toko. Tautan dan kode berlaku hingga 90 hari. Riwayat lengkap perangkat hanya tersedia di portal Owner.

Uji dengan Node 24 melalui `node --test tests/proxy.test.mjs` dan `npm run build`. Setelah deploy, periksa /api/backend/health dan satu halaman detail produk melalui portal customer.
