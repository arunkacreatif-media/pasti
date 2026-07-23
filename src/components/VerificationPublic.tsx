import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Search, RefreshCw, FileText, CheckCircle2, Building, Clock, MapPin } from 'lucide-react';

export default function VerificationPublic() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Extract code from URL if present (e.g. /verifikasi/ABCDE)
  useEffect(() => {
    const pathParts = window.location.pathname.split('/');
    const codeFromPath = pathParts[pathParts.length - 1];
    
    if (codeFromPath && codeFromPath !== 'verifikasi' && codeFromPath !== '') {
      setCode(codeFromPath);
      handleVerify(codeFromPath);
    }
  }, []);

  const handleVerify = async (codeToVerify: string) => {
    if (!codeToVerify) return;
    setLoading(true);
    setErrorMsg('');
    setResult(null);
    setSearched(true);

    try {
      const response = await fetch(`/api/verifikasi/${codeToVerify}`);
      const data = await response.json();

      if (response.ok && data.valid) {
        setResult(data.log);
      } else {
        setErrorMsg(data.message || "Kode verifikasi tidak terdaftar pada pangkalan data desa.");
      }
    } catch (err) {
      setErrorMsg("Koneksi gagal. Pastikan server atau database Anda aktif.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(code.trim().toUpperCase());
  };

  // Mask NIK for privacy protection (UU Pelindungan Data Pribadi / PDP)
  const maskNik = (nik: string) => {
    if (nik.length < 16) return nik;
    return `${nik.substring(0, 6)}******${nik.substring(12)}`;
  };

  return (
    <div className="min-h-screen bg-[#0F2A4A]/5 flex flex-col items-center justify-center p-4">
      {/* Background Batik-like Subtle Decoration */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-repeat" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?q=80&w=1500')" }}></div>

      {/* Merah Putih Ribbon top */}
      <div className="fixed top-0 left-0 right-0 h-1.5 flex">
        <div className="w-1/2 bg-[#CD202F]"></div>
        <div className="w-1/2 bg-white"></div>
      </div>

      <div className="max-w-md w-full bg-white rounded-lg border-2 border-[#B8860B]/30 shadow-2xl overflow-hidden relative z-10 my-8">
        {/* Banner */}
        <div className="bg-[#0F2A4A] text-white p-6 text-center border-b border-[#B8860B]/30">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-[#B8860B]/50 shadow-inner">
            <ShieldCheck className="w-10 h-10 text-[#0F2A4A]" />
          </div>
          <h2 className="font-serif font-extrabold text-lg tracking-wide">PORTAL VERIFIKASI DOKUMEN</h2>
          <h3 className="text-xs font-bold text-[#C5A85C] uppercase tracking-wider mt-1">SIJAGA - PEMERINTAH KABUPATEN</h3>
        </div>

        {/* Search / Status Content Area */}
        <div className="p-6 space-y-6">
          <form onSubmit={handleSearchSubmit} className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider text-center">Masukkan Kode Unik Dokumen</label>
            <div className="relative">
              <input
                id="public-verify-code-input"
                type="text"
                placeholder="CONTOH: SUR-123456"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full text-center py-3 px-4 text-sm font-mono font-bold border-2 border-slate-200 rounded-lg focus:border-[#0F2A4A] outline-none"
                required
              />
              <button
                id="btn-public-search-submit"
                type="submit"
                className="absolute right-2 top-2 p-1.5 bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] rounded-md transition-colors"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </button>
            </div>
          </form>

          {loading && (
            <div className="text-center py-8 space-y-2">
              <RefreshCw className="w-8 h-8 animate-spin text-[#0F2A4A] mx-auto" />
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Memindai Database Kearsipan...</p>
            </div>
          )}

          {/* SUCCESS RESULT CARD */}
          {!loading && searched && result && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex items-start gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-800 uppercase tracking-wide">DOKUMEN RESMI DINYATAKAN SAH</h4>
                  <p className="text-xs text-emerald-600 mt-1">Berkas persuratan terverifikasi asli, dikeluarkan secara sah oleh sistem database kearsipan desa.</p>
                </div>
              </div>

              {/* Document Metadata Sheet */}
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs overflow-hidden">
                <div className="p-3 bg-slate-50 flex justify-between">
                  <span className="text-slate-500 uppercase tracking-wide font-bold">Jenis Surat</span>
                  <span className="font-bold text-[#0F2A4A] text-right">{result.namaJenisSurat}</span>
                </div>
                <div className="p-3 bg-white flex justify-between">
                  <span className="text-slate-500 uppercase tracking-wide font-bold">Nomor Surat</span>
                  <span className="font-mono font-bold text-slate-800 text-right">{result.nomorSurat}</span>
                </div>
                <div className="p-3 bg-slate-50 flex justify-between">
                  <span className="text-slate-500 uppercase tracking-wide font-bold">Nama Penerima</span>
                  <span className="font-bold text-[#0F2A4A] text-right">{result.namaPenduduk}</span>
                </div>
                <div className="p-3 bg-white flex justify-between">
                  <span className="text-slate-500 uppercase tracking-wide font-bold">NIK (Masked)</span>
                  <span className="font-mono font-bold text-slate-700 text-right">{maskNik(result.nik)}</span>
                </div>
                <div className="p-3 bg-slate-50 flex justify-between">
                  <span className="text-slate-500 uppercase tracking-wide font-bold">Tanggal Terbit</span>
                  <span className="font-semibold text-slate-700 text-right">{new Date(result.tanggalDibuat).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="p-3 bg-white flex justify-between">
                  <span className="text-slate-500 uppercase tracking-wide font-bold">Pejabat Penandatangan</span>
                  <span className="font-bold text-[#B8860B] text-right">Kepala Desa</span>
                </div>
              </div>

              <div className="text-center text-[10px] text-slate-400">
                Data di atas disinkronkan secara real-time dengan server administrasi desa. Sesuai UU No. 27 Tahun 2022 tentang PDP, nomor NIK sebagian disamarkan.
              </div>
            </div>
          )}

          {/* FAILED RESULT CARD */}
          {!loading && searched && errorMsg && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-3">
                <ShieldAlert className="w-8 h-8 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-red-800 uppercase tracking-wide">VERIFIKASI GAGAL / TIDAK SAH</h4>
                  <p className="text-xs text-red-600 mt-1">Dokumen tidak terdaftar atau telah ditarik dari pangkalan data dinas desa. Harap waspadai pemalsuan dokumen.</p>
                </div>
              </div>
              <p className="text-center text-xs text-slate-500 italic">"{errorMsg}"</p>
            </div>
          )}
        </div>

        {/* Footer info seal */}
        <div className="bg-slate-50 p-4 border-t border-slate-100 text-center text-[10px] text-slate-500 flex flex-col items-center gap-1">
          <div className="flex items-center gap-1 font-semibold text-slate-700">
            <Building className="w-3.5 h-3.5" />
            <span>KANTOR INTEGRASI PERSURATAN DIGITAL</span>
          </div>
          <span>Sistem Informasi Keamanan Dokumen Administrasi Kearsipan Desa</span>
        </div>
      </div>
    </div>
  );
}
