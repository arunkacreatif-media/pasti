/**
 * =========================================================================================
 *                         PASTI DESA - GOOGLE APPS SCRIPT ENGINE
 *               Sistem Tata Kelola Administrasi & Persuratan Digital Desa
 * =========================================================================================
 * 
 * Nama Aplikasi : PASTI DESA (Si-Persuratan Digital)
 * Peran          : Senior Fullstack Developer + UI/UX Designer + Analis Sistem Pemerintahan Indonesia
 * Deskripsi      : Backend engine untuk mengelola database penduduk, log penerbitan surat, 
 *                  arsip dokumen digital, serta konfigurasi kantor desa berbasis Google Sheets.
 * 
 * PETUNJUK DEPLOYMENT:
 * 1. Buka Google Spreadsheet target Anda.
 * 2. Klik menu "Ekstensi" -> "Apps Script".
 * 3. Hapus semua kode bawaan, lalu paste seluruh kode di file ini.
 * 4. Sesuaikan SPREADSHEET_ID & DRIVE_FOLDER_ID di bawah ini (jika diperlukan).
 * 5. Klik ikon "Simpan" (Floppy Disk).
 * 6. Jalankan fungsi "initDatabase" sekali untuk membuat lembar kerja (Sheets) secara otomatis.
 * 7. Klik "Terapkan" (Deploy) -> "Terapkan Baru" (New Deployment).
 * 8. Pilih Jenis Terapkan: "Aplikasi Web" (Web App).
 * 9. Konfigurasi: 
 *    - Jalankan sebagai: "Saya" (Me)
 *    - Yang memiliki akses: "Siapa saja" (Anyone)
 * 10. Klik "Terapkan", setujui izin akses (Authorize Access), lalu salin URL Aplikasi Web yang diberikan.
 */

// ==========================================
// KONFIGURASI INTEGRASI UTAMA
// ==========================================
var SPREADSHEET_ID  = "1QbyKcJ8tQ_pjzjTsgw95q9CHU__cD1nPBqzxkV5alJs";
var DRIVE_FOLDER_ID = "15hg2PKmTJquMzD6T2Ht2RhOQMEF257uc";

// Nama Lembar Kerja Database (Sheets)
var SHEET_CONFIG    = "PASTI_PENGATURAN";
var SHEET_PENDUDUK  = "PASTI_PENDUDUK";
var SHEET_LOG_SURAT = "LogSurat"; // Log histori penerbitan surat digital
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
 * Trigger Otomatis: Membuat menu khusus "🛡️ PASTI DESA" di Google Sheets UI
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  if (ui) {
    ui.createMenu("🛡️ PASTI DESA")
      .addItem("⚙️ Inisialisasi Database (Auto-Generate)", "initDatabase")
      .addItem("📊 Isi Data Dummy Penduduk", "insertDummyData")
      .addSeparator()
      .addItem("🔍 Bersihkan Database (Reset)", "resetDatabase")
      .addToUi();
  }
}

/**
 * 1. INISIALISASI DATABASE & STRUKTUR TABEL
 */
function initDatabase() {
  var ss = getTargetSpreadsheet();
  var ui = SpreadsheetApp.getUi();
  
  // Buat sheet konfigurasi
  createSheetWithHeaders(ss, SHEET_CONFIG, ["Parameter Kunci", "Nilai Konfigurasi", "Keterangan Deskriptif"], "#1E293B");
  isiDataDefaultConfig(ss);
  
  // Buat sheet kependudukan & log surat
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

/**
 * Helper: Membuat sheet baru dengan header terformat rapi
 */
function createSheetWithHeaders(ss, name, headers, hexColor) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) { 
    sheet = ss.insertSheet(name); 
  } else { 
    sheet.clear(); 
  }
  var range = sheet.getRange(1, 1, 1, headers.length);
  range.setValues([headers]);
  range.setBackground(hexColor)
       .setFontColor("#FFFFFF")
       .setFontWeight("bold")
       .setFontFamily("Inter")
       .setHorizontalAlignment("center")
       .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 30);
  sheet.setFrozenRows(1);
  for (var i = 1; i <= headers.length; i++) { 
    sheet.autoResizeColumn(i); 
  }
}

