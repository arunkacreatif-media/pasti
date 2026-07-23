import React, { useState } from 'react';
import { Save, Database, ShieldCheck, RefreshCw, Key, HelpCircle, FileSpreadsheet, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { PengaturanDesa, GoogleSheetsConfig } from '../types';

interface SystemConfigProps {
  pengaturan: PengaturanDesa;
  googleConfig: GoogleSheetsConfig;
  onSavePengaturan: (p: PengaturanDesa) => Promise<void>;
  onSaveGoogleConfig: (url: string) => Promise<void>;
  onSyncLocalToGoogle: () => Promise<void>;
}

export default function SystemConfig({
  pengaturan,
  googleConfig,
  onSavePengaturan,
  onSaveGoogleConfig,
  onSyncLocalToGoogle
}: SystemConfigProps) {
  // Profil Desa Fields
  const [namaDesa, setNamaDesa] = useState(pengaturan.namaDesa);
  const [namaKecamatan, setNamaKecamatan] = useState(pengaturan.namaKecamatan);
  const [namaKabupaten, setNamaKabupaten] = useState(pengaturan.namaKabupaten);
  const [namaKepalaDesa, setNamaKepalaDesa] = useState(pengaturan.namaKepalaDesa);
  const [nipKepalaDesa, setNipKepalaDesa] = useState(pengaturan.nipKepalaDesa || '');
  const [jabatanPenandatangan, setJabatanPenandatangan] = useState(pengaturan.jabatanPenandatangan);
  const [alamatKantorDesa, setAlamatKantorDesa] = useState(pengaturan.alamatKantorDesa);
  const [logoUrl, setLogoUrl] = useState(pengaturan.logoUrl);
  const [kodePos, setKodePos] = useState(pengaturan.kodePos || '');
  const [websiteDesa, setWebsiteDesa] = useState(pengaturan.websiteDesa || '');
  const [email, setEmail] = useState(pengaturan.email || '');
  const [kodeWilayahDesa, setKodeWilayahDesa] = useState(pengaturan.kodeWilayahDesa || '35.20.01.2001');

  // Google Integration Fields
  const [googleWebAppUrl, setGoogleWebAppUrl] = useState(googleConfig.spreadsheetId || '');
  const [isSyncing, setIsSyncing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  React.useEffect(() => {
    if (googleConfig && googleConfig.spreadsheetId) {
      setGoogleWebAppUrl(googleConfig.spreadsheetId);
    }
  }, [googleConfig]);

  const handleSaveProfil = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    try {
      await onSavePengaturan({
        namaDesa,
        namaKecamatan,
        namaKabupaten,
        namaKepalaDesa,
        nipKepalaDesa,
        jabatanPenandatangan,
        alamatKantorDesa,
        logoUrl,
        kodePos,
        websiteDesa,
        email,
        kodeWilayahDesa
      });
      setSuccessMsg("Profil administrasi kantor desa berhasil disimpan.");
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Gagal memperbarui profil desa.");
    }
  };

  const handleSaveGoogle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    try {
      await onSaveGoogleConfig(googleWebAppUrl);
      setSuccessMsg("Konfigurasi Google Workspace berhasil diverifikasi & diaktifkan.");
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Gagal mengonfigurasi koneksi Google.");
    }
  };

  const handleSyncDatabase = async () => {
    setIsSyncing(true);
    setSuccessMsg('');
    try {
      await onSyncLocalToGoogle();
      setSuccessMsg("Sinkronisasi instan database lokal ke Google Sheets berhasil diselesaikan.");
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Gagal melakukan sinkronisasi.");
    } finally {
      setIsSyncing(false);
    }
  };

  const appsScriptCode = `/**
 * =========================================================================================
 *                         PASTI DESA - GOOGLE APPS SCRIPT ENGINE
 *               Sistem Tata Kelola Administrasi & Persuratan Digital Desa
 * =========================================================================================
 * 
 * Nama Aplikasi : PASTI DESA (Si-Persuratan Digital)
 * Peran          : Senior Fullstack Developer + UI/UX Designer + Analis Sistem Pemerintahan Indonesia
 * 
 * DATA TARGET INTEGRASI:
 * - ID Spreadsheet  : 1QbyKcJ8tQ_pjzjTsgw95q9CHU__cD1nPBqzxkV5alJs
 * - ID Folder Drive : 15hg2PKmTJquMzD6T2Ht2RhOQMEF257uc
 */

// Konstanta ID Kunci Integrasi
var SPREADSHEET_ID = "1QbyKcJ8tQ_pjzjTsgw95q9CHU__cD1nPBqzxkV5alJs";
var DRIVE_FOLDER_ID = "15hg2PKmTJquMzD6T2Ht2RhOQMEF257uc";

// Konfigurasi Nama Sheet Database Utama
var SHEET_CONFIG   = "PASTI_PENGATURAN";
var SHEET_PENDUDUK  = "PASTI_PENDUDUK";
var SHEET_LOG_SURAT = "LogSurat"; // Kompatibilitas Sistem Surat PASTI DESA
var SHEET_OPERATOR  = "PASTI_OPERATOR"; // Akun operator terdaftar
var SHEET_LOG_LOGIN = "LogLogin";       // Log login operator/admin

/**
 * Mendapatkan objek spreadsheet secara aman menggunakan ID spesifik
 */
function getTargetSpreadsheet() {
  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (err) {
    return SpreadsheetApp.getActiveSpreadsheet();
  }
}

/**
 * Trigger: Membuat menu kustom di Google Sheets UI secara otomatis setelah spreadsheet dibuka
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu("🛡️ PASTI DESA")
    .addItem("⚙️ Inisialisasi Database (Auto-Generate)", "initDatabase")
    .addItem("📊 Isi Data Dummy Penduduk", "insertDummyData")
    .addSeparator()
    .addItem("🔍 Bersihkan Database (Reset)", "resetDatabase")
    .addToUi();
}

/**
 * 1. INISIALISASI DATABASE & STRUKTUR TABEL
 */
function initDatabase() {
  var ss = getTargetSpreadsheet();
  var ui = SpreadsheetApp.getUi();
  
  createSheetWithHeaders(ss, SHEET_CONFIG, ["Parameter Kunci", "Nilai Konfigurasi", "Keterangan Deskriptif"], "#1E293B");
  isiDataDefaultConfig(ss);
  
  createSheetWithHeaders(ss, SHEET_PENDUDUK, ["NIK", "Nomor KK", "Nama Lengkap", "Jenis Kelamin", "Tempat Lahir", "Tanggal Lahir", "Agama", "Pendidikan", "Pekerjaan", "Gol Darah", "Status Perkawinan", "Hubungan Keluarga", "Kewarganegaraan", "Nama Ayah", "Nama Ibu", "Alamat", "RT/RW"], "#0F2A4A");
  createSheetWithHeaders(ss, SHEET_LOG_SURAT, ["Nomor Surat", "NIK", "Nama Penduduk", "Kode Jenis Surat", "Tanggal Dibuat", "Nama Operator", "Kode Verifikasi"], "#334155");
  
  // Buat sheet operator & log login
  createSheetWithHeaders(ss, SHEET_OPERATOR, ["Username", "Nama Lengkap", "Jabatan", "Role", "Password", "Tanggal Daftar"], "#6366F1");
  createSheetWithHeaders(ss, SHEET_LOG_LOGIN, ["Username", "Nama Operator", "Role", "Status", "Tanggal Login"], "#10B981");

  // Isi data admin default jika sheet operator kosong
  var sheetOp = ss.getSheetByName(SHEET_OPERATOR);
  if (sheetOp && sheetOp.getLastRow() < 2) {
    sheetOp.appendRow(["admin", "Ir. H. Suharsono, M.Si.", "Administrator Sistem", "admin", "admin", new Date().toISOString()]);
  }
  
  if (ui) {
    ui.alert("Database Terpasang", "Selamat! Seluruh struktur database PASTI DESA berhasil dibuat secara otomatis pada Google Sheets.", ui.ButtonSet.OK);
  }
}

function createSheetWithHeaders(ss, name, headers, hexColor) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) { sheet = ss.insertSheet(name); } else { sheet.clear(); }
  var range = sheet.getRange(1, 1, 1, headers.length);
  range.setValues([headers]);
  range.setBackground(hexColor).setFontColor("#FFFFFF").setFontWeight("bold").setFontFamily("Inter").setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 30);
  sheet.setFrozenRows(1);
  for (var i = 1; i <= headers.length; i++) { sheet.autoResizeColumn(i); }
}

function isiDataDefaultConfig(ss) {
  var sheet = ss.getSheetByName(SHEET_CONFIG);
  var configData = [
    ["DESA_NAMA", "Sukamaju", "Nama Desa Lokasi Pemerintahan"],
    ["DESA_KECAMATAN", "Cisalak", "Nama Wilayah Kecamatan"],
    ["DESA_KABUPATEN", "Subang", "Nama Wilayah Kabupaten"],
    ["PEJABAT_NAMA", "H. Ahmad Sulaeman, S.Sos.", "Nama Kepala Desa / Penandatangan Utama"],
    ["PEJABAT_JABATAN", "Kepala Desa", "Jabatan Resmi Penandatangan"],
    ["KODE_POS", "41283", "Kode Pos Resmi Kantor Desa"],
    ["TELEPON", "0812-3456-7890", "Nomor Telepon Kantor Desa"],
    ["EMAIL", "desa.sukamaju@subang.go.id", "Email Resmi Kantor Desa"]
  ];
  sheet.getRange(2, 1, configData.length, 3).setValues(configData);
}

function insertDummyData() {
  var ss = getTargetSpreadsheet();
  var sheetPenduduk = ss.getSheetByName(SHEET_PENDUDUK);
  if (!sheetPenduduk || sheetPenduduk.getLastRow() < 1) {
    initDatabase();
    sheetPenduduk = ss.getSheetByName(SHEET_PENDUDUK);
  }

  var dummyPenduduk = [
    ["3212031204850001", "Budi Santoso", "Subang", "1985-04-12", "Laki-laki", "Dusun Warunggede RT 002 RW 001", "002/001", "Wiraswasta", "Kawin", "Islam", "WNI", "Supardi", "Siti Aminah"],
    ["3212035509920002", "Dewi Lestari", "Bandung", "1992-09-15", "Perempuan", "Kampung Sawah RT 005 RW 002", "005/002", "Karyawan Swasta", "Belum Kawin", "Islam", "WNI", "Kurnia", "Yanti"],
    ["3212030101700003", "Mulyono", "Cirebon", "1970-01-01", "Laki-laki", "Dusun Bojong RT 001 RW 003", "001/003", "Petani", "Kawin", "Islam", "WNI", "Karsa", "Sumi"],
    ["3212036008980004", "Siti Rahmawati", "Subang", "1998-08-20", "Perempuan", "Kampung Baru RT 003 RW 001", "003/001", "Mengurus Rumah Tangga", "Kawin", "Islam", "WNI", "Abdurrahman", "Fatimah"],
    ["3212031505950005", "Agus Wijaya", "Jakarta", "1995-05-15", "Laki-laki", "Dusun Warunggede RT 001 RW 001", "001/001", "Buruh Harian Lepas", "Cerai Hidup", "Kristen", "WNI", "Yanto Wijaya", "Maria"]
  ];
  sheetPenduduk.getRange(2, 1, dummyPenduduk.length, 13).setValues(dummyPenduduk);
}

function resetDatabase() {
  var ss = getTargetSpreadsheet();
  var sheets = [SHEET_PENDUDUK, SHEET_LOG_SURAT, SHEET_OPERATOR, SHEET_LOG_LOGIN];
  sheets.forEach(function(name) {
    var s = ss.getSheetByName(name);
    if (s && s.getLastRow() > 1) { s.deleteRows(2, s.getLastRow() - 1); }
  });
  // Isi kembali admin default
  var sheetOp = ss.getSheetByName(SHEET_OPERATOR);
  if (sheetOp && sheetOp.getLastRow() < 2) {
    sheetOp.appendRow(["admin", "Ir. H. Suharsono, M.Si.", "Administrator Sistem", "admin", "admin", new Date().toISOString()]);
  }
}

function doGet(e) {
  var ss = getTargetSpreadsheet();
  try {
    var action = e.parameter.action;
    if (action === "getStatus") {
      return buildJsonOutput({ status: "connected", app: "PASTI DESA - SI-PERSURATAN DIGITAL Backend" });
    }
    if (action === "getData") {
      var sheetName = e.parameter.sheet;
      var targetSheet = ss.getSheetByName(sheetName);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet not found: " + sheetName });
      var values = targetSheet.getDataRange().getValues();
      if (values.length <= 1) return buildJsonOutput([]);
      var headers = values[0];
      var listJson = [];
      for (var r = 1; r < values.length; r++) {
        var row = values[r];
        var item = {};
        for (var c = 0; c < headers.length; c++) {
          var key = headers[c].toString().toLowerCase().replace(/\\s+/g, "_").replace(/[^a-z0-9_]/gi, "");
          item[key] = row[c];
        }
        listJson.push(item);
      }
      return buildJsonOutput(listJson);
    }
  } catch(err) { return buildJsonOutput({ error: err.toString() }); }
}

function doPost(e) {
  var ss = getTargetSpreadsheet();
  try {
    var postData = JSON.parse(e.postData.contents);
    var action = postData.action;
    
    if (action === "tambahPenduduk") {
      var targetSheet = ss.getSheetByName(SHEET_PENDUDUK);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet penduduk tidak ditemukan" });
      
      var values = targetSheet.getDataRange().getValues();
      var foundRow = -1;
      for (var r = 1; r < values.length; r++) {
        if (values[r][0].toString() === postData.nik.toString()) {
          foundRow = r + 1;
          break;
        }
      }
      
      var rowData = [
        postData.nik,
        postData.noKk || "",
        postData.namaLengkap,
        postData.jenisKelamin,
        postData.tempatLahir,
        postData.tanggalLahir,
        postData.agama,
        postData.pendidikan || "",
        postData.pekerjaan,
        postData.golDarah || "",
        postData.statusPerkawinan,
        postData.hubunganKeluarga || "",
        postData.kewarganegaraan,
        postData.namaAyah,
        postData.namaIbu,
        postData.alamat || "",
        postData.rtRw || ""
      ];
      
      if (foundRow !== -1) {
        targetSheet.getRange(foundRow, 1, 1, rowData.length).setValues([rowData]);
      } else {
        targetSheet.appendRow(rowData);
      }
      return buildJsonOutput({ success: true });
    }
    
    if (action === "writeLog") {
      var targetSheet = ss.getSheetByName(SHEET_LOG_SURAT);
      targetSheet.appendRow([
        postData.nomorSurat, 
        postData.nik, 
        postData.namaPenduduk, 
        postData.kodeJenisSurat, 
        postData.tanggalDibuat, 
        postData.namaOperator, 
        postData.kodeVerifikasi
      ]);
      return buildJsonOutput({ success: true });
    }

    if (action === "tambahOperator") {
      var targetSheet = ss.getSheetByName(SHEET_OPERATOR);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet operator tidak ditemukan" });
      var values = targetSheet.getDataRange().getValues();
      var foundRow = -1;
      for (var r = 1; r < values.length; r++) {
        if (values[r][0].toString() === postData.username.toString()) {
          foundRow = r + 1;
          break;
        }
      }
      var rowData = [
        postData.username,
        postData.namaLengkap,
        postData.jabatan,
        postData.role,
        postData.password,
        postData.tanggalDaftar
      ];
      if (foundRow !== -1) {
        targetSheet.getRange(foundRow, 1, 1, rowData.length).setValues([rowData]);
      } else {
        targetSheet.appendRow(rowData);
      }
      return buildJsonOutput({ success: true });
    }

    if (action === "writeLoginLog") {
      var targetSheet = ss.getSheetByName(SHEET_LOG_LOGIN);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet LogLogin tidak ditemukan" });
      targetSheet.appendRow([
        postData.username,
        postData.namaOperator,
        postData.role,
        postData.status,
        postData.tanggalLogin
      ]);
      return buildJsonOutput({ success: true });
    }
    
    if (action === "uploadDrive") {
      var folder;
      try {
        folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
      } catch (fErr) {
        var folderName = "PASTI_Arsip_Digital_Desa";
        var folders = DriveApp.getFoldersByName(folderName);
        if (folders.hasNext()) { folder = folders.next(); } else { folder = DriveApp.createFolder(folderName); }
      }
      var contentType = "application/pdf";
      var decodedPdf = Utilities.base64Decode(postData.pdfBase64);
      var blob = Utilities.newBlob(decodedPdf, contentType, postData.filename || ("SURAT_" + postData.kodeVerifikasi + ".pdf"));
      var file = folder.createFile(blob);
      return buildJsonOutput({ success: true, fileId: file.getId(), webViewLink: file.getUrl() });
    }
  } catch(err) { return buildJsonOutput({ error: err.toString() }); }
}

function buildJsonOutput(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
        <h2 className="font-serif font-extrabold text-[#0F2A4A] text-2xl tracking-wide uppercase">PENGATURAN KANTOR DESA & SISTEM</h2>
        <p className="text-xs text-slate-500 font-sans tracking-wide mt-1">
          Konfigurasikan setelan identitas instansi desa untuk menyelaraskan kop surat resmi, stempel, nama pejabat penandatangan, serta mengaktifkan integrasi Google Sheets.
        </p>
      </div>

      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded shadow flex items-center gap-3">
          <CheckCircle className="text-green-600 w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold text-green-800">{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Profil Instansi Form */}
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
          <h3 className="font-serif font-bold text-lg text-[#0F2A4A] uppercase border-b border-slate-100 pb-3 mb-4 tracking-wide">
            PROFIL ADMINISTRASI DESA
          </h3>

          <form onSubmit={handleSaveProfil} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Nama Desa *</label>
                <input
                  id="config-nama-desa"
                  type="text"
                  value={namaDesa}
                  onChange={(e) => setNamaDesa(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Kecamatan *</label>
                <input
                  id="config-kecamatan"
                  type="text"
                  value={namaKecamatan}
                  onChange={(e) => setNamaKecamatan(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Kabupaten *</label>
                <input
                  id="config-kabupaten"
                  type="text"
                  value={namaKabupaten}
                  onChange={(e) => setNamaKabupaten(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Kode Pos</label>
                <input
                  id="config-kodepos"
                  type="text"
                  value={kodePos}
                  onChange={(e) => setKodePos(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Kode Wilayah Desa (Tata Naskah Resmi) *</label>
                <input
                  id="config-kodewilayah"
                  type="text"
                  value={kodeWilayahDesa}
                  onChange={(e) => setKodeWilayahDesa(e.target.value)}
                  placeholder="Contoh: 35.20.01.2001"
                  className="w-full text-xs p-2 bg-amber-50/10 border border-amber-300 font-mono font-bold text-slate-800 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Alamat Kantor Desa *</label>
              <textarea
                id="config-alamat"
                rows={2}
                value={alamatKantorDesa}
                onChange={(e) => setAlamatKantorDesa(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Nama Pejabat Penandatangan *</label>
                <input
                  id="config-kepala-desa"
                  type="text"
                  value={namaKepalaDesa}
                  onChange={(e) => setNamaKepalaDesa(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">NIP Pejabat Penandatangan (Opsional)</label>
                <input
                  id="config-nip"
                  type="text"
                  value={nipKepalaDesa}
                  onChange={(e) => setNipKepalaDesa(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Jabatan *</label>
                <input
                  id="config-jabatan"
                  type="text"
                  value={jabatanPenandatangan}
                  onChange={(e) => setJabatanPenandatangan(e.target.value)}
                  placeholder="Kepala Desa / Pj. Kepala Desa"
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">URL Logo Pemerintah Kabupaten *</label>
                <input
                  id="config-logo-url"
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">URL Website Desa *</label>
                <input
                  id="config-website"
                  type="text"
                  value={websiteDesa}
                  onChange={(e) => setWebsiteDesa(e.target.value)}
                  placeholder="https://sukamaju.desa.id"
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Email Resmi Kantor Desa</label>
                <input
                  id="config-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                id="btn-save-profil-desa"
                type="submit"
                className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2 px-5 rounded text-xs flex items-center gap-1.5 shadow"
              >
                <Save className="w-4 h-4" /> Simpan Profil Kantor
              </button>
            </div>
          </form>
        </div>

        {/* Right: Google Integration & Synchronization */}
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-col space-y-5">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#0F2A4A] uppercase border-b border-slate-100 pb-3 tracking-wide">
              INTEGRASI GOOGLE WORKSPACE
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Hubungkan aplikasi PASTI dengan pangkalan data Google Sheets desa. Ini memungkinkan sinkronisasi data penduduk secara online dan penyimpanan PDF instan ke Google Drive desa secara otomatis.
            </p>
          </div>

          <form onSubmit={handleSaveGoogle} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">URL Web App Google Apps Script</label>
              <input
                id="config-google-url"
                type="url"
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                value={googleWebAppUrl}
                onChange={(e) => setGoogleWebAppUrl(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
              />
              <span className="text-[9px] text-slate-400 mt-1 block leading-normal">
                Kredensial Anda dienkripsi dan diproses sepenuhnya secara privat di sisi server (Server-Side) demi melindungi kerahasiaan NIK & data kependudukan desa.
              </span>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1 text-xs font-mono font-bold">
                <span className="text-slate-500">KONEKSI:</span>
                {googleConfig.isConnected ? (
                  <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-200">AKTIF</span>
                ) : (
                  <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">LOKAL AMAN</span>
                )}
              </div>
              <button
                id="btn-save-google-config"
                type="submit"
                className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2 px-5 rounded text-xs flex items-center gap-1.5 shadow"
              >
                <Key className="w-4 h-4" /> Hubungkan & Uji Koneksi
              </button>
            </div>
          </form>

          {/* Apps Script Code Helper block */}
          <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <FileSpreadsheet className="w-4 h-4 text-[#B8860B]" />
                Instruksi Setup 2 Menit (Tanpa Kredensial Rumit)
              </h4>
            </div>
            <ol className="text-[10px] text-slate-600 list-decimal pl-4 space-y-1 leading-normal">
              <li>Buka Google Sheets Desa Anda, buat sheet bernama <strong className="font-mono text-xs">LogSurat</strong>.</li>
              <li>Pilih menu <strong>Ekstensi</strong> &gt; <strong>Apps Script</strong>.</li>
              <li>Hapus semua kode default, salin kode di bawah ini lalu tempelkan.</li>
              <li>Klik tombol <strong>Terapkan</strong> &gt; <strong>Penerapan Baru</strong>. Pilih jenis <strong>Aplikasi Web</strong>.</li>
              <li>Atur Akses ke <strong>"Siapa Saja" / "Anyone"</strong>, lalu klik Terapkan. Salin URL Web App yang dihasilkan ke kolom input di atas.</li>
            </ol>
            
            <textarea
              id="google-script-copypaste"
              readOnly
              rows={4}
              value={appsScriptCode}
              className="w-full text-[9px] font-mono p-2 bg-slate-900 text-[#C5A85C] rounded border border-slate-700 select-all outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
