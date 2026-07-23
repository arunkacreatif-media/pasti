export interface Penduduk {
  nik: string;
  namaLengkap: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  alamat: string;
  rtRw: string;
  pekerjaan: string;
  statusPerkawinan: 'Belum Kawin' | 'Kawin' | 'Cerai Hidup' | 'Cerai Mati';
  agama: string;
  kewarganegaraan: string;
  namaAyah: string;
  namaIbu: string;
  noKk?: string;
  pendidikan?: string;
  golDarah?: string;
  hubunganKeluarga?: string;
}

export interface FieldTambahanDef {
  name: string;
  label: string;
  type: 'text' | 'date' | 'number' | 'select' | 'textarea';
  defaultValue?: string;
  options?: string[]; // for select type
  required?: boolean;
}

export interface JenisSurat {
  kodeSurat: string;
  namaSurat: string;
  kategori: 'Kependudukan' | 'Sosial Ekonomi' | 'Pertanahan' | 'Hukum' | 'Pendidikan' | 'Ketenagakerjaan' | 'Perizinan' | 'Internal';
  formatNomor: string; // e.g. "{no}/DS-{kode}/{bulan_romawi}/{tahun}"
  fieldsTambahan: FieldTambahanDef[];
  redaksional?: string;
}

export interface LogSurat {
  id: string;
  nomorSurat: string;
  nik: string;
  namaPenduduk: string;
  kodeJenisSurat: string;
  namaJenisSurat: string;
  tanggalDibuat: string;
  namaOperator: string;
  linkPdf?: string;
  kodeVerifikasi: string; // for QR verification
  detailTambahan: Record<string, string>; // actual extra field values
}

export interface PengaturanDesa {
  namaDesa: string;
  namaKecamatan: string;
  namaKabupaten: string;
  namaKepalaDesa: string;
  nipKepalaDesa?: string;
  jabatanPenandatangan: string; // e.g. "Kepala Desa", "Pj. Kepala Desa", "Sekretaris Desa"
  alamatKantorDesa: string;
  logoUrl: string;
  kodePos?: string;
  websiteDesa?: string;
  email?: string;
  kodeWilayahDesa?: string;
}

export interface TemplateSurat {
  kodeSurat: string;
  redaksional: string; // the main content HTML/Markdown template
}

export interface GoogleSheetsConfig {
  spreadsheetId?: string;
  isConnected: boolean;
  driveFolderId?: string;
}

export interface Operator {
  username: string; // NIP or unique ID
  namaLengkap: string;
  jabatan: string;
  role: 'operator' | 'admin';
  password?: string;
  tanggalDaftar?: string;
}