/**
 * Menuliskan data profil kantor desa default ke tabel pengaturan
 */
function isiDataDefaultConfig(ss) {
  var sheet = ss.getSheetByName(SHEET_CONFIG);
  if (!sheet) return;
  var configData = [
    ["DESA_NAMA", "Sukamaju", "Nama Desa Lokasi Pemerintahan"],
    ["DESA_KECAMATAN", "Cisalak", "Nama Wilayah Kecamatan"],
    ["DESA_KABUPATEN", "Subang", "Nama Wilayah Kabupaten"],
    ["PEJABAT_NAMA", "H. Ahmad Sulaeman, S.Sos.", "Nama Kepala Desa / Penandatangan Utama"],
    ["PEJABAT_JABATAN", "Kepala Desa", "Jabatan Resmi Penandatangan"],
    ["PEJABAT_NIP", "197405122002121003", "NIP Pejabat Penandatangan"],
    ["KODE_POS", "41283", "Kode Pos Resmi Kantor Desa"],
    ["TELEPON", "0812-3456-7890", "Nomor Telepon Kantor Desa"],
    ["EMAIL", "desa.sukamaju@subang.go.id", "Email Resmi Kantor Desa"],
    ["ALAMAT_KANTOR", "Jl. Raya Sukamaju No. 12, Desa Sukamaju, Kec. Cisalak, Kab. Subang", "Alamat Lengkap Kantor Desa"],
    ["LOGO_URL", "https://upload.wikimedia.org/wikipedia/commons/e/ee/Lambang_Kabupaten_Subang.png", "URL Logo Instansi Pemkab"]
  ];
  sheet.getRange(2, 1, configData.length, 3).setValues(configData);
}

/**
 * Pengisian Data Penduduk Awal (Dummy Seeding) untuk keperluan demonstrasi & uji coba
 */
function insertDummyData() {
  var ss = getTargetSpreadsheet();
  var sheetPenduduk = ss.getSheetByName(SHEET_PENDUDUK);
  if (!sheetPenduduk || sheetPenduduk.getLastRow() < 2) {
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

/**
 * Mereset database (menghapus baris data, menyisakan baris header)
 */
function resetDatabase() {
  var ss = getTargetSpreadsheet();
  var sheets = [SHEET_PENDUDUK, SHEET_LOG_SURAT, SHEET_OPERATOR, SHEET_LOG_LOGIN];
  sheets.forEach(function(name) {
    var s = ss.getSheetByName(name);
    if (s && s.getLastRow() > 1) { 
      s.deleteRows(2, s.getLastRow() - 1); 
    }
  });
  // Isi kembali admin default
  var sheetOp = ss.getSheetByName(SHEET_OPERATOR);
  if (sheetOp && sheetOp.getLastRow() < 2) {
    sheetOp.appendRow(["admin", "Ir. H. Suharsono, M.Si.", "Administrator Sistem", "admin", "admin", new Date().toISOString()]);
  }
}

/**
 * Handle HTTP GET Request
 */
function doGet(e) {
  var ss = getTargetSpreadsheet();
  try {
    var action = e.parameter.action;
    
    // Cek konektivitas backend
    if (action === "getStatus") {
      return buildJsonOutput({ 
        status: "connected", 
        app: "PASTI DESA - SI-PERSURATAN DIGITAL Backend" 
      });
    }
    
    // Membaca data dari tabel tertentu (misal: PASTI_PENDUDUK)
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
          var key = headers[c].toString().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/gi, "");
          item[key] = row[c];
        }
        listJson.push(item);
      }
      return buildJsonOutput(listJson);
    }
    
    return buildJsonOutput({ error: "Action GET tidak dikenali" });
  } catch(err) { 
    return buildJsonOutput({ error: err.toString() }); 
  }
}

