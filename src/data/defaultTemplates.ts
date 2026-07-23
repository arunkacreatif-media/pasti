import { Penduduk, JenisSurat, TemplateSurat } from '../types';

export const defaultPengaturanDesa = {
  namaDesa: "Sukamaju",
  namaKecamatan: "Cisalak",
  namaKabupaten: "Subang",
  namaKepalaDesa: "H. Ahmad Sulaeman, S.Sos.",
  nipKepalaDesa: "197405122002121003",
  jabatanPenandatangan: "Kepala Desa",
  alamatKantorDesa: "Jl. Raya Sukamaju No. 12, Desa Sukamaju, Kec. Cisalak, Kab. Subang",
  logoUrl: "https://upload.wikimedia.org/wikipedia/commons/e/ee/Lambang_Kabupaten_Subang.png",
  kodePos: "41283",
  websiteDesa: "https://sukamaju.desa.id",
  email: "desa.sukamaju@subang.go.id"
};

export const defaultPenduduk: Penduduk[] = [];

export const defaultJenisSurat: JenisSurat[] = [
  // Kependudukan & Identitas
  {
    kodeSurat: "P_KTP",
    namaSurat: "Surat Pengantar KTP",
    kategori: "Kependudukan",
    formatNomor: "471.1/{no}/DS-KTP/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Keperluan", type: "text", defaultValue: "Persyaratan perekaman / pembuatan Kartu Tanda Penduduk (KTP) Elektronik", required: true }
    ]
  },
  {
    kodeSurat: "P_KK",
    namaSurat: "Surat Pengantar Kartu Keluarga (KK)",
    kategori: "Kependudukan",
    formatNomor: "471.1/{no}/DS-KK/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Keperluan", type: "text", defaultValue: "Persyaratan pembuatan/pembaharuan Kartu Keluarga (KK)", required: true },
      { name: "alasan", label: "Alasan Pengajuan", type: "select", defaultValue: "Penambahan Anggota Keluarga", options: ["Penambahan Anggota Keluarga", "Pecah KK Mandiri", "KK Hilang / Rusak", "Perubahan Elemen Data"], required: true }
    ]
  },
  {
    kodeSurat: "DOMISILI",
    namaSurat: "Surat Keterangan Domisili",
    kategori: "Kependudukan",
    formatNomor: "470/{no}/DS-DOM/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Keperluan / Tujuan", type: "text", defaultValue: "Persyaratan administrasi perbankan / pekerjaan / tinggal sementara", required: true },
      { name: "sejak_tanggal", label: "Tinggal Sejak Tanggal", type: "date", required: false }
    ]
  },
  {
    kodeSurat: "PINDAH",
    namaSurat: "Surat Keterangan Pindah",
    kategori: "Kependudukan",
    formatNomor: "474.1/{no}/DS-PND/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "alamat_tujuan", label: "Alamat Tujuan Pindah", type: "textarea", required: true },
      { name: "alasan_pindah", label: "Alasan Pindah", type: "text", defaultValue: "Pekerjaan / Mengikuti Keluarga", required: true },
      { name: "jumlah_pengikut", label: "Jumlah Pengikut Pindah (orang)", type: "number", defaultValue: "0", required: true }
    ]
  },
  {
    kodeSurat: "LAHIR",
    namaSurat: "Surat Keterangan Kelahiran",
    kategori: "Kependudukan",
    formatNomor: "474.1/{no}/DS-LHR/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_anak", label: "Nama Anak", type: "text", required: true },
      { name: "jenis_kelamin_anak", label: "Jenis Kelamin Anak", type: "select", options: ["Laki-laki", "Perempuan"], required: true },
      { name: "tempat_lahir_anak", label: "Tempat Lahir Anak", type: "text", defaultValue: "Subang", required: true },
      { name: "tanggal_lahir_anak", label: "Tanggal Lahir Anak", type: "date", required: true },
      { name: "jam_lahir", label: "Waktu Lahir (Jam)", type: "text", defaultValue: "08:00 WIB", required: true }
    ]
  },
  {
    kodeSurat: "MATI",
    namaSurat: "Surat Keterangan Kematian",
    kategori: "Kependudukan",
    formatNomor: "474.3/{no}/DS-KMT/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "hari_meninggal", label: "Hari Meninggal", type: "select", options: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"], required: true },
      { name: "tanggal_meninggal", label: "Tanggal Meninggal", type: "date", required: true },
      { name: "tempat_meninggal", label: "Tempat Meninggal", type: "text", defaultValue: "Rumah Kediaman", required: true },
      { name: "penyebab_kematian", label: "Penyebab Meninggal", type: "text", defaultValue: "Sakit Biasa / Usia Tua", required: true }
    ]
  },
  {
    kodeSurat: "BELUM_NIKAH",
    namaSurat: "Surat Keterangan Belum Menikah",
    kategori: "Kependudukan",
    formatNomor: "474.2/{no}/DS-BM/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Keperluan", type: "text", defaultValue: "Persyaratan melamar pekerjaan / pendaftaran kuliah", required: true }
    ]
  },
  {
    kodeSurat: "P_NIKAH",
    namaSurat: "Surat Pengantar Nikah (N1-N4)",
    kategori: "Kependudukan",
    formatNomor: "474.2/{no}/DS-PMN/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_calon", label: "Nama Calon Pasangan", type: "text", required: true },
      { name: "nik_calon", label: "NIK Calon Pasangan", type: "text", required: true },
      { name: "tempat_lahir_calon", label: "Tempat Lahir Calon", type: "text", required: true },
      { name: "tanggal_lahir_calon", label: "Tanggal Lahir Calon", type: "date", required: true },
      { name: "alamat_calon", label: "Alamat Calon Pasangan", type: "textarea", required: true }
    ]
  },
  {
    kodeSurat: "JANDA_DUDA",
    namaSurat: "Surat Keterangan Janda/Duda",
    kategori: "Kependudukan",
    formatNomor: "474.2/{no}/DS-JD/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "status_sejak", label: "Status Sejak Tanggal", type: "date", required: true },
      { name: "nama_mantan", label: "Nama Mantan Suami/Istri (Almarhum/Cerai)", type: "text", required: true },
      { name: "alasan_status", label: "Sebab Status Janda/Duda", type: "select", options: ["Meninggal Dunia", "Bercerai (Putusan Pengadilan)"], required: true }
    ]
  },

  // Sosial Ekonomi
  {
    kodeSurat: "SKTM",
    namaSurat: "Surat Keterangan Tidak Mampu (SKTM)",
    kategori: "Sosial Ekonomi",
    formatNomor: "400/{no}/DS-SKTM/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Tujuan Penggunaan SKTM", type: "text", defaultValue: "Keringanan Biaya Rumah Sakit / Pengobatan", required: true },
      { name: "nama_tanggungan", label: "Nama Anggota Keluarga yang Ditanggung (jika ada)", type: "text", required: false }
    ]
  },
  {
    kodeSurat: "SKU",
    namaSurat: "Surat Keterangan Usaha (SKU)",
    kategori: "Sosial Ekonomi",
    formatNomor: "503/{no}/DS-SKU/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_usaha", label: "Nama Usaha", type: "text", defaultValue: "Kios Kelontong Berkah", required: true },
      { name: "jenis_usaha", label: "Jenis Usaha / Sektor", type: "text", defaultValue: "Perdagangan Sembako", required: true },
      { name: "lama_usaha", label: "Lama Usaha Berjalan", type: "text", defaultValue: "2 (Dua) Tahun", required: true },
      { name: "alamat_usaha", label: "Alamat Lokasi Usaha", type: "text", defaultValue: "Dusun Warunggede RT 002 RW 001", required: true }
    ]
  },
  {
    kodeSurat: "PENGHASILAN",
    namaSurat: "Surat Keterangan Penghasilan",
    kategori: "Sosial Ekonomi",
    formatNomor: "400/{no}/DS-SKP/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "rata_penghasilan", label: "Rata-rata Penghasilan Per Bulan (Rp)", type: "text", defaultValue: "Rp 1.500.000,-", required: true },
      { name: "sumber_penghasilan", label: "Sumber / Pekerjaan Utama", type: "text", defaultValue: "Petani/Buruh Tani", required: true },
      { name: "keperluan", label: "Tujuan Keperluan Surat", type: "text", defaultValue: "Kelengkapan administrasi beasiswa anak", required: true }
    ]
  },
  {
    kodeSurat: "TERNAK_LAHAN",
    namaSurat: "Surat Keterangan Kepemilikan Ternak/Lahan",
    kategori: "Sosial Ekonomi",
    formatNomor: "520/{no}/DS-KTL/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "jenis_aset", label: "Jenis Ternak / Lahan", type: "text", defaultValue: "Lahan Pertanian Basah (Sawah)", required: true },
      { name: "luas_atau_jumlah", label: "Luas Lahan / Jumlah Ternak", type: "text", defaultValue: "Sawah Luas ± 2.500 m² / Sapi 2 Ekor", required: true },
      { name: "lokasi_aset", label: "Lokasi / Alamat Blok Lahan/Kandang", type: "text", defaultValue: "Blok Cigumentur, Desa Sukamaju", required: true }
    ]
  },
  {
    kodeSurat: "REK_BANSOS",
    namaSurat: "Surat Rekomendasi Penerimaan Bansos",
    kategori: "Sosial Ekonomi",
    formatNomor: "460/{no}/DS-RBS/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "jenis_bansos", label: "Jenis Bantuan Sosial", type: "select", options: ["PKH (Program Keluarga Harapan)", "BPNT (Bantuan Pangan Non Tunai)", "BLT Dana Desa", "Bantuan Sembako APBD"], required: true },
      { name: "keterangan_layak", label: "Alasan Kelayakan", type: "text", defaultValue: "Yang bersangkutan kehilangan pekerjaan utama dan berpenghasilan di bawah rata-rata", required: true }
    ]
  },

  // Pertanahan
  {
    kodeSurat: "SK_TANAH",
    namaSurat: "Surat Keterangan Tanah (SKT)",
    kategori: "Pertanahan",
    formatNomor: "593/{no}/DS-SKT/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "lokasi_tanah", label: "Lokasi Tanah / Blok", type: "text", defaultValue: "Blok Sawah Gede, Desa Sukamaju", required: true },
      { name: "luas_tanah", label: "Luas Tanah (m²)", type: "number", defaultValue: "500", required: true },
      { name: "status_kepemilikan", label: "Dasar Kepemilikan (Girik/Letter C)", type: "text", defaultValue: "Letter C No. 432 Persil 12", required: true },
      { name: "batas_utara", label: "Batas Utara", type: "text", required: true },
      { name: "batas_selatan", label: "Batas Selatan", type: "text", required: true },
      { name: "batas_timur", label: "Batas Timur", type: "text", required: true },
      { name: "batas_barat", label: "Batas Barat", type: "text", required: true }
    ]
  },
  {
    kodeSurat: "SK_WARIS",
    namaSurat: "Surat Keterangan Ahli Waris",
    kategori: "Pertanahan",
    formatNomor: "593.1/{no}/DS-SWR/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_almarhum", label: "Nama Pewaris (Almarhum)", type: "text", required: true },
      { name: "tanggal_meninggal_pewaris", label: "Tanggal Meninggal Pewaris", type: "date", required: true },
      { name: "daftar_ahli_waris", label: "Daftar Ahli Waris (Nama & Hubungan)", type: "textarea", defaultValue: "1. Budi Santoso (Anak Kandung)\n2. Hendra Lesmana (Anak Kandung)", required: true },
      { name: "objek_waris", label: "Harta Objek Waris", type: "text", defaultValue: "Sebidang tanah pekarangan Letter C No. 432", required: true }
    ]
  },
  {
    kodeSurat: "GANTI_RUGI",
    namaSurat: "Surat Keterangan Ganti Rugi Tanah",
    kategori: "Pertanahan",
    formatNomor: "593/{no}/DS-GRT/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_penerima", label: "Nama Pihak Kedua (Penerima Ganti Rugi)", type: "text", required: true },
      { name: "nik_penerima", label: "NIK Pihak Kedua", type: "text", required: true },
      { name: "objek_tanah", label: "Deskripsi Tanah Objek Ganti Rugi", type: "text", defaultValue: "Tanah darat luas 300 m² Blok Warunggede", required: true },
      { name: "nominal_ganti", label: "Besaran Uang Ganti Rugi (Rp)", type: "text", defaultValue: "Rp 150.000.000,-", required: true }
    ]
  },
  {
    kodeSurat: "P_IMB",
    namaSurat: "Surat Pengantar Izin Mendirikan Bangunan (IMB)",
    kategori: "Pertanahan",
    formatNomor: "503/{no}/DS-IMB/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "jenis_bangunan", label: "Rencana Jenis Bangunan", type: "text", defaultValue: "Rumah Tinggal Permanen", required: true },
      { name: "luas_bangunan", label: "Luas Rencana Bangunan (m²)", type: "number", defaultValue: "120", required: true },
      { name: "lokasi_bangunan", label: "Alamat Rencana Pembangunan", type: "text", defaultValue: "Dusun Warunggede RT 002 RW 001", required: true }
    ]
  },

  // Kepolisian & Hukum
  {
    kodeSurat: "SK_SKCK",
    namaSurat: "Surat Keterangan Kelakuan Baik (SKCK)",
    kategori: "Hukum",
    formatNomor: "330/{no}/DS-SKCK/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Keperluan Pengurusan SKCK", type: "text", defaultValue: "Persyaratan melamar pekerjaan BUMN / Swasta", required: true }
    ]
  },
  {
    kodeSurat: "KEHILANGAN",
    namaSurat: "Surat Keterangan Kehilangan",
    kategori: "Hukum",
    formatNomor: "330/{no}/DS-HIL/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "barang_hilang", label: "Barang / Dokumen yang Hilang", type: "text", defaultValue: "Kartu Tanda Penduduk (KTP) Asli & Kartu BPJS", required: true },
      { name: "perkiraan_tempat", label: "Perkiraan Tempat Kehilangan", type: "text", defaultValue: "Sekitar jalan Raya Cisalak - Subang", required: true },
      { name: "tanggal_kehilangan", label: "Waktu Kehilangan", type: "date", required: true }
    ]
  },
  {
    kodeSurat: "BEBAS_PIDANA",
    namaSurat: "Surat Keterangan Tidak Terlibat Pidana",
    kategori: "Hukum",
    formatNomor: "330/{no}/DS-BPD/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "keperluan", label: "Tujuan Penggunaan Surat", type: "text", defaultValue: "Persyaratan mendaftar sebagai Calon Perangkat Desa", required: true }
    ]
  },

  // Pendidikan
  {
    kodeSurat: "SKTM_BEASISWA",
    namaSurat: "SKTM untuk Beasiswa / KIP",
    kategori: "Pendidikan",
    formatNomor: "420/{no}/DS-KIP/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_siswa", label: "Nama Siswa / Mahasiswa", type: "text", required: true },
      { name: "tempat_lahir_siswa", label: "Tempat Lahir Siswa", type: "text", required: true },
      { name: "tanggal_lahir_siswa", label: "Tanggal Lahir Siswa", type: "date", required: true },
      { name: "nama_sekolah", label: "Nama Sekolah / Perguruan Tinggi", type: "text", required: true },
      { name: "kelas_semester", label: "Kelas / Semester", type: "text", defaultValue: "Kelas XI", required: true }
    ]
  },
  {
    kodeSurat: "REK_SEKOLAH",
    namaSurat: "Surat Rekomendasi Pendaftaran Sekolah",
    kategori: "Pendidikan",
    formatNomor: "420/{no}/DS-REC/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_anak", label: "Nama Anak", type: "text", required: true },
      { name: "sekolah_tujuan", label: "Sekolah yang Dituju", type: "text", required: true },
      { name: "rekomendasi_alasan", label: "Dasar Pertimbangan Rekomendasi", type: "text", defaultValue: "Anak tersebut berkelakuan baik dan berprestasi di tingkat desa", required: true }
    ]
  },
  {
    kodeSurat: "ANAK_SEKOLAH",
    namaSurat: "Surat Keterangan Anak Sekolah",
    kategori: "Pendidikan",
    formatNomor: "420/{no}/DS-SKS/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_anak", label: "Nama Anak Sekolah", type: "text", required: true },
      { name: "nama_sekolah", label: "Nama Sekolah Aktif", type: "text", defaultValue: "SMAN 1 Cisalak", required: true },
      { name: "kelas_tingkat", label: "Kelas / Tingkat", type: "text", defaultValue: "Kelas XII", required: true },
      { name: "keperluan", label: "Keperluan", type: "text", defaultValue: "Persyaratan pengambilan tunjangan keluarga (PNS/TNI/Polri/BUMN)", required: true }
    ]
  },

  // Ketenagakerjaan
  {
    kodeSurat: "P_KARTUKUNING",
    namaSurat: "Surat Pengantar Kartu Kuning (AK-1)",
    kategori: "Ketenagakerjaan",
    formatNomor: "560/{no}/DS-AK1/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "pendidikan_terakhir", label: "Pendidikan Terakhir", type: "select", options: ["SD", "SMP", "SMA / SMK", "Diploma (D3)", "Sarjana (S1)", "Magister (S2)"], defaultValue: "SMA / SMK", required: true }
    ]
  },
  {
    kodeSurat: "KET_KERJA",
    namaSurat: "Surat Keterangan Pekerjaan / Bekerja",
    kategori: "Ketenagakerjaan",
    formatNomor: "560/{no}/DS-KJK/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "status_kerja", label: "Status Saat Ini", type: "select", options: ["Sedang Bekerja", "Tidak Bekerja / Mencari Pekerjaan"], defaultValue: "Sedang Bekerja", required: true },
      { name: "keterangan", label: "Keterangan Tambahan / Detail Pekerjaan", type: "text", defaultValue: "Bekerja serabutan harian untuk memenuhi kebutuhan keluarga", required: true }
    ]
  },

  // Kegiatan & Perizinan Desa
  {
    kodeSurat: "IZIN_RAMAI",
    namaSurat: "Surat Izin Keramaian",
    kategori: "Perizinan",
    formatNomor: "300/{no}/DS-IZN/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_acara", label: "Nama / Bentuk Acara", type: "text", defaultValue: "Resepsi Pernikahan & Hiburan Musik Sunda", required: true },
      { name: "hari_tanggal_acara", label: "Hari / Tanggal Pelaksanaan", type: "text", defaultValue: "Sabtu, 25 Juli 2026", required: true },
      { name: "lokasi_acara", label: "Lokasi Penyelenggaraan", type: "text", defaultValue: "Kediaman Bpk. Budi Santoso (Dusun Warunggede)", required: true },
      { name: "jam_acara", label: "Waktu / Jam Pelaksanaan", type: "text", defaultValue: "08.00 s/d 22.00 WIB", required: true }
    ]
  },
  {
    kodeSurat: "DOMISILI_USAHA",
    namaSurat: "Keterangan Domisili Organisasi/Usaha",
    kategori: "Perizinan",
    formatNomor: "503/{no}/DS-DMU/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_lembaga", label: "Nama Organisasi / Badan Usaha", type: "text", required: true },
      { name: "alamat_kantor", label: "Alamat Kantor", type: "text", defaultValue: "Jl. Warunggede No. 4, Desa Sukamaju", required: true },
      { name: "pimpinan_lembaga", label: "Nama Ketua / Pimpinan", type: "text", required: true }
    ]
  },
  {
    kodeSurat: "REK_PROPOSAL",
    namaSurat: "Surat Rekomendasi Proposal",
    kategori: "Perizinan",
    formatNomor: "451/{no}/DS-REC/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_kegiatan_prop", label: "Nama Pengajuan Proposal", type: "text", defaultValue: "Pembangunan Lapangan Bulu Tangkis Karang Taruna", required: true },
      { name: "tujuan_instansi", label: "Instansi Penerima Proposal", type: "text", defaultValue: "Dinas Pemuda dan Olahraga Kabupaten Subang", required: true },
      { name: "nilai_anggaran", label: "Estimasi Kebutuhan Anggaran", type: "text", defaultValue: "Rp 35.000.000,-", required: true }
    ]
  },
  {
    kodeSurat: "TIDAK_SENGKETA",
    namaSurat: "Surat Keterangan Bebas Sengketa",
    kategori: "Perizinan",
    formatNomor: "590/{no}/DS-BSS/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_objek", label: "Objek Tanah / Rumah", type: "text", defaultValue: "Sebidang tanah darat pekarangan Letter C No. 432", required: true },
      { name: "lokasi_objek", label: "Lokasi Objek", type: "text", defaultValue: "Blok Warunggede RT 002 RW 001, Desa Sukamaju", required: true }
    ]
  },

  // Administrasi Internal Desa
  {
    kodeSurat: "SK_KADES",
    namaSurat: "Surat Keputusan (SK) Kepala Desa",
    kategori: "Internal",
    formatNomor: "141/{no}/DS-SK/{tahun}",
    fieldsTambahan: [
      { name: "tentang", label: "SK Tentang", type: "text", defaultValue: "Pembentukan Satuan Tugas Siaga Bencana Desa", required: true },
      { name: "menimbang", label: "Konsideran: Menimbang", type: "textarea", defaultValue: "a. Bahwa dalam rangka kesiapsiagaan bencana desa perlu dibentuk Satgas;\nb. Bahwa nama yang tercantum layak mengemban amanah.", required: true },
      { name: "mengingat", label: "Konsideran: Mengingat", type: "textarea", defaultValue: "1. Undang-Undang No. 6 Tahun 2014 tentang Desa;\n2. Peraturan Daerah Kabupaten Subang No. 3 Tahun 2018 tentang Desa.", required: true },
      { name: "memutuskan", label: "Konsideran: Memutuskan", type: "textarea", defaultValue: "Menetapkan Satgas Siaga Bencana Desa Sukamaju Periode 2026-2029.", required: true }
    ]
  },
  {
    kodeSurat: "SURAT_TUGAS",
    namaSurat: "Surat Tugas Perangkat Desa",
    kategori: "Internal",
    formatNomor: "090/{no}/DS-ST/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "nama_petugas", label: "Nama Perangkat yang Ditugaskan", type: "text", defaultValue: "Agus Hartono, S.P.", required: true },
      { name: "jabatan_petugas", label: "Jabatan Perangkat", type: "text", defaultValue: "Kasi Pemerintahan Desa Sukamaju", required: true },
      { name: "maksud_tugas", label: "Uraian Tugas / Maksud", type: "textarea", defaultValue: "Menghadiri Bimbingan Teknis Sistem Informasi Desa (SID) Tingkat Kabupaten Subang di Hotel Rangga, Subang.", required: true },
      { name: "tanggal_tugas", label: "Waktu Tugas", type: "text", defaultValue: "Senin s.d. Rabu, 13 - 15 Juli 2026", required: true }
    ]
  },
  {
    kodeSurat: "UNDANGAN",
    namaSurat: "Surat Undangan Rapat / Musyawarah",
    kategori: "Internal",
    formatNomor: "005/{no}/DS-UND/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "hari_tanggal_rapat", label: "Hari / Tanggal Rapat", type: "text", defaultValue: "Kamis, 16 Juli 2026", required: true },
      { name: "waktu_rapat", label: "Waktu Rapat", type: "text", defaultValue: "09:00 WIB s/d Selesai", required: true },
      { name: "tempat_rapat", label: "Tempat Rapat", type: "text", defaultValue: "Aula Kantor Desa Sukamaju", required: true },
      { name: "agenda_rapat", label: "Agenda / Topik Rapat", type: "text", defaultValue: "Musyawarah Perencanaan Pembangunan Jangka Menengah Desa (RPJMDes)", required: true }
    ]
  },
  {
    kodeSurat: "BERITA_ACARA",
    namaSurat: "Berita Acara Rapat / Musyawarah",
    kategori: "Internal",
    formatNomor: "141/{no}/DS-BA/{bulan_romawi}/{tahun}",
    fieldsTambahan: [
      { name: "hari_tanggal_musyawarah", label: "Hari / Tanggal", type: "text", defaultValue: "Kamis, 16 Juli 2026", required: true },
      { name: "tempat_musyawarah", label: "Tempat", type: "text", defaultValue: "Aula Kantor Desa Sukamaju", required: true },
      { name: "jumlah_hadir", label: "Jumlah Peserta Hadir (orang)", type: "number", defaultValue: "45", required: true },
      { name: "hasil_musyawarah", label: "Butir Hasil Musyawarah", type: "textarea", defaultValue: "1. Menyetujui alokasi dana perbaikan jalan lingkungan Dusun Bojong.\n2. Pembentukan kepengurusan baru Bumdes Sukamaju Sejahtera.", required: true }
    ]
  }
];

