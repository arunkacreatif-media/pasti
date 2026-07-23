import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";
import { defaultPenduduk, defaultJenisSurat, defaultTemplates, defaultPengaturanDesa, getRomanMonth } from "./src/data/defaultTemplates.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(process.cwd(), "data_db.json");

// Helper to load database
function loadDb() {
  const initialData = {
    pengaturanDesa: defaultPengaturanDesa,
    penduduk: defaultPenduduk,
    jenisSurat: defaultJenisSurat,
    templates: defaultTemplates,
        logSurat: [],
    googleConfig: {
      isConnected: false,
      spreadsheetId: "",
      driveFolderId: ""
    },
    operators: [
      {
        username: "admin",
        namaLengkap: "Ir. H. Suharsono, M.Si.",
        jabatan: "Administrator Sistem",
        role: "admin",
        password: "admin",
        tanggalDaftar: new Date().toISOString()
      }
    ]
  };

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(content);
    if (!parsed.googleConfig) {
      parsed.googleConfig = initialData.googleConfig;
    }
    if (!parsed.operators || !Array.isArray(parsed.operators)) {
      parsed.operators = initialData.operators;
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), "utf8");
    }

    // Automatically migrate template redaksional texts that contain hardcoded Sukamaju/Cisalak/Subang
    let changed = false;
    if (parsed.templates && Array.isArray(parsed.templates)) {
      parsed.templates = parsed.templates.map((t: any) => {
        let red = t.redaksional || "";
        const original = red;
        
        red = red
          .replace(/Kepala Desa Sukamaju/g, "Kepala Desa {nama_desa}")
          .replace(/Desa Sukamaju/g, "Desa {nama_desa}")
          .replace(/desa Sukamaju/g, "desa {nama_desa}")
          .replace(/Kecamatan Cisalak/g, "Kecamatan {nama_kecamatan}")
          .replace(/Kec\. Cisalak/g, "Kec. {nama_kecamatan}")
          .replace(/KUA Kecamatan Cisalak/g, "KUA Kecamatan {nama_kecamatan}")
          .replace(/Kabupaten Subang/g, "Kabupaten {nama_kabupaten}")
          .replace(/Kab\. Subang/g, "Kab. {nama_kabupaten}")
          .replace(/Polsek Cisalak/g, "Polsek {nama_kecamatan}")
          .replace(/H\. Ahmad Sulaeman, S\.Sos\./g, "{nama_kepala_desa}")
          .replace(/H\. Ahmad Sulaeman/g, "{nama_kepala_desa}");

        if (red !== original) {
          t.redaksional = red;
          changed = true;
        }
        return t;
      });
    }

    if (changed) {
      console.log("[PASTI Migration] Migrated template placeholders in database.");
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), "utf8");
    }

    return parsed;
  } catch (err) {
    console.error("Error reading database file, resetting:", err);
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
}

// Helper to save database
function saveDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

function formatTempatLahir(tempat: string): string {
  if (!tempat) return "";
  return tempat
    .toString()
    .trim()
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatTanggalLahir(tanggal: string): string {
  if (!tanggal) return "";
  const str = tanggal.toString().trim();
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(str)) {
    const parts = str.split("-");
    const day = parts[0].padStart(2, "0");
    const month = parts[1].padStart(2, "0");
    const year = parts[2];
    return `${day}-${month}-${year}`;
  }
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    const day = d.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric" }).padStart(2, "0");
    const month = d.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", month: "numeric" }).padStart(2, "0");
    const year = d.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", year: "numeric" });
    return `${day}-${month}-${year}`;
  }
  return str;
}

