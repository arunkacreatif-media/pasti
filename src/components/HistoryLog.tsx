import React, { useState } from 'react';
import { Search, Filter, Calendar, FileText, CheckCircle, Eye, X } from 'lucide-react';
import { LogSurat, PengaturanDesa, Penduduk, JenisSurat } from '../types';
import { getIndonesianDateString } from '../data/defaultTemplates';
import DocumentPreview from './DocumentPreview';

interface HistoryLogProps {
  logList: LogSurat[];
  pengaturan: PengaturanDesa;
  pendudukList: Penduduk[];
  jenisSuratList: JenisSurat[];
  onUploadDrive: (nomorSurat: string, kodeVerifikasi: string, htmlContent?: string) => Promise<void>;
}

export default function HistoryLog({
  logList,
  pengaturan,
  pendudukList,
  jenisSuratList,
  onUploadDrive
}: HistoryLogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('Semua');
  const [startDate, setStartDate] = useState('');
  
  // Archival Buka/Print Modal State
  const [activeArchivedLog, setActiveArchivedLog] = useState<LogSurat | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfGenerated, setPdfGenerated] = useState(true); // Already generated previously, default true

  // Filtering
  const filteredLogs = logList.filter(log => {
    const matchesSearch = log.namaPenduduk.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.nik.includes(searchTerm) ||
                          log.nomorSurat.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.kodeVerifikasi.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'Semua' || log.kodeJenisSurat === selectedType;
    const matchesDate = !startDate || log.tanggalDibuat.startsWith(startDate);

    return matchesSearch && matchesType && matchesDate;
  });

  const handleOpenArchive = (log: LogSurat) => {
    setActiveArchivedLog(log);
    setPdfGenerated(true);
  };

  const handleUploadDriveArchive = async (htmlContent?: string) => {
    if (!activeArchivedLog) return;
    setIsGenerating(true);
    try {
      await onUploadDrive(activeArchivedLog.nomorSurat, activeArchivedLog.kodeVerifikasi, htmlContent);
      setPdfGenerated(true);
      alert("Berhasil mengunggah dokumen digital ke Drive Desa.");
    } catch (err) {
      alert("Gagal mengunggah dokumen.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Find corresponding objects to feed DocumentPreview
  const getPreviewData = () => {
    if (!activeArchivedLog) return null;
    const matchedPenduduk = pendudukList.find(p => p.nik === activeArchivedLog.nik) || {
      nik: activeArchivedLog.nik,
      namaLengkap: activeArchivedLog.namaPenduduk,
      tempatLahir: "Subang",
      tanggalLahir: "1990-01-01",
      jenisKelamin: "Laki-laki" as const,
      alamat: "Dusun Warunggede RT 001/001",
      rtRw: "001/001",
      pekerjaan: "Wiraswasta",
      statusPerkawinan: "Belum Kawin" as const,
      agama: "Islam",
      kewarganegaraan: "WNI",
      namaAyah: "-",
      namaIbu: "-"
    };
    const matchedJenisSurat = jenisSuratList.find(j => j.kodeSurat === activeArchivedLog.kodeJenisSurat) || {
      kodeSurat: activeArchivedLog.kodeJenisSurat,
      namaSurat: activeArchivedLog.namaJenisSurat,
      kategori: "Kependudukan" as const,
      formatNomor: "{no}/DS-{kode}/{bulan_romawi}/{tahun}",
      fieldsTambahan: [],
      redaksional: "<p>Draf dokumen arsip historis.</p>"
    };

    return {
      penduduk: matchedPenduduk,
      jenisSurat: matchedJenisSurat
    };
  };

  const previewData = getPreviewData();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
        <h2 className="font-serif font-extrabold text-[#0F2A4A] text-2xl tracking-wide uppercase">ARSIP & LOG SURAT DIGITAL</h2>
        <p className="text-xs text-slate-500 font-sans tracking-wide mt-1">
          Pangkalan data arsip persuratan resmi kantor desa. Semua surat yang diterbitkan dicatat dengan nomor urut atomic, kode QR verifikasi unik, dan status unggah.
        </p>
      </div>

      {/* Filter Panel */}
      <div className="bg-white p-5 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-wrap gap-4 items-end">
        {/* Search */}
        <div className="flex-1 min-w-[240px] space-y-1">
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">Cari Kata Kunci</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="archive-search-input"
              type="text"
              placeholder="Nomor Surat, NIK, Nama, Kode QR..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full text-xs border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
            />
          </div>
        </div>

        {/* Filter Type */}
        <div className="w-56 space-y-1">
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">Jenis Surat</label>
          <select
            id="archive-filter-type"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
          >
            <option value="Semua">Semua Jenis Surat</option>
            {jenisSuratList.map((js, idx) => (
              <option key={`${js.kodeSurat}-${idx}`} value={js.kodeSurat}>{js.namaSurat}</option>
            ))}
          </select>
        </div>

        {/* Date Filter */}
        <div className="w-44 space-y-1">
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">Tanggal Terbit</label>
          <input
            id="archive-filter-date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
          />
        </div>

        {/* Reset */}
        <button
          id="btn-reset-filters"
          onClick={() => { setSearchTerm(''); setSelectedType('Semua'); setStartDate(''); }}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-4 rounded text-xs font-semibold transition-all border border-slate-300 h-[34px]"
        >
          Reset Filter
        </button>
      </div>

      {/* Archives Table */}
      <div className="bg-white rounded-lg border border-[#B8860B]/20 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0F2A4A]/5 border-b border-[#B8860B]/20">
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Tanggal Terbit</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Nomor Surat</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Nama Penerima</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">NIK</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Jenis Surat</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase text-center">Kode QR</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Operator</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log, idx) => (
                  <tr key={`${log.id}-${idx}`} className="hover:bg-amber-50/20 transition-all">
                    <td className="py-3.5 px-4 text-slate-600 font-mono">
                      {getIndonesianDateString(log.tanggalDibuat)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{log.nomorSurat}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#0F2A4A]">{log.namaPenduduk}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{log.nik}</td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 border border-slate-200 text-slate-700 px-2 py-0.5 rounded font-medium">
                        {log.namaJenisSurat}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-mono font-bold text-[#B8860B] bg-[#B8860B]/10 px-2 py-0.5 rounded border border-[#B8860B]/20">
                        {log.kodeVerifikasi}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{log.namaOperator}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        id={`btn-open-archive-${log.id}`}
                        onClick={() => handleOpenArchive(log)}
                        className="bg-slate-100 hover:bg-[#0F2A4A] text-slate-700 hover:text-[#C5A85C] border border-slate-200 hover:border-[#B8860B]/50 font-bold py-1.5 px-3 rounded flex items-center gap-1 text-[10px] ml-auto transition-all shadow-sm"
                      >
                        <Eye className="w-3 h-3" />
                        Buka Arsip
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-sans">
                    Tidak ditemukan kecocokan log persuratan dalam arsip digital desa.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ARCHIVAL VIEWER MODAL */}
      {activeArchivedLog && previewData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg border border-[#B8860B]/30 max-w-4xl w-full shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-[#0F2A4A] text-white p-5 border-b border-[#B8860B]/30 flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#C5A85C] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#B8860B]" />
                  ARSIP DOKUMEN DIGITAL DESA
                </h3>
                <p className="text-[11px] text-slate-300">Berkas ini telah disahkan secara hukum dan tercatat resmi pada sistem desa.</p>
              </div>
              <button 
                id="btn-close-archive"
                onClick={() => setActiveArchivedLog(null)} 
                className="text-slate-300 hover:text-white p-1 rounded hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Previewer */}
            <div className="p-6 max-h-[75vh] overflow-y-auto bg-slate-50">
              <DocumentPreview
                pengaturan={pengaturan}
                penduduk={previewData.penduduk}
                jenisSurat={previewData.jenisSurat}
                logSurat={activeArchivedLog}
                onGeneratePdf={handleUploadDriveArchive}
                isGenerating={isGenerating}
                pdfGenerated={pdfGenerated}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