export const defaultTemplates: TemplateSurat[] = [
  {
    kodeSurat: "P_KTP",
    redaksional: `<p>Yang bertanda tangan di bawah ini Kepala Desa Sukamaju, Kecamatan Cisalak, Kabupaten Subang, menerangkan bahwa penduduk di atas:</p>
<p>Benar-benar merupakan warga Desa Sukamaju dan berdomisili di Dusun {rt_rw_penduduk} Desa Sukamaju, Kec. Cisalak, Kab. Subang.</p>
<p>Surat Pengantar ini diberikan kepada yang bersangkutan sebagai persyaratan administratif untuk keperluan: <strong>{keperluan}</strong>.</p>
<p>Demikian Surat Pengantar ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.</p>`
  },
  {
    kodeSurat: "P_KK",
    redaksional: `<p>Yang bertanda tangan di bawah ini Kepala Desa Sukamaju, Kecamatan Cisalak, Kabupaten Subang, menerangkan bahwa penduduk dengan identitas di atas:</p>
<p>Adalah benar warga kami yang tinggal menetap di Desa Sukamaju. Surat pengantar ini diberikan untuk keperluan: <strong>{keperluan}</strong> dengan alasan pengajuan: <strong>{alasan}</strong>.</p>
<p>Demikian surat pengantar ini diberikan agar pihak berwenang di tingkat Kecamatan/Disdukcapil dapat memberikan pelayanan administrasi Kartu Keluarga sesuai ketentuan yang berlaku.</p>`
  },
  {
    kodeSurat: "DOMISILI",
    redaksional: `<p>Yang bertanda tangan di bawah ini Kepala Desa Sukamaju, Kecamatan Cisalak, Kabupaten Subang, menerangkan bahwa penduduk dengan identitas di atas:</p>
<p>Adalah benar warga kami yang tinggal menetap dan berdomisili di <strong>{alamat_penduduk} Desa Sukamaju, Kec. Cisalak, Kab. Subang</strong> sejak tanggal {sejak_tanggal}.</p>
<p>Surat Keterangan Domisili ini dibuat untuk dipergunakan sebagai: <strong>{keperluan}</strong>.</p>
<p>Demikian surat keterangan domisili ini dibuat untuk dapat dipergunakan dengan baik.</p>`
  },
  {
    kodeSurat: "PINDAH",
    redaksional: `<p>Kepala Desa Sukamaju, menerangkan dengan sebenarnya bahwa penduduk tersebut di atas telah mengajukan permohonan pindah domisili keluar dari Desa Sukamaju dengan rincian:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 30%; font-weight: bold; padding: 4px;">Alamat Tujuan</td><td style="padding: 4px;">: {alamat_tujuan}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Alasan Pindah</td><td style="padding: 4px;">: {alasan_pindah}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Jumlah Pengikut</td><td style="padding: 4px;">: {jumlah_pengikut} Orang</td></tr>
</table>
<p>Sejak dikeluarkannya surat keterangan pindah ini, maka yang bersangkutan bukan lagi merupakan penduduk Desa Sukamaju, Kecamatan Cisalak.</p>
<p>Demikian Surat Keterangan Pindah ini dibuat untuk dipergunakan sebagaimana mestinya.</p>`
  },
  {
    kodeSurat: "LAHIR",
    redaksional: `<p>Kepala Desa Sukamaju, Kecamatan Cisalak, menerangkan bahwa dari pernikahan sah antara penduduk tersebut di atas dengan pasangannya, telah lahir seorang anak:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 30%; font-weight: bold; padding: 4px;">Nama Anak</td><td style="padding: 4px;">: <strong>{nama_anak}</strong></td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Jenis Kelamin</td><td style="padding: 4px;">: {jenis_kelamin_anak}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Tempat/Tgl Lahir</td><td style="padding: 4px;">: {tempat_lahir_anak}, {tanggal_lahir_anak}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Waktu Lahir</td><td style="padding: 4px;">: {jam_lahir}</td></tr>
</table>
<p>Surat keterangan ini dibuat sebagai bukti pengantar resmi untuk keperluan pelaporan kelahiran ke dinas kependudukan guna penerbitan Akta Kelahiran anak.</p>
<p>Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan seperlunya.</p>`
  },
  {
    kodeSurat: "MATI",
    redaksional: `<p>Kepala Desa Sukamaju, dengan ini menerangkan dengan sebenarnya bahwa penduduk yang bersangkutan di atas telah meninggal dunia pada:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 30%; font-weight: bold; padding: 4px;">Hari Meninggal</td><td style="padding: 4px;">: {hari_meninggal}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Tanggal Meninggal</td><td style="padding: 4px;">: {tanggal_meninggal}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Tempat Meninggal</td><td style="padding: 4px;">: {tempat_meninggal}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Penyebab Meninggal</td><td style="padding: 4px;">: {penyebab_kematian}</td></tr>
</table>
<p>Surat keterangan kematian ini diterbitkan berdasarkan laporan dari pihak keluarga/ahli waris untuk digunakan sebagai dasar pengurusan Akta Kematian resmi.</p>
<p>Demikian surat keterangan ini dibuat agar dapat dipergunakan dengan penuh tanggung jawab.</p>`
  },
  {
    kodeSurat: "BELUM_NIKAH",
    redaksional: `<p>Kepala Desa Sukamaju, Kecamatan Cisalak, menerangkan dengan sebenarnya bahwa penduduk di atas sepanjang pengetahuan kami dan berdasarkan catatan administrasi desa hingga saat dikeluarkan surat ini:</p>
<p><strong>BENAR BELUM PERNAH MENIKAH (MASIH JELANG / GADIS / PERJAKA)</strong>.</p>
<p>Surat keterangan ini diberikan kepada yang bersangkutan untuk keperluan administratif: <strong>{keperluan}</strong>.</p>
<p>Demikian surat keterangan ini dibuat dengan sebenar-benarnya untuk dipergunakan seperlunya.</p>`
  },
  {
    kodeSurat: "P_NIKAH",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa penduduk di atas benar warga kami dan sedang merencanakan pernikahan. Surat pengantar nikah ini diterbitkan untuk mendaftarkan perkawinan dengan calon pasangan:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 30%; font-weight: bold; padding: 4px;">Nama Calon</td><td style="padding: 4px;">: <strong>{nama_calon}</strong></td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">NIK Calon</td><td style="padding: 4px;">: {nik_calon}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Tempat/Tgl Lahir</td><td style="padding: 4px;">: {tempat_lahir_calon}, {tanggal_lahir_calon}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Alamat Calon</td><td style="padding: 4px;">: {alamat_calon}</td></tr>
</table>
<p>Surat pengantar nikah (N1-N4) ini dibuat agar yang bersangkutan dapat mengurus administrasi pernikahan di KUA Kecamatan Cisalak.</p>
<p>Demikian untuk dijadikan maklum bagi seluruh pihak yang berkepentingan.</p>`
  },
  {
    kodeSurat: "JANDA_DUDA",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan dengan sebenarnya bahwa penduduk di atas berstatus <strong>Janda/Duda</strong> sejak tanggal <strong>{status_sejak}</strong> setelah bercerai/ditinggal wafat oleh pasangan hidup sebelumnya bernama:</p>
<p>Nama Pasangan Terdahulu: <strong>{nama_mantan}</strong><br>Sebab Status: <strong>{alasan_status}</strong></p>
<p>Catatan administrasi ini dikeluarkan atas permohonan yang bersangkutan guna kelengkapan berkas kepengurusan administrasi sipil atau pernikahan kembali.</p>
<p>Demikian surat keterangan ini dibuat untuk dipergunakan dengan semestinya.</p>`
  },
  {
    kodeSurat: "SKTM",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa yang bersangkutan di atas benar-benar keluarga kurang mampu/ekonomi lemah yang terdaftar di Desa Sukamaju.</p>
<p>Surat Keterangan Tidak Mampu (SKTM) ini diberikan untuk digunakan sebagai kelengkapan administrasi: <strong>{keperluan}</strong>.</p>
<p>Tanggungan Keluarga terkait: <strong>{nama_tanggungan}</strong> (jika ada).</p>
<p>Demikian surat keterangan ini kami buat dengan sebenarnya agar dapat dipergunakan seperlunya.</p>`
  },
  {
    kodeSurat: "SKU",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa nama tersebut di atas benar memiliki usaha mandiri di wilayah Desa Sukamaju dengan rincian:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Nama Usaha</td><td style="padding: 4px;">: <strong>{nama_usaha}</strong></td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Jenis / Bidang Usaha</td><td style="padding: 4px;">: {jenis_usaha}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Lama Usaha</td><td style="padding: 4px;">: {lama_usaha}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Alamat Lokasi Usaha</td><td style="padding: 4px;">: {alamat_usaha}</td></tr>
</table>
<p>Berdasarkan pengamatan kami, usaha tersebut berjalan dengan aktif dan tidak dalam sengketa hukum atau sanksi apapun.</p>
<p>Demikian Surat Keterangan Usaha ini diterbitkan sebagai pengantar permohonan kredit/administrasi perbankan atau kemitraan usaha.</p>`
  },
  {
    kodeSurat: "PENGHASILAN",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan dengan sebenarnya bahwa warga kami tersebut berpenghasilan bulanan non-pns / non-tetap dengan rincian:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Rata-rata Pendapatan</td><td style="padding: 4px;">: <strong>{rata_penghasilan} / bulan</strong></td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Sumber Pendapatan</td><td style="padding: 4px;">: {sumber_penghasilan}</td></tr>
</table>
<p>Surat keterangan penghasilan ini diberikan atas permintaan yang bersangkutan untuk keperluan: <strong>{keperluan}</strong>.</p>
<p>Demikian surat keterangan ini kami buat untuk dapat digunakan dengan penuh tanggung jawab.</p>`
  },
  {
    kodeSurat: "TERNAK_LAHAN",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa penduduk di atas benar memiliki aset peternakan atau lahan pertanian di wilayah Desa Sukamaju sebagai berikut:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Jenis Aset</td><td style="padding: 4px;">: {jenis_aset}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Luas / Volume</td><td style="padding: 4px;">: {luas_atau_jumlah}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Lokasi Blok Aset</td><td style="padding: 4px;">: {lokasi_aset}</td></tr>
</table>
<p>Aset tersebut di atas benar dikelola aktif dan merupakan milik sah penduduk yang bersangkutan tanpa ada sengketa.</p>
<p>Demikian Surat Keterangan ini dibuat dengan sebenar-benarnya untuk digunakan seperlunya.</p>`
  },
  {
    kodeSurat: "REK_BANSOS",
    redaksional: `<p>Kepala Desa Sukamaju dengan ini memberikan rekomendasi khusus kepada warga tersebut di atas agar dapat dimasukkan/dipertimbangkan sebagai penerima manfaat bantuan sosial:</p>
<p>Jenis Program Bansos: <strong>{jenis_bansos}</strong><br>Dasar Kelayakan: <em>{keterangan_layak}</em></p>
<p>Rekomendasi ini dibuat dengan mempertimbangkan kondisi sosiologis dan ekonomi yang bersangkutan demi meringankan beban hidup keluarga.</p>
<p>Demikian Surat Rekomendasi ini dibuat untuk dipergunakan dengan penuh rasa kemanusiaan.</p>`
  },
  {
    kodeSurat: "SK_TANAH",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan dengan sebenarnya bahwa penduduk tersebut di atas menguasai/memiliki sebidang tanah yang berlokasi di:</p>
<p>Blok/Lokasi: <strong>{lokasi_tanah}</strong>, Luas: <strong>{luas_tanah} m²</strong>, Status/Dasar: {status_kepemilikan}</p>
<p>Dengan batas-batas bidang tanah sebagai berikut:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 30%; padding: 4px;">Utara</td><td style="padding: 4px;">: {batas_utara}</td></tr>
  <tr><td style="padding: 4px;">Selatan</td><td style="padding: 4px;">: {batas_selatan}</td></tr>
  <tr><td style="padding: 4px;">Timur</td><td style="padding: 4px;">: {batas_timur}</td></tr>
  <tr><td style="padding: 4px;">Barat</td><td style="padding: 4px;">: {batas_barat}</td></tr>
</table>
<p>Surat keterangan kepemilikan riwayat tanah (SKT) ini diterbitkan untuk digunakan kelengkapan pendaftaran sertifikat tanah PTSL atau administrasi pertanahan lainnya.</p>`
  },
  {
    kodeSurat: "SK_WARIS",
    redaksional: `<p>Kami, Kepala Desa Sukamaju, menerangkan dengan sebenarnya bahwa atas wafatnya Bapak/Ibu <strong>{nama_almarhum}</strong> pada tanggal {tanggal_meninggal_pewaris}, seluruh harta warisan berupa:</p>
<p>Objek Harta: <strong>{objek_waris}</strong></p>
<p>Jatuh secara sah kepada para ahli waris sebagai berikut:</p>
<p><em>{daftar_ahli_waris}</em></p>
<p>Surat Keterangan Ahli Waris ini disepakati bersama oleh keluarga dan diketahui oleh aparat desa guna keperluan pengalihan nama sertifikat/hukum waris.</p>`
  },
  {
    kodeSurat: "GANTI_RUGI",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa Pihak Pertama (penduduk di atas) telah sepakat melakukan transaksi pelepasan hak atas tanah dengan pemberian ganti rugi kepada:</p>
<p>Pihak Penerima (Pihak Kedua): <strong>{nama_penerima}</strong> (NIK: {nik_penerima})<br>Objek Tanah: {objek_tanah}<br>Nominal Ganti Rugi: <strong>{nominal_ganti}</strong></p>
<p>Kedua belah pihak menyatakan transaksi ini dilakukan secara sadar, sukarela, tanpa ada paksaan dari pihak manapun.</p>
<p>Demikian surat pengantar keterangan ganti rugi tanah ini dibuat untuk pegangan bersama.</p>`
  },
  {
    kodeSurat: "P_IMB",
    redaksional: `<p>Kepala Desa Sukamaju memberikan pengantar rekomendasi izin mendirikan bangunan (IMB) atas nama penduduk di atas untuk mendirikan:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Jenis Bangunan</td><td style="padding: 4px;">: {jenis_bangunan}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Luas Bangunan</td><td style="padding: 4px;">: {luas_bangunan} m²</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Lokasi Konstruksi</td><td style="padding: 4px;">: {lokasi_bangunan}</td></tr>
</table>
<p>Rekomendasi diberikan dengan catatan konstruksi wajib mematuhi tata ruang desa dan tidak mengganggu hak-hak fasilitas umum/tetangga.</p>`
  },
  {
    kodeSurat: "SK_SKCK",
    redaksional: `<p>Kepala Desa Sukamaju, menerangkan bahwa warga kami di atas berdasarkan pengamatan harian kami memiliki kelakuan baik di masyarakat, bermasyarakat dengan rukun, serta tidak sedang tersangkut perkara kriminal apapun.</p>
<p>Surat pengantar kelakuan baik ini diterbitkan untuk digunakan mengurus SKCK (Surat Keterangan Catatan Kepolisian) di Kepolisian Sektor Cisalak untuk keperluan: <strong>{keperluan}</strong>.</p>
<p>Demikian surat pengantar kelakuan baik ini dibuat untuk dapat digunakan seperlunya.</p>`
  },
  {
    kodeSurat: "KEHILANGAN",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa yang bersangkutan di atas benar merupakan warga kami dan melaporkan telah kehilangan barang/dokumen penting berupa:</p>
<p>Barang Hilang: <strong>{barang_hilang}</strong><br>Perkiraan TKP: {perkiraan_tempat}<br>Waktu Hilang: {tanggal_kehilangan}</p>
<p>Surat keterangan ini diterbitkan agar dapat dipergunakan sebagai pengantar pembuatan dokumen pengganti di instansi penerbit asal dokumen tersebut.</p>`
  },
  {
    kodeSurat: "BEBAS_PIDANA",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa nama penduduk di atas sepanjang riwayat hidupnya di lingkungan sosial Desa Sukamaju, benar:</p>
<p><strong>TIDAK PERNAH TERLIBAT TINDAK PIDANA APAPUN</strong>, tidak pernah dijatuhi hukuman kurungan, dan tidak sedang dalam pencarian kepolisian (DPO).</p>
<p>Surat keterangan ini diberikan guna keperluan: <strong>{keperluan}</strong>.</p>`
  },
  {
    kodeSurat: "SKTM_BEASISWA",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa yang bersangkutan di atas benar-benar orang tua/wali murid dari anak:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Nama Siswa</td><td style="padding: 4px;">: <strong>{nama_siswa}</strong></td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Tempat/Tgl Lahir</td><td style="padding: 4px;">: {tempat_lahir_siswa}, {tanggal_lahir_siswa}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Sekolah / Kampus</td><td style="padding: 4px;">: {nama_sekolah}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Kelas / Semester</td><td style="padding: 4px;">: {kelas_semester}</td></tr>
</table>
<p>Kondisi ekonomi keluarga bersangkutan layak dikategorikan prasejahtera sehingga memerlukan bantuan keringanan biaya pendidikan / beasiswa KIP.</p>`
  },
  {
    kodeSurat: "REK_SEKOLAH",
    redaksional: `<p>Kepala Desa Sukamaju memberikan rekomendasi khusus pendaftaran sekolah untuk anak warga kami:</p>
<p>Nama Anak: <strong>{nama_anak}</strong><br>Sekolah Dituju: <strong>{sekolah_tujuan}</strong><br>Dasar Rekomendasi: <em>{rekomendasi_alasan}</em></p>
<p>Kami meyakini anak tersebut berpotensi akademis baik dan siap mematuhi aturan disiplin sekolah.</p>`
  },
  {
    kodeSurat: "ANAK_SEKOLAH",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan dengan sebenarnya bahwa anak dari penduduk di atas:</p>
<p>Nama Anak: <strong>{nama_anak}</strong><br>Sekolah Aktif: {nama_sekolah} ({kelas_tingkat})</p>
<p>Benar masih aktif menempuh jenjang pendidikan dasar/menengah dan berada di bawah tanggungan hidup orang tua bersangkutan. Surat ini dibuat untuk keperluan: <strong>{keperluan}</strong>.</p>`
  },
  {
    kodeSurat: "P_KARTUKUNING",
    redaksional: `<p>Kepala Desa Sukamaju memberikan surat pengantar pembuatan Kartu Kuning (AK-1 / Kartu Pencari Kerja) ke Dinas Tenaga Kerja atas nama penduduk dengan identitas di atas.</p>
<p>Pendidikan Terakhir: <strong>{pendidikan_terakhir}</strong></p>
<p>Demikian surat pengantar ini dibuat sebagai bentuk dukungan peningkatan kesempatan kerja warga.</p>`
  },
  {
    kodeSurat: "KET_KERJA",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa penduduk bersangkutan saat ini berstatus pekerjaan:</p>
<p>Status Kerja: <strong>{status_kerja}</strong><br>Detail Keterangan: {keterangan}</p>
<p>Surat keterangan ini kami berikan berdasarkan keadaan faktual keseharian warga di lapangan untuk melengkapi administrasi pembebasan bea/persyaratan keringanan.</p>`
  },
  {
    kodeSurat: "IZIN_RAMAI",
    redaksional: `<p>Kepala Desa Sukamaju memberikan izin dan rekomendasi atas rencana penyelenggaraan kegiatan keramaian masyarakat:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Nama Acara</td><td style="padding: 4px;">: <strong>{nama_acara}</strong></td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Hari / Tanggal</td><td style="padding: 4px;">: {hari_tanggal_acara}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Waktu Kegiatan</td><td style="padding: 4px;">: {jam_acara}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Lokasi Acara</td><td style="padding: 4px;">: {lokasi_acara}</td></tr>
</table>
<p>Penyelenggara wajib menjaga ketertiban, kebersihan, keamanan, serta berkoordinasi dengan Polsek Cisalak demi kelancaran bersama.</p>`
  },
  {
    kodeSurat: "DOMISILI_USAHA",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa organisasi/usaha yang dipimpin oleh penduduk tersebut di atas:</p>
<p>Nama Lembaga/Usaha: <strong>{nama_lembaga}</strong><br>Pimpinan/Ketua: {pimpinan_lembaga}<br>Alamat Kantor: {alamat_kantor}</p>
<p>Benar berkedudukan/berkantor aktif di wilayah hukum administrasi Desa Sukamaju, Kec. Cisalak, Kab. Subang.</p>`
  },
  {
    kodeSurat: "REK_PROPOSAL",
    redaksional: `<p>Kepala Desa Sukamaju memberikan rekomendasi dan persetujuan resmi atas proposal pengajuan:</p>
<p>Nama Kegiatan: <strong>{nama_kegiatan_prop}</strong><br>Tujuan Instansi: {tujuan_instansi}<br>Kebutuhan Anggaran: {nilai_anggaran}</p>
<p>Kami sangat mendukung terealisasinya kegiatan ini demi kemaslahatan pembangunan warga desa Sukamaju.</p>`
  },
  {
    kodeSurat: "TIDAK_SENGKETA",
    redaksional: `<p>Kepala Desa Sukamaju menerangkan bahwa objek properti/tanah darat:</p>
<p>Nama Objek: <strong>{nama_objek}</strong><br>Lokasi: {lokasi_objek}</p>
<p>Berdasarkan buku silsilah kepemilikan tanah desa, benar berstatus bebas sengketa hukum, tidak digadaikan, serta dimiliki sah oleh penduduk bersangkutan di atas.</p>`
  },
  {
    kodeSurat: "SK_KADES",
    redaksional: `<p><strong>KEPUTUSAN KEPALA DESA SUKAMAJU</strong><br>Nomor: {nomor_surat}</p>
<p>TENTANG: {tentang}</p>
<p>Menimbang:<br><em>{menimbang}</em></p>
<p>Mengingat:<br><em>{mengingat}</em></p>
<p>MEMUTUSKAN:<br><em>{memutuskan}</em></p>
<p>Keputusan ini berlaku sejak tanggal ditetapkan dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.</p>`
  },
  {
    kodeSurat: "SURAT_TUGAS",
    redaksional: `<p>Kepala Desa Sukamaju memberikan mandat penugasan resmi kepada:</p>
<p>Nama: <strong>{nama_petugas}</strong><br>Jabatan: {jabatan_petugas}</p>
<p>Untuk melaksanakan tugas khusus:</p>
<p><em>{maksud_tugas}</em></p>
<p>Waktu Tugas: <strong>{tanggal_tugas}</strong></p>
<p>Harap melaksanakan tugas ini dengan penuh dedikasi dan melaporkan hasil tugas kepada Kepala Desa setelah selesai.</p>`
  },
  {
    kodeSurat: "UNDANGAN",
    redaksional: `<p>Sehubungan dengan kelancaran jalannya administrasi desa Sukamaju, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada:</p>
<table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
  <tr><td style="width: 35%; font-weight: bold; padding: 4px;">Hari / Tanggal</td><td style="padding: 4px;">: {hari_tanggal_rapat}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Waktu Rapat</td><td style="padding: 4px;">: {waktu_rapat}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Tempat</td><td style="padding: 4px;">: {tempat_rapat}</td></tr>
  <tr><td style="font-weight: bold; padding: 4px;">Agenda</td><td style="padding: 4px;">: <strong>{agenda_rapat}</strong></td></tr>
</table>
<p>Mengingat pentingnya agenda musyawarah ini, kehadiran Bapak/Ibu tepat waktu sangat kami harapkan.</p>`
  },
  {
    kodeSurat: "BERITA_ACARA",
    redaksional: `<p>Pada hari ini, <strong>{hari_tanggal_musyawarah}</strong> bertempat di {tempat_musyawarah}, telah diselenggarakan Musyawarah Desa yang dihadiri oleh {jumlah_hadir} orang perwakilan warga.</p>
<p>Setelah melakukan diskusi dan pertimbangan mendalam, musyawarah menyepakati:</p>
<p><em>{hasil_musyawarah}</em></p>
<p>Berita Acara ini dibuat dan ditandatangani oleh pimpinan musyawarah serta perwakilan tokoh masyarakat untuk dapat dipergunakan seperlunya.</p>`
  }
];

export const INDONESIAN_MONTHS_ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"
];

export const parseRobustDate = (dateString?: string): Date => {
  if (!dateString) return new Date();
  const str = dateString.toString().trim();
  const match = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (match) {
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1; // 0-indexed
    const year = parseInt(match[3], 10);
    return new Date(year, month, day);
  }
  const d = new Date(str);
  if (isNaN(d.getTime())) {
    return new Date();
  }
  return d;
};

export const getIndonesianDateString = (dateString?: string): string => {
  const date = parseRobustDate(dateString);
  const day = date.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric" });
  const month = date.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", month: "long" });
  const year = date.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", year: "numeric" });
  return `${day} ${month} ${year}`;
};

export const getRomanMonth = (dateString?: string): string => {
  const date = parseRobustDate(dateString);
  const monthNum = parseInt(date.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", month: "numeric" }), 10);
  return INDONESIAN_MONTHS_ROMAN[monthNum - 1];
};