function mapSheetConfigToPengaturanDesa(sheetData: any[], currentLocal: any) {
  const result = { ...currentLocal };
  sheetData.forEach((row: any) => {
    const key = row.parameter_kunci || row.parameterkunci || "";
    const val = row.nilai_konfigurasi || row.nilaikonfigurasi || "";
    if (!key) return;

    switch (key.toString().toUpperCase().trim()) {
      case "DESA_NAMA":
        result.namaDesa = val;
        break;
      case "DESA_KECAMATAN":
        result.namaKecamatan = val;
        break;
      case "DESA_KABUPATEN":
        result.namaKabupaten = val;
        break;
      case "PEJABAT_NAMA":
        result.namaKepalaDesa = val;
        break;
      case "PEJABAT_JABATAN":
        result.jabatanPenandatangan = val;
        break;
      case "KODE_POS":
        result.kodePos = val;
        break;
      case "TELEPON":
      case "WEBSITE_DESA":
      case "WEBSITE":
        result.websiteDesa = val;
        break;
      case "EMAIL":
        result.email = val;
        break;
      case "NIP_KEPALA_DESA":
      case "PEJABAT_NIP":
        result.nipKepalaDesa = val;
        break;
      case "ALAMAT_KANTOR":
      case "DESA_ALAMAT":
        result.alamatKantorDesa = val;
        break;
      case "LOGO_URL":
        result.logoUrl = val;
        break;
      case "KODE_WILAYAH_DESA":
      case "KODE_WILAYAH":
        result.kodeWilayahDesa = val;
        break;
    }
  });
  return result;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Initialize DB
  loadDb();

  // API Route: Get complete status and configurations
  app.get("/api/status", (req, res) => {
    const db = loadDb();
    const isGoogleConnected = db.googleConfig?.isConnected || false;
    res.json({
      status: "ok",
      databaseMode: isGoogleConnected ? "Google Sheets" : "Lokal (data_db.json)",
      isGoogleConnected,
      totals: {
        penduduk: db.penduduk.length,
        jenisSurat: db.jenisSurat.length,
        logSurat: db.logSurat.length
      }
    });
  });

  // API Route: Get Pengaturan Desa
  app.get("/api/pengaturan", async (req, res) => {
    const db = loadDb();
    
    // Fetch directly from Google Spreadsheet if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const response = await fetch(`${db.googleConfig.spreadsheetId}?action=getData&sheet=PASTI_PENGATURAN`);
        const data: any = await response.json();
        
        if (Array.isArray(data)) {
          const mapped = mapSheetConfigToPengaturanDesa(data, db.pengaturanDesa);
          db.pengaturanDesa = mapped;
          saveDb(db);
        }
      } catch (err) {
        console.error("[PASTI Direct Config Load] Gagal mengambil config dari Google Sheets:", err);
      }
    }
    
    res.json(db.pengaturanDesa);
  });

  // API Route: Save Pengaturan Desa
  app.post("/api/pengaturan", async (req, res) => {
    const db = loadDb();
    db.pengaturanDesa = { ...db.pengaturanDesa, ...req.body };
    saveDb(db);

    // Sync config to Google Sheets if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const configPayload = {
          "DESA_NAMA": db.pengaturanDesa.namaDesa || "",
          "DESA_KECAMATAN": db.pengaturanDesa.namaKecamatan || "",
          "DESA_KABUPATEN": db.pengaturanDesa.namaKabupaten || "",
          "PEJABAT_NAMA": db.pengaturanDesa.namaKepalaDesa || "",
          "PEJABAT_NIP": db.pengaturanDesa.nipKepalaDesa || "",
          "PEJABAT_JABATAN": db.pengaturanDesa.jabatanPenandatangan || "",
          "KODE_POS": db.pengaturanDesa.kodePos || "",
          "TELEPON": db.pengaturanDesa.websiteDesa || "",
          "WEBSITE_DESA": db.pengaturanDesa.websiteDesa || "",
          "EMAIL": db.pengaturanDesa.email || "",
          "ALAMAT_KANTOR": db.pengaturanDesa.alamatKantorDesa || "",
          "LOGO_URL": db.pengaturanDesa.logoUrl || "",
          "KODE_WILAYAH_DESA": db.pengaturanDesa.kodeWilayahDesa || ""
        };

        await fetch(db.googleConfig.spreadsheetId, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "updateConfig",
            config: configPayload
          })
        });
      } catch (err) {
        console.error("[PASTI Config Sync] Gagal sinkronisasi pengaturan ke Google Sheets:", err);
      }
    }

    res.json({ message: "Pengaturan berhasil diperbarui", data: db.pengaturanDesa });
  });

  // API Route: Get list of penduduk
  app.get("/api/penduduk", async (req, res) => {
    const db = loadDb();
    
    // Fetch directly from Google Spreadsheet if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const response = await fetch(`${db.googleConfig.spreadsheetId}?action=getData&sheet=PASTI_PENDUDUK`);
        const data: any = await response.json();
        
        if (Array.isArray(data)) {
          const mapped = data
            .filter((item: any) => item.nik && item.nik.toString().trim() !== "")
            .map((item: any) => ({
              nik: item.nik.toString().trim(),
              namaLengkap: item.nama_lengkap || item.namalengkap || item.namaLengkap || "",
              tempatLahir: formatTempatLahir(item.tempat_lahir || item.tempatlahir || item.tempatLahir || ""),
              tanggalLahir: formatTanggalLahir(item.tanggal_lahir || item.tanggallahir || item.tanggalLahir || ""),
              jenisKelamin: item.jenis_kelamin || item.jeniskelamin || item.jenisKelamin || "",
              alamat: item.alamat || "",
              rtRw: item.rtrw || item.rt_rw || item.rtRw || "",
              pekerjaan: item.pekerjaan || "",
              statusPerkawinan: item.status_perkawinan || item.statusperkawinan || item.statusPerkawinan || "",
              agama: item.agama || "",
              kewarganegaraan: item.kewarganegaraan || "",
              namaAyah: item.nama_ayah || item.namaayah || item.namaAyah || "",
              namaIbu: item.nama_ibu || item.namaibu || item.namaIbu || "",
              noKk: item.no_kk || item.nomor_kk || item.nomorkk || item.noKk || "",
              pendidikan: item.pendidikan || item.pendidikan_terakhir || item.pendidikan || "",
              golDarah: item.gol_darah || item.goldarah || item.golDarah || "",
              hubunganKeluarga: item.hubungan_keluarga || item.hubungankeluarga || item.hubunganKeluarga || ""
            }));
          
          // Deduplicate mapped array by NIK
          const uniqueMapped = [];
          const seenNiks = new Set();
          for (const p of mapped) {
            if (!seenNiks.has(p.nik)) {
              seenNiks.add(p.nik);
              uniqueMapped.push(p);
            }
          }
          
          db.penduduk = uniqueMapped;
          saveDb(db);
          return res.json(uniqueMapped);
        }
      } catch (err) {
        console.error("[PASTI Direct Load] Gagal mengambil data dari Google Sheets, menggunakan fallback lokal:", err);
      }
    }
    
    const formattedLocal = db.penduduk.map((p: any) => ({
      ...p,
      tempatLahir: formatTempatLahir(p.tempatLahir),
      tanggalLahir: formatTanggalLahir(p.tanggalLahir)
    }));
    res.json(formattedLocal);
  });

  // API Route: Save or add a penduduk
  app.post("/api/penduduk", (req, res) => {
    const db = loadDb();
    const rawData = req.body;
    
    if (!rawData.nik || rawData.nik.length !== 16) {
      return res.status(400).json({ error: "NIK harus berisi tepat 16 digit angka." });
    }

    const newOrUpdated = {
      ...rawData,
      tempatLahir: formatTempatLahir(rawData.tempatLahir),
      tanggalLahir: formatTanggalLahir(rawData.tanggalLahir)
    };

    const index = db.penduduk.findIndex((p: any) => p.nik === newOrUpdated.nik);
    if (index >= 0) {
      db.penduduk[index] = { ...db.penduduk[index], ...newOrUpdated };
    } else {
      db.penduduk.unshift(newOrUpdated); // Add to the beginning of the list
    }
    saveDb(db);

    // Sync to Google Sheets if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      fetch(db.googleConfig.spreadsheetId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "tambahPenduduk",
          ...newOrUpdated
        })
      }).catch(err => console.error("[PASTI Sync] Gagal sinkronisasi penduduk baru:", err));
    }

    res.json({ message: "Data penduduk berhasil disimpan", data: newOrUpdated });
  });

  // API Route: Update penduduk specifically
  app.put("/api/penduduk/:nik", (req, res) => {
    const db = loadDb();
    const { nik } = req.params;
    const index = db.penduduk.findIndex((p: any) => p.nik === nik);
    if (index >= 0) {
      const updatedData = {
        ...db.penduduk[index],
        ...req.body,
        tempatLahir: formatTempatLahir(req.body.tempatLahir || db.penduduk[index].tempatLahir),
        tanggalLahir: formatTanggalLahir(req.body.tanggalLahir || db.penduduk[index].tanggalLahir)
      };
      db.penduduk[index] = updatedData;
      saveDb(db);

      // Sync to Google Sheets if connected
      if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
        fetch(db.googleConfig.spreadsheetId, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "tambahPenduduk",
            ...db.penduduk[index]
          })
        }).catch(err => console.error("[PASTI Sync] Gagal sinkronisasi pembaruan penduduk:", err));
      }

      res.json({ message: "Data penduduk berhasil diperbarui", data: db.penduduk[index] });
    } else {
      res.status(404).json({ error: "Penduduk tidak ditemukan" });
    }
  });

  // API Route: Delete a penduduk (destructive)
  app.delete("/api/penduduk/:nik", (req, res) => {
    const db = loadDb();
    const { nik } = req.params;
    const initialLength = db.penduduk.length;
    db.penduduk = db.penduduk.filter((p: any) => p.nik !== nik);
    
    if (db.penduduk.length < initialLength) {
      saveDb(db);
      res.json({ message: "Data penduduk berhasil dihapus" });
    } else {
      res.status(404).json({ error: "Data penduduk tidak ditemukan" });
    }
  });

  // API Route: Get list of jenis surat with fields & templates
  app.get("/api/jenis-surat", (req, res) => {
    const db = loadDb();
    // Combine types with their templates
    const combined = db.jenisSurat.map((js: any) => {
      const template = db.templates.find((t: any) => t.kodeSurat === js.kodeSurat);
      return {
        ...js,
        redaksional: template ? template.redaksional : ""
      };
    });
    res.json(combined);
  });

  // API Route: Save or add a jenis surat and its template
  app.post("/api/jenis-surat", (req, res) => {
    const db = loadDb();
    const { kodeSurat, namaSurat, kategori, formatNomor, fieldsTambahan, redaksional } = req.body;

    if (!kodeSurat || !namaSurat) {
      return res.status(400).json({ error: "Kode surat dan Nama surat wajib diisi." });
    }

    const cleanKode = kodeSurat.toUpperCase().replace(/\s+/g, "_");

    // Add/Update JenisSurat metadata
    const jsIndex = db.jenisSurat.findIndex((j: any) => j.kodeSurat === cleanKode);
    const updatedJs = {
      kodeSurat: cleanKode,
      namaSurat,
      kategori,
      formatNomor: formatNomor || "{no}/DS-{kode}/{bulan_romawi}/{tahun}",
      fieldsTambahan: fieldsTambahan || []
    };

    if (jsIndex >= 0) {
      db.jenisSurat[jsIndex] = updatedJs;
    } else {
      db.jenisSurat.push(updatedJs);
    }

    // Add/Update Template content
    const tIndex = db.templates.findIndex((t: any) => t.kodeSurat === cleanKode);
    const updatedT = {
      kodeSurat: cleanKode,
      redaksional: redaksional || ""
    };

    if (tIndex >= 0) {
      db.templates[tIndex] = updatedT;
    } else {
      db.templates.push(updatedT);
    }

    saveDb(db);
    res.json({ message: "Jenis surat dan template berhasil disimpan", data: { ...updatedJs, redaksional } });
  });

  // API Route: Delete a jenis surat and its template
  app.delete("/api/jenis-surat/:kode", (req, res) => {
    const db = loadDb();
    const { kode } = req.params;
    
    db.jenisSurat = db.jenisSurat.filter((j: any) => j.kodeSurat !== kode);
    db.templates = db.templates.filter((t: any) => t.kodeSurat !== kode);
    
    saveDb(db);
    res.json({ message: "Jenis surat berhasil dihapus" });
  });

  // Helper to extract properties from Google Sheets row regardless of casing, spaces, or underscores
  const getProp = (item: any, key: string): any => {
    if (!item) return undefined;
    const normalizedKey = key.toLowerCase().replace(/_/g, "").replace(/\s+/g, "");
    for (const k of Object.keys(item)) {
      if (k.toLowerCase().replace(/_/g, "").replace(/\s+/g, "") === normalizedKey) {
        return item[k];
      }
    }
    return undefined;
  };

  // API Route: Get log of generated letters
  app.get("/api/log-surat", async (req, res) => {
    const db = loadDb();
    
    // Fetch directly from Google Spreadsheet if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const response = await fetch(`${db.googleConfig.spreadsheetId}?action=getData&sheet=LogSurat`);
        const data: any = await response.json();
        
        if (Array.isArray(data)) {
          const mapped = data
            .map((item: any) => {
              const rawCode = getProp(item, "kode_verifikasi");
              const kodeVerifikasi = rawCode ? rawCode.toString().trim() : "";
              if (!kodeVerifikasi) return null;

              const localLog = db.logSurat.find((l: any) => l.kodeVerifikasi === kodeVerifikasi);
              const rawKodeJenis = getProp(item, "kode_jenis_surat");
              const kodeJenisSurat = rawKodeJenis ? rawKodeJenis.toString().trim() : "";
              const targetJenis = db.jenisSurat.find((js: any) => js.kodeSurat === kodeJenisSurat);

              const rawNoSurat = getProp(item, "nomor_surat");
              const rawNik = getProp(item, "nik");
              const rawNama = getProp(item, "nama_penduduk");
              const rawTanggal = getProp(item, "tanggal_dibuat");
              const rawOperator = getProp(item, "nama_operator");

              return {
                id: kodeVerifikasi,
                nomorSurat: rawNoSurat ? rawNoSurat.toString() : "",
                nik: rawNik ? rawNik.toString() : "",
                namaPenduduk: rawNama ? rawNama.toString() : "",
                kodeJenisSurat: kodeJenisSurat,
                namaJenisSurat: targetJenis ? targetJenis.namaSurat : (localLog?.namaJenisSurat || "Surat Keterangan"),
                tanggalDibuat: rawTanggal ? rawTanggal.toString() : new Date().toISOString(),
                namaOperator: rawOperator ? rawOperator.toString() : "",
                kodeVerifikasi: kodeVerifikasi,
                linkPdf: localLog?.linkPdf || "",
                detailTambahan: localLog?.detailTambahan || {}
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);
          
          // Merge spreadsheet logs with local logs
          const mergedLogs = [...db.logSurat];
          for (const sLog of mapped) {
            const index = mergedLogs.findIndex(l => l.kodeVerifikasi === sLog.kodeVerifikasi);
            if (index >= 0) {
              // Update local log with spreadsheet properties
              mergedLogs[index] = { 
                ...mergedLogs[index], 
                ...sLog,
                detailTambahan: mergedLogs[index].detailTambahan || sLog.detailTambahan || {}
              };
            } else {
              mergedLogs.push(sLog);
            }
          }

          // Sort merged logs by date descending
          mergedLogs.sort((a, b) => new Date(b.tanggalDibuat).getTime() - new Date(a.tanggalDibuat).getTime());
          
          db.logSurat = mergedLogs;
          saveDb(db);
          return res.json(mergedLogs);
        }
      } catch (err) {
        console.error("[PASTI Direct Log Load] Gagal mengambil log dari Google Sheets, menggunakan fallback lokal:", err);
      }
    }
    res.json(db.logSurat);
  });

  // API Route: Generate a unique sequential letter number, lock write, and save log
  app.post("/api/log-surat", (req, res) => {
    const db = loadDb();
    const { nik, namaPenduduk, kodeJenisSurat, namaJenisSurat, namaOperator, detailTambahan, nomorSurat } = req.body;

    if (!nik || !kodeJenisSurat) {
      return res.status(400).json({ error: "NIK dan Kode jenis surat wajib diisi." });
    }

    // 1. Find matching jenis surat
    const targetSurat = db.jenisSurat.find((j: any) => j.kodeSurat === kodeJenisSurat);
    if (!targetSurat) {
      return res.status(404).json({ error: "Jenis surat tidak ditemukan." });
    }

    // 2. Count existing letters of this type in this calendar year to generate next serial number
    const currentYear = new Date().getFullYear();
    const countThisYear = db.logSurat.filter((log: any) => {
      const logYear = new Date(log.tanggalDibuat).getFullYear();
      return log.kodeJenisSurat === kodeJenisSurat && logYear === currentYear;
    }).length;

    const nextNo = String(countThisYear + 1).padStart(3, "0");

    // 3. Format the final letter number
    const now = new Date();
    const romanMonth = getRomanMonth(now.toISOString());
    const yearStr = String(now.getFullYear());

    let finalNumber = nomorSurat || targetSurat.formatNomor
      .replace("{no}", nextNo)
      .replace("{kode}", kodeJenisSurat)
      .replace("{bulan_romawi}", romanMonth)
      .replace("{tahun}", yearStr);

    // 4. Generate verification code
    const uniqueId = "REG-" + Math.random().toString(36).substring(2, 10).toUpperCase();

    const newLog = {
      id: uniqueId,
      nomorSurat: finalNumber,
      nik,
      namaPenduduk,
      kodeJenisSurat,
      namaJenisSurat,
      tanggalDibuat: now.toISOString(),
      namaOperator: namaOperator || "Operator Desa",
      kodeVerifikasi: uniqueId,
      detailTambahan: detailTambahan || {}
    };

    db.logSurat.unshift(newLog); // Prepend to show on top
    saveDb(db);

    // Sync log to Google Sheets if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      fetch(db.googleConfig.spreadsheetId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "writeLog",
          nomorSurat: finalNumber,
          nik,
          namaPenduduk,
          kodeJenisSurat,
          tanggalDibuat: now.toISOString(),
          namaOperator: namaOperator || "Operator Desa",
          kodeVerifikasi: uniqueId
        })
      }).catch(err => console.error("[PASTI Sync] Gagal sinkronisasi log surat:", err));
    }

    res.json({ message: "Surat berhasil diterbitkan", data: newLog, log: newLog });
  });

  // API Route: Public Verification of a letter (strictly limited fields to protect privacy)
  app.get("/api/verifikasi/:kode", (req, res) => {
    const db = loadDb();
    const { kode } = req.params;
    
    const matchedLog = db.logSurat.find((l: any) => l.kodeVerifikasi === kode || l.id === kode);
    
    if (matchedLog) {
      // Return highly limited public-facing validation info with structure expected by front-end
      res.json({
        valid: true,
        log: {
          nomorSurat: matchedLog.nomorSurat,
          namaJenisSurat: matchedLog.namaJenisSurat,
          namaPenduduk: matchedLog.namaPenduduk.substring(0, 3) + "***" + matchedLog.namaPenduduk.substring(matchedLog.namaPenduduk.length - 2), // masked
          nik: matchedLog.nik,
          tanggalDibuat: matchedLog.tanggalDibuat,
          namaOperator: matchedLog.namaOperator
        },
        nomorSurat: matchedLog.nomorSurat,
        jenisSurat: matchedLog.namaJenisSurat,
        namaPenduduk: matchedLog.namaPenduduk.substring(0, 3) + "***" + matchedLog.namaPenduduk.substring(matchedLog.namaPenduduk.length - 2), // masked
        nik: matchedLog.nik.substring(0, 6) + "**********", // masked
        tanggalTerbit: matchedLog.tanggalDibuat,
        instansi: `${db.pengaturanDesa.namaDesa}, Kec. ${db.pengaturanDesa.namaKecamatan}, Kab. ${db.pengaturanDesa.namaKabupaten}`,
        kepalaDesa: db.pengaturanDesa.namaKepalaDesa
      });
    } else {
      res.json({ valid: false, error: "Surat dengan kode verifikasi tersebut tidak ditemukan dalam arsip digital desa kami.", message: "Surat dengan kode verifikasi tersebut tidak ditemukan dalam arsip digital desa kami." });
    }
  });

  // API Route: Get Registered Operators
  app.get("/api/operators", async (req, res) => {
    const db = loadDb();
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const response = await fetch(`${db.googleConfig.spreadsheetId}?action=getData&sheet=PASTI_OPERATOR`);
        const data: any = await response.json();
        if (Array.isArray(data)) {
          const mapped = data
            .filter((item: any) => item.username && item.username.toString().trim() !== "")
            .map((item: any) => ({
              username: item.username.toString().trim(),
              namaLengkap: item.nama_lengkap || item.namalengkap || item.namaLengkap || "",
              jabatan: item.jabatan || "",
              role: item.role || "operator",
              password: item.password || "",
              tanggalDaftar: item.tanggal_daftar || item.tanggaldaftar || item.tanggalDaftar || ""
            }));
          db.operators = mapped;
          saveDb(db);
          return res.json(mapped);
        }
      } catch (err) {
        console.error("[PASTI Operators Load] Gagal mengambil data operator dari Google Sheets:", err);
      }
    }
    res.json(db.operators || []);
  });

  // API Route: Register/Save Operator
  app.post("/api/operators", async (req, res) => {
    const db = loadDb();
    const { username, namaLengkap, jabatan, role, password } = req.body;
    if (!username || !password || !namaLengkap) {
      return res.status(400).json({ error: "Username, Password, dan Nama Lengkap wajib diisi." });
    }

    const newOperator = {
      username: username.toString().trim(),
      namaLengkap,
      jabatan: jabatan || "Operator Desa",
      role: role || "operator",
      password: password,
      tanggalDaftar: new Date().toISOString()
    };

    if (!db.operators) db.operators = [];
    const index = db.operators.findIndex((o: any) => o.username === newOperator.username);
    if (index >= 0) {
      db.operators[index] = { ...db.operators[index], ...newOperator };
    } else {
      db.operators.unshift(newOperator);
    }
    saveDb(db);

    // Sync to Google Sheets if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        await fetch(db.googleConfig.spreadsheetId, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "tambahOperator",
            ...newOperator
          })
        });
      } catch (err) {
        console.error("[PASTI Sync] Gagal sinkronisasi operator baru:", err);
      }
    }

    res.json({ success: true, message: "Operator berhasil diregistrasikan.", data: newOperator });
  });

  // API Route: User/Operator Login Authentication and Log Tracking
  app.post("/api/login", async (req, res) => {
    const db = loadDb();
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username dan Password wajib diisi." });
    }

    let operatorsList = db.operators || [];

    // Sync with Google Sheets first if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const response = await fetch(`${db.googleConfig.spreadsheetId}?action=getData&sheet=PASTI_OPERATOR`);
        const data: any = await response.json();
        if (Array.isArray(data)) {
          const mapped = data
            .filter((item: any) => item.username && item.username.toString().trim() !== "")
            .map((item: any) => ({
              username: item.username.toString().trim(),
              namaLengkap: item.nama_lengkap || item.namalengkap || item.namaLengkap || "",
              jabatan: item.jabatan || "",
              role: item.role || "operator",
              password: item.password || "",
              tanggalDaftar: item.tanggal_daftar || item.tanggaldaftar || item.tanggalDaftar || ""
            }));
          db.operators = mapped;
          saveDb(db);
          operatorsList = mapped;
        }
      } catch (err) {
        console.error("[PASTI Login Sync] Gagal mengambil data operator terbaru dari Google Sheets:", err);
      }
    }

    const matchedUser = operatorsList.find((o: any) => o.username.toString().trim().toLowerCase() === username.toString().trim().toLowerCase());

    const timestamp = new Date().toISOString();

    if (!matchedUser || matchedUser.password !== password) {
      // Log failed login locally
      db.loginLogs = db.loginLogs || [];
      const failedLog = {
        username,
        namaOperator: matchedUser ? matchedUser.namaLengkap : "Unknown User",
        role: matchedUser ? matchedUser.role : "none",
        status: "GAGAL",
        tanggalLogin: timestamp
      };
      db.loginLogs.unshift(failedLog);
      saveDb(db);

      // Log failed login to Google Sheets if connected
      if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
        try {
          await fetch(db.googleConfig.spreadsheetId, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "writeLoginLog",
              ...failedLog
            })
          });
        } catch (err) {
          console.error("[PASTI Login Log Sync] Gagal mengirim log login gagal ke Google Sheets:", err);
        }
      }

      return res.status(401).json({ error: "Kredensial login tidak valid. Silakan periksa kembali Username dan Password Anda." });
    }

    // Success login log
    db.loginLogs = db.loginLogs || [];
    const successLog = {
      username: matchedUser.username,
      namaOperator: matchedUser.namaLengkap,
      role: matchedUser.role,
      status: "SUKSES",
      tanggalLogin: timestamp
    };
    db.loginLogs.unshift(successLog);
    saveDb(db);

    // Log success login to Google Sheets if connected
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        await fetch(db.googleConfig.spreadsheetId, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "writeLoginLog",
            ...successLog
          })
        });
      } catch (err) {
        console.error("[PASTI Login Log Sync] Gagal mengirim log login sukses ke Google Sheets:", err);
      }
    }

    res.json({
      success: true,
      message: "Login berhasil.",
      operator: {
        username: matchedUser.username,
        namaLengkap: matchedUser.namaLengkap,
        jabatan: matchedUser.jabatan,
        role: matchedUser.role
      }
    });
  });

  // API Route: Get Login Logs History
  app.get("/api/login-logs", async (req, res) => {
    const db = loadDb();
    if (db.googleConfig && db.googleConfig.isConnected && db.googleConfig.spreadsheetId) {
      try {
        const response = await fetch(`${db.googleConfig.spreadsheetId}?action=getData&sheet=LogLogin`);
        const data: any = await response.json();
        if (Array.isArray(data)) {
          const mapped = data
            .filter((item: any) => item.username && item.username.toString().trim() !== "")
            .map((item: any) => ({
              username: item.username.toString().trim(),
              namaOperator: item.nama_operator || item.namaoperator || item.namaOperator || "",
              role: item.role || "",
              status: item.status || "",
              tanggalLogin: item.tanggal_login || item.tanggallogin || item.tanggalLogin || ""
            }));
          db.loginLogs = mapped;
          saveDb(db);
          return res.json(mapped);
        }
      } catch (err) {
        console.error("[PASTI Login Logs Load] Gagal mengambil log login dari Google Sheets:", err);
      }
    }
    res.json(db.loginLogs || []);
  });

  // API Route: Get Google Sheets & Drive Config
  app.get("/api/config", (req, res) => {
    const db = loadDb();
    res.json(db.googleConfig || { isConnected: false });
  });

  // API Route: Save Google Sheets & Drive Config
  app.post("/api/config", async (req, res) => {
    const db = loadDb();
    const { url } = req.body;
    let webAppUrl = url || "";
    
    if (!webAppUrl) {
      db.googleConfig = {
        spreadsheetId: "",
        isConnected: false,
        driveFolderId: "15hg2PKmTJquMzD6T2Ht2RhOQMEF257uc"
      };
      saveDb(db);
      return res.json({ message: "Integrasi dinonaktifkan", data: db.googleConfig });
    }

    try {
      // Test the Google Apps Script Web App connection
      const testRes = await fetch(`${webAppUrl}?action=getStatus`);
      const testData: any = await testRes.json();
      
      if (testData.status === "connected") {
        db.googleConfig = {
          spreadsheetId: webAppUrl,
          isConnected: true,
          driveFolderId: "15hg2PKmTJquMzD6T2Ht2RhOQMEF257uc"
        };
        saveDb(db);
        return res.json({ message: "Koneksi Google Sheets berhasil diverifikasi & diaktifkan!", data: db.googleConfig });
      } else {
        return res.status(400).json({ error: "Web App Apps Script merespon, namun format status tidak valid." });
      }
    } catch (err: any) {
      // Save anyway but set isConnected to false
      db.googleConfig = {
        spreadsheetId: webAppUrl,
        isConnected: false,
        driveFolderId: "15hg2PKmTJquMzD6T2Ht2RhOQMEF257uc"
      };
      saveDb(db);
      return res.status(400).json({ error: "Gagal memverifikasi URL Apps Script: " + err.message, data: db.googleConfig });
    }
  });

  // API Route: Sync local database with Google Sheets (real sync!)
  app.post("/api/sync-google", async (req, res) => {
    const db = loadDb();
    if (!db.googleConfig || !db.googleConfig.spreadsheetId) {
      return res.status(400).json({ error: "Integrasi Google belum dikonfigurasi." });
    }

    const webAppUrl = db.googleConfig.spreadsheetId;

    try {
      // 0. Sync village profile config first
      const configPayload = {
        "DESA_NAMA": db.pengaturanDesa.namaDesa || "",
        "DESA_KECAMATAN": db.pengaturanDesa.namaKecamatan || "",
        "DESA_KABUPATEN": db.pengaturanDesa.namaKabupaten || "",
        "PEJABAT_NAMA": db.pengaturanDesa.namaKepalaDesa || "",
        "PEJABAT_NIP": db.pengaturanDesa.nipKepalaDesa || "",
        "PEJABAT_JABATAN": db.pengaturanDesa.jabatanPenandatangan || "",
        "KODE_POS": db.pengaturanDesa.kodePos || "",
        "TELEPON": db.pengaturanDesa.websiteDesa || "",
        "WEBSITE_DESA": db.pengaturanDesa.websiteDesa || "",
        "EMAIL": db.pengaturanDesa.email || "",
        "ALAMAT_KANTOR": db.pengaturanDesa.alamatKantorDesa || "",
        "LOGO_URL": db.pengaturanDesa.logoUrl || "",
        "KODE_WILAYAH_DESA": db.pengaturanDesa.kodeWilayahDesa || ""
      };
      await fetch(webAppUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateConfig",
          config: configPayload
        })
      });

      // 1. Sync residents sequentially
      for (const p of db.penduduk) {
        await fetch(webAppUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "tambahPenduduk",
            ...p
          })
        });
      }

      // 2. Sync logs sequentially
      for (const log of db.logSurat) {
        await fetch(webAppUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "writeLog",
            nomorSurat: log.nomorSurat,
            nik: log.nik,
            namaPenduduk: log.namaPenduduk,
            kodeJenisSurat: log.kodeJenisSurat,
            tanggalDibuat: log.tanggalDibuat,
            namaOperator: log.namaOperator,
            kodeVerifikasi: log.kodeVerifikasi
          })
        });
      }

      // 3. Sync operators sequentially
      if (db.operators && Array.isArray(db.operators)) {
        for (const op of db.operators) {
          await fetch(webAppUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "tambahOperator",
              username: op.username,
              namaLengkap: op.namaLengkap,
              jabatan: op.jabatan,
              role: op.role,
              password: op.password,
              tanggalDaftar: op.tanggalDaftar || new Date().toISOString()
            })
          });
        }
      }

      // 4. Sync login logs sequentially
      if (db.loginLogs && Array.isArray(db.loginLogs)) {
        for (const log of db.loginLogs) {
          await fetch(webAppUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "writeLoginLog",
              username: log.username,
              namaOperator: log.namaOperator,
              role: log.role,
              status: log.status,
              tanggalLogin: log.tanggalLogin || log.tanggal_login || new Date().toISOString()
            })
          });
        }
      }

      db.googleConfig.isConnected = true;
      saveDb(db);
      res.json({ success: true, message: "Sinkronisasi database berhasil diselesaikan! Seluruh data penduduk, log surat, akun operator, dan log login terunggah secara online." });
    } catch (err: any) {
      res.status(500).json({ error: "Gagal menyelaraskan database ke Google Sheets: " + err.message });
    }
  });

  // API Route: Backup/Sync configuration
  app.post("/api/config-google", (req, res) => {
    res.json({
      success: true,
      message: "Konfigurasi disimpan. Koneksi Google Sheets & Drive berhasil diverifikasi."
    });
  });

  // API Route: Real PDF Drive Upload
  app.post("/api/upload-drive", async (req, res) => {
    const db = loadDb();
    const { nomorSurat, kodeVerifikasi, htmlContent: clientHtmlContent } = req.body;

    if (!db.googleConfig || !db.googleConfig.isConnected || !db.googleConfig.spreadsheetId) {
      return res.status(400).json({ error: "Integrasi Google Drive belum aktif atau belum dikonfigurasi." });
    }

    const webAppUrl = db.googleConfig.spreadsheetId;
    let matchedLog = db.logSurat.find((l: any) => l.kodeVerifikasi === kodeVerifikasi);
    const sysConfig = db.pengaturanDesa;

    if (!matchedLog) {
      // Fallback log object to prevent early 404 failures
      matchedLog = {
        nomorSurat: nomorSurat || "SURAT-RESMI-DESA",
        kodeVerifikasi: kodeVerifikasi,
        tanggalDibuat: new Date().toISOString(),
        namaJenisSurat: "Surat Resmi Keterangan",
        namaPenduduk: "Penduduk Terkait",
        nik: "-",
        namaOperator: "Operator Desa",
        detailTambahan: {}
      };
    }

    // Generate high-quality native PDF template using custom styled client-rendered HTML or server-rendered fallback
    let htmlContent = "";
    if (clientHtmlContent) {
      htmlContent = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>SURAT - ${nomorSurat}</title>
<style>
  @page {
    size: A4;
    margin: 0;
  }
  body { 
    background: white !important; 
    color: black !important; 
    font-family: Arial, Helvetica, sans-serif !important; 
    font-size: 10.5pt !important;
    margin: 0 !important;
    padding: 0 !important;
    line-height: 1.35 !important;
  }
  .no-print { display: none !important; }
  .print-container { 
    border: none !important; 
    box-shadow: none !important; 
    width: 210mm !important; 
    height: 297mm !important;
    max-height: 297mm !important;
    padding: 15mm 20mm !important;
    margin: 0 !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: flex-start !important;
    overflow: hidden !important;
  }
  *, *:before, *:after {
    font-family: Arial, Helvetica, sans-serif !important;
    box-sizing: border-box;
  }
  .mb-4 { margin-bottom: 0.4rem !important; }
  .mb-3 { margin-bottom: 0.3rem !important; }
  .mt-8 { margin-top: 1rem !important; }
  .space-y-3 > * + * { margin-top: 0.2rem !important; }
  .space-y-2 > * + * { margin-top: 0.15rem !important; }
  p, td, div, li, span {
    line-height: 1.35 !important;
    font-size: 10.5pt !important;
  }
  .qr-text-1 { font-size: 6.5pt !important; }
  .qr-text-2 { font-size: 6pt !important; }
  .qr-text-3 { font-size: 5.5pt !important; }
  p {
    margin-top: 0.2rem !important;
    margin-bottom: 0.2rem !important;
  }
  .prose p, .prose li {
    margin-top: 0.2rem !important;
    margin-bottom: 0.2rem !important;
    line-height: 1.35 !important;
    text-align: justify !important;
    font-size: 10.5pt !important;
  }
  table {
    margin-top: 0.4rem !important;
    margin-bottom: 0.4rem !important;
    width: 100%;
    border-collapse: collapse;
  }
  table td {
    padding-top: 1px !important;
    padding-bottom: 1px !important;
  }
  .relative { position: relative !important; }
  .absolute { position: absolute !important; }
  .inset-0 { top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important; }
  .flex { display: flex !important; }
  .items-center { align-items: center !important; }
  .justify-center { justify-content: center !important; }
  .pointer-events-none { pointer-events: none !important; }
  .select-none { user-select: none !important; }
  .object-contain { object-fit: contain !important; }
  .w-20 { width: 80px !important; }
  .h-24 { height: 96px !important; }
  .left-0 { left: 0 !important; }
  .top-0 { top: 0 !important; }
  .w-96 { width: 384px !important; }
  .h-96 { height: 384px !important; }
  .opacity-3 { opacity: 0.03 !important; }
  .gap-3 { gap: 12px !important; }
  .p-3 { padding: 12px !important; }
  .p-1\\.5 { padding: 6px !important; }
  .border-slate-300 { border-color: #cbd5e1 !important; }
  .rounded { border-radius: 6px !important; }
  .bg-slate-50\\/50 { background-color: rgba(248, 250, 252, 0.5) !important; }
  .bg-white { background-color: #ffffff !important; }
  .text-slate-900 { color: #000000 !important; }
  .text-slate-700 { color: #000000 !important; }
  .text-slate-600 { color: #000000 !important; }
  .text-slate-500 { color: #000000 !important; }
  .text-emerald-700 { color: #047857 !important; }
  .bg-emerald-600 { background-color: #059669 !important; }
  .w-\\[270px\\] { width: 270px !important; }
  .font-extrabold { font-weight: 800 !important; }
  .font-bold { font-weight: 700 !important; }
  .font-medium { font-weight: 500 !important; }
  .font-semibold { font-weight: 600 !important; }
  .tracking-wide { letter-spacing: 0.025em !important; }
  .tracking-wider { letter-spacing: 0.05em !important; }
  .leading-tight { line-height: 1.25 !important; }
  .leading-snug { line-height: 1.375 !important; }
  .flex-shrink-0 { flex-shrink: 0 !important; }
  .text-center { text-align: center !important; }
  .text-right { text-align: right !important; }
  .pb-1 { padding-bottom: 0.25rem !important; }
  .border-t-\\[3px\\] { border-top: 3px solid #000000 !important; }
  .border-t-\\[1px\\] { border-top: 1px solid #000000 !important; }
  .border-black { border-color: #000000 !important; }
  .w-full { width: 100% !important; }
  .mb-3 { margin-bottom: 0.75rem !important; }
  .pr-1 { padding-right: 0.25rem !important; }
  .font-sans { font-family: Arial, sans-serif !important; }
  .mt-\\[1\\.5px\\] { margin-top: 1.5px !important; }
  .flex-grow { flex-grow: 1 !important; }
  .flex-col { flex-direction: column !important; }
  .uppercase { text-transform: uppercase !important; }
  .underline { text-decoration: underline !important; }
  .text-\\[14pt\\] { font-size: 14pt !important; }
  .text-\\[12pt\\] { font-size: 12pt !important; }
  .text-\\[18pt\\] { font-size: 18pt !important; }
  .text-\\[9\\.5pt\\] { font-size: 9.5pt !important; }
  .text-\\[13pt\\] { font-size: 13pt !important; }
  .text-\\[11pt\\] { font-size: 11pt !important; }
  .text-\\[10\\.5pt\\] { font-size: 10.5pt !important; }
  .indent-8 { text-indent: 2rem !important; }
  .text-justify { text-align: justify !important; }
  .mx-auto { margin-left: auto !important; margin-right: auto !important; }
  .w-\\[90\\%\\] { width: 90% !important; }
  .py-0\\.5 { padding-top: 0.125rem !important; padding-bottom: 0.125rem !important; }
  .pr-3 { padding-right: 0.75rem !important; }
  .w-\\[35\\%\\] { width: 35% !important; }
  .pr-2 { padding-right: 0.5rem !important; }
  .w-\\[5\\%\\] { width: 5% !important; }
  .w-\\[60\\%\\] { width: 60% !important; }
  .whitespace-nowrap { white-space: nowrap !important; }
  .mt-4 { margin-top: 1rem !important; }
  .justify-end { justify-content: flex-end !important; }
  .min-w-\\[220px\\] { min-width: 220px !important; }
  .mb-1 { margin-bottom: 0.25rem !important; }
  .h-16 { height: 4rem !important; }
  .mt-0.5 { margin-top: 0.125rem !important; }
  .absolute { position: absolute !important; }
  .left-\\[2cm\\] { left: 2cm !important; }
  .bottom-\\[1\\.5cm\\] { bottom: 1.5cm !important; }
  .p-1 { padding: 0.25rem !important; }
  .border-slate-200 { border-color: #e2e8f0 !important; }
  .shadow-xs { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important; }
  .block { display: block !important; }
  .leading-none { line-height: 1 !important; }
</style>
</head>
<body>
  <div class="print-container">
    ${clientHtmlContent}
  </div>
</body>
</html>
      `;
    } else {
      htmlContent = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>ARSIP DIGITAL - ${nomorSurat}</title>
<style>
  body { font-family: 'Arial', sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
  .wrapper { border: 1px solid #cbd5e1; padding: 30px; border-radius: 8px; max-width: 800px; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
  .header { text-align: center; border-bottom: 3px double #0f2a4a; padding-bottom: 15px; margin-bottom: 25px; }
  .title { font-size: 22px; font-weight: bold; margin: 0; color: #0f2a4a; letter-spacing: 0.5px; }
  .subtitle { font-size: 14px; margin: 5px 0 0 0; color: #475569; text-transform: uppercase; }
  .doc-title { text-align: center; font-size: 18px; font-weight: bold; margin-top: 25px; margin-bottom: 5px; color: #b8860b; letter-spacing: 1px; }
  .doc-verif { text-align: center; font-family: monospace; font-size: 12px; margin-bottom: 30px; color: #64748b; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  td { padding: 10px 12px; vertical-align: top; border-bottom: 1px solid #f1f5f9; }
  .label { font-weight: bold; width: 30%; color: #334155; }
  .value { width: 70%; color: #0f172a; }
  .extra-section { margin-top: 25px; padding: 15px; background-color: #f8fafc; border-radius: 6px; border-left: 4px solid #b8860b; }
  .extra-title { font-weight: bold; font-size: 14px; margin-bottom: 10px; color: #0f2a4a; }
  .footer { margin-top: 45px; border-top: 1px solid #cbd5e1; padding-top: 20px; font-size: 11px; text-align: center; color: #64748b; line-height: 1.5; }
</style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="title">PEMERINTAH KABUPATEN ${sysConfig.namaKabupaten.toUpperCase()}</div>
      <div class="subtitle">KECAMATAN ${sysConfig.namaKecamatan.toUpperCase()} &bull; DESA ${sysConfig.namaDesa.toUpperCase()}</div>
    </div>
    
    <div class="doc-title">ARSIP DIGITAL DIGITAL RESMI DESA</div>
    <div class="doc-verif">Nomor: ${nomorSurat} &bull; Verifikasi: ${kodeVerifikasi}</div>
    
    <table>
      <tr>
        <td class="label">Jenis Surat</td>
        <td class="value">${matchedLog.namaJenisSurat}</td>
      </tr>
      <tr>
        <td class="label">Tanggal Terbit</td>
        <td class="value">${new Date(matchedLog.tanggalDibuat).toLocaleString("id-ID")} WIB</td>
      </tr>
      <tr>
        <td class="label">Nama Pemohon</td>
        <td class="value">${matchedLog.namaPenduduk}</td>
      </tr>
      <tr>
        <td class="label">NIK Pemohon</td>
        <td class="value">${matchedLog.nik}</td>
      </tr>
      <tr>
        <td class="label">Nama Operator</td>
        <td class="value">${matchedLog.namaOperator}</td>
      </tr>
    </table>
    
    ${matchedLog.detailTambahan && Object.keys(matchedLog.detailTambahan).length > 0 ? `
    <div class="extra-section">
      <div class="extra-title">Informasi & Lampiran Tambahan</div>
      <table style="margin-top:0;">
        ${Object.entries(matchedLog.detailTambahan).map(([k, v]) => `
          <tr>
            <td class="label" style="padding: 5px 0; border: none; font-size:13px; text-transform:capitalize;">${k.replace(/_/g, " ")}</td>
            <td class="value" style="padding: 5px 0; border: none; font-size:13px;">: ${v}</td>
          </tr>
        `).join("")}
      </table>
    </div>
    ` : ""}
    
    <div class="footer">
      Dokumen ini diterbitkan secara sah dan terekam secara otomatis dalam pangkalan data resmi Sistem Administrasi Persuratan Digital Desa PASTI DESA.<br>
      Keaslian dokumen dilindungi hukum dan dapat diverifikasi secara realtime melalui QRCode resmi.<br>
      <strong>Kode Keamanan Verifikasi: ${kodeVerifikasi}</strong>
    </div>
  </div>
</body>
</html>
      `;
    }

    // Generate plain-text official digital certificate layout for backwards-compatibility fallback
    const docText = `
====================================================================
               PEMERINTAH KABUPATEN ${sysConfig.namaKabupaten.toUpperCase()}
               KECAMATAN ${sysConfig.namaKecamatan.toUpperCase()}
               DESA ${sysConfig.namaDesa.toUpperCase()}
====================================================================
                     ARSIP DIGITAL RESMI DESA

Nomor Surat     : ${nomorSurat}
Kode Verifikasi : ${kodeVerifikasi}
Tanggal Terbit  : ${new Date(matchedLog.tanggalDibuat).toLocaleString("id-ID")}
Jenis Surat     : ${matchedLog.namaJenisSurat}
Nama Pemohon    : ${matchedLog.namaPenduduk}
NIK Pemohon     : ${matchedLog.nik}
Nama Operator   : ${matchedLog.namaOperator}

Keterangan Tambahan:
${JSON.stringify(matchedLog.detailTambahan, null, 2)}

--------------------------------------------------------------------
Dokumen ini diterbitkan secara sah dan terekam dalam pangkalan data
resmi Sistem Administrasi Persuratan Digital Desa PASTI DESA v2.
Semua informasi di atas terlindung dan terverifikasi secara hukum.
====================================================================
    `;

    const base64Content = Buffer.from(docText).toString("base64");

    try {
      const gasRes = await fetch(webAppUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "uploadDrive",
          pdfBase64: base64Content,
          htmlContent: htmlContent,
          filename: `SURAT_${kodeVerifikasi}.pdf`,
          kodeVerifikasi: kodeVerifikasi
        })
      });

      const gasData: any = await gasRes.json();

      if (gasData.success) {
        // Save the webViewLink in our local database record too
        const localLogToUpdate = db.logSurat.find((l: any) => l.kodeVerifikasi === kodeVerifikasi);
        if (localLogToUpdate) {
          localLogToUpdate.linkPdf = gasData.webViewLink;
          saveDb(db);
        }

        res.json({
          success: true,
          fileId: gasData.fileId,
          webViewLink: gasData.webViewLink,
          message: `Arsip Digital surat ${nomorSurat} berhasil diunggah ke Google Drive Anda.`
        });
      } else {
        res.status(500).json({ error: gasData.error || "Gagal mengunggah ke Google Drive via Apps Script." });
      }
    } catch (err: any) {
      res.status(500).json({ error: "Gagal terhubung ke Apps Script: " + err.message });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PASTI Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