/**
 * Handle HTTP POST Request
 */
function doPost(e) {
  var ss = getTargetSpreadsheet();
  try {
    var postData = JSON.parse(e.postData.contents);
    var action = postData.action;
    
    // Simpan/Perbarui Data Penduduk
    if (action === "tambahPenduduk") {
      var targetSheet = ss.getSheetByName(SHEET_PENDUDUK);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet penduduk tidak ditemukan" });
      
      var values = targetSheet.getDataRange().getValues();
      var foundRow = -1;
      
      // Cari apakah NIK sudah terdaftar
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
        // Update baris lama jika ditemukan NIK yang sama
        targetSheet.getRange(foundRow, 1, 1, rowData.length).setValues([rowData]);
      } else {
        // Append baris baru jika NIK belum ada
        targetSheet.appendRow(rowData);
      }
      return buildJsonOutput({ success: true });
    }
    
    // Simpan/Perbarui Konfigurasi Administrasi Desa
    if (action === "updateConfig") {
      var targetSheet = ss.getSheetByName(SHEET_CONFIG);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet config tidak ditemukan: " + SHEET_CONFIG });
      
      var values = targetSheet.getDataRange().getValues();
      var keysToUpdate = postData.config || {};
      
      for (var key in keysToUpdate) {
        var val = keysToUpdate[key].toString();
        var found = false;
        for (var r = 1; r < values.length; r++) {
          if (values[r][0].toString() === key) {
            targetSheet.getRange(r + 1, 2).setValue(val);
            found = true;
            break;
          }
        }
        if (!found) {
          targetSheet.appendRow([key, val, "Diperbarui via Sistem"]);
        }
      }
      return buildJsonOutput({ success: true });
    }
    
    // Tulis Log Pembuatan Surat Resmi
    if (action === "writeLog") {
      var targetSheet = ss.getSheetByName(SHEET_LOG_SURAT);
      if (!targetSheet) return buildJsonOutput({ error: "Sheet LogSurat tidak ditemukan" });
      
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

    // Tambah/Update Akun Operator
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

    // Tulis Log Login Operator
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
    
    // Simpan File PDF hasil cetak ke Google Drive Folder
    if (action === "uploadDrive") {
      var folder;
      try {
        folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
      } catch (fErr) {
        var folderName = "PASTI_Arsip_Digital_Desa";
        var folders = DriveApp.getFoldersByName(folderName);
        if (folders.hasNext()) { 
          folder = folders.next(); 
        } else { 
          folder = DriveApp.createFolder(folderName); 
        }
      }
      
      var blob;
      if (postData.htmlContent) {
        var htmlOutput = HtmlService.createHtmlOutput(postData.htmlContent);
        blob = htmlOutput.getAs("application/pdf").setName(postData.filename || ("SURAT_" + postData.kodeVerifikasi + ".pdf"));
      } else {
        var decodedPdf = Utilities.base64Decode(postData.pdfBase64);
        var contentType = "application/pdf";
        blob = Utilities.newBlob(decodedPdf, contentType, postData.filename || ("SURAT_" + postData.kodeVerifikasi + ".pdf"));
      }
      
      var file = folder.createFile(blob);
      return buildJsonOutput({ 
        success: true, 
        fileId: file.getId(), 
        webViewLink: file.getUrl() 
      });
    }
    
    return buildJsonOutput({ error: "Action POST tidak dikenali" });
  } catch(err) { 
    return buildJsonOutput({ error: err.toString() }); 
  }
}

/**
 * Helper: Mengembalikan text output JSON berformat aman untuk Cross-Origin Resource Sharing (CORS)
 */
function buildJsonOutput(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
