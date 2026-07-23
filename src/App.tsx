import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  FileText, 
  ShieldCheck, 
  Settings, 
  FileEdit, 
  ChevronRight, 
  CheckCircle,
  Database,
  ExternalLink,
  Lock,
  ArrowRight
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PendudukManager from './components/PendudukManager';
import LetterStepper from './components/LetterStepper';
import HistoryLog from './components/HistoryLog';
import TemplateEditor from './components/TemplateEditor';
import LetterTypeManager from './components/LetterTypeManager';
import SystemConfig from './components/SystemConfig';
import VerificationPublic from './components/VerificationPublic';
import LoginPortal from './components/LoginPortal';
import AboutApp from './components/AboutApp';
import DashboardCharts from './components/DashboardCharts';
import { Penduduk, JenisSurat, LogSurat, PengaturanDesa, GoogleSheetsConfig, Operator } from './types';
import { getIndonesianDateString } from './data/defaultTemplates';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Real authentication states
  const [operator, setOperator] = useState<Operator | null>(() => {
    const cached = sessionStorage.getItem('pasti_operator');
    return cached ? JSON.parse(cached) : null;
  });

  const role = operator?.role || 'operator';
  const operatorName = operator?.namaLengkap || '';

  const handleLogout = () => {
    sessionStorage.removeItem('pasti_operator');
    setOperator(null);
  };

  // Data States
  const [pendudukList, setPendudukList] = useState<Penduduk[]>([]);
  const [jenisSuratList, setJenisSuratList] = useState<JenisSurat[]>([]);
  const [logList, setLogList] = useState<LogSurat[]>([]);
  const [pengaturan, setPengaturan] = useState<PengaturanDesa | null>(null);
  const [googleConfig, setGoogleConfig] = useState<GoogleSheetsConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Routing to Public verification if URL matches
  const isVerificationRoute = window.location.pathname.startsWith('/verifikasi');

  useEffect(() => {
    if (isVerificationRoute) {
      setLoading(false);
      return;
    }
    fetchInitialData();
  }, [isVerificationRoute]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [resPenduduk, resSurat, resLog, resPengaturan, resConfig] = await Promise.all([
        fetch('/api/penduduk'),
        fetch('/api/jenis-surat'),
        fetch('/api/log-surat'),
        fetch('/api/pengaturan'),
        fetch('/api/config')
      ]);

      const [p, s, l, peng, conf] = await Promise.all([
        resPenduduk.json(),
        resSurat.json(),
        resLog.json(),
        resPengaturan.json(),
        resConfig.json()
      ]);

      setPendudukList(p);
      setJenisSuratList(s);
      setLogList(l);
      setPengaturan(peng);
      setGoogleConfig(conf);
    } catch (err) {
      console.error("Gagal memuat pangkalan data awal dari server:", err);
    } finally {
      setLoading(false);
    }
  };

  // API Call Helpers
  const handleSavePenduduk = async (p: Penduduk) => {
    const res = await fetch('/api/penduduk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Gagal menyimpan data penduduk.");
    }
    // Refresh
    await fetchInitialData();
  };

  const handleDeletePenduduk = async (nik: string) => {
    const res = await fetch(`/api/penduduk/${nik}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Gagal menghapus data.");
    }
    await fetchInitialData();
  };

  const handleCreateLogSurat = async (data: {
    nik: string;
    namaPenduduk: string;
    kodeJenisSurat: string;
    namaJenisSurat: string;
    detailTambahan: Record<string, string>;
    nomorSurat?: string;
  }) => {
    const payload = {
      ...data,
      namaOperator: operatorName
    };
    const res = await fetch('/api/log-surat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error("Gagal menerbitkan surat.");
    }
    const log = await res.json();
    await fetchInitialData();
    return log.log;
  };

  const handleUploadDrive = async (nomorSurat: string, kodeVerifikasi: string, htmlContent?: string) => {
    const res = await fetch('/api/upload-drive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nomorSurat, kodeVerifikasi, htmlContent })
    });
    if (!res.ok) {
      throw new Error("Gagal mengunggah PDF ke Google Drive.");
    }
    await fetchInitialData();
  };

  const handleSavePengaturan = async (peng: PengaturanDesa) => {
    const res = await fetch('/api/pengaturan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(peng)
    });
    if (!res.ok) throw new Error("Gagal menyimpan.");
    await fetchInitialData();
  };

  const handleSaveGoogleConfig = async (url: string) => {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    if (!res.ok) throw new Error("Gagal mengonfigurasi.");
    await fetchInitialData();
  };

  const handleSyncLocalToGoogle = async () => {
    const res = await fetch('/api/sync-google', { method: 'POST' });
    if (!res.ok) throw new Error("Sinkronisasi gagal.");
    await fetchInitialData();
  };

  const handleSaveJenisSurat = async (js: any) => {
    const res = await fetch('/api/jenis-surat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(js)
    });
    if (!res.ok) throw new Error("Gagal menyimpan.");
    await fetchInitialData();
  };

  const handleDeleteJenisSurat = async (kode: string) => {
    const res = await fetch(`/api/jenis-surat/${kode}`, { method: 'DELETE' });
    if (!res.ok) throw new Error("Gagal menghapus.");
    await fetchInitialData();
  };

  if (isVerificationRoute) {
    return <VerificationPublic />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F2A4A]/5 flex flex-col items-center justify-center space-y-4">
        {/* Spinner */}
        <div className="w-16 h-16 border-4 border-[#B8860B]/30 border-t-[#0F2A4A] rounded-full animate-spin"></div>
        <p className="font-serif font-bold text-[#0F2A4A] text-sm uppercase tracking-widest">Memuat Portal PASTI Desa...</p>
      </div>
    );
  }

  if (!pengaturan || !googleConfig) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center p-6">
        <div className="bg-white rounded border border-red-200 p-6 max-w-md text-center shadow-lg">
          <h2 className="font-serif font-bold text-red-600 text-lg">Kesalahan Fatal Server</h2>
          <p className="text-xs text-slate-500 mt-2">Server gagal mengembalikan konfigurasi dasar. Pastikan server lokal Anda aktif.</p>
        </div>
      </div>
    );
  }

  if (!operator) {
    return (
      <LoginPortal 
        pengaturan={pengaturan} 
        onLoginSuccess={(op) => {
          setOperator(op);
          sessionStorage.setItem('pasti_operator', JSON.stringify(op));
        }} 
      />
    );
  }

  // Dashboard Stats calculation
  const totalPenduduk = pendudukList.length;
  const totalSuratJenis = jenisSuratList.length;
  const totalArsipSurat = logList.length;

  return (
    <div className="min-h-screen bg-slate-50/50 flex">
      {/* Sidebar Panel */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        role={role} 
        villageName={pengaturan.namaDesa}
        operator={operator}
        onLogout={handleLogout}
      />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Panel */}
        <Header 
          pengaturan={pengaturan} 
          role={role} 
          operatorName={operatorName} 
          databaseStatus={{
            databaseMode: googleConfig.isConnected ? 'Google Sheets' : 'Local Secure',
            isGoogleConnected: googleConfig.isConnected,
            totals: { penduduk: totalPenduduk, jenisSurat: totalSuratJenis, logSurat: totalArsipSurat }
          }}
        />

        {/* Content Wrapper */}
        <main className="flex-1 p-8 overflow-y-auto max-w-[1600px] w-full mx-auto">
          
          {/* TAB 1: DASHBOARD METRICS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">
              {/* Quick Info Merah Putih Banner */}
              <div className="bg-gradient-to-r from-[#0F2A4A] to-[#1d436e] text-white p-8 rounded-lg border border-[#B8860B]/30 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none w-1/3 bg-repeat" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?q=80&w=500')" }}></div>
                <div className="space-y-2 z-10">
                  <span className="bg-[#B8860B] text-slate-900 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider">PASTI DESA</span>
                  <h2 className="font-serif font-extrabold text-2xl tracking-wide">PORTAL ADMINISTRASI SURAT TERPADU INOVATIF DESA</h2>
                  <p className="text-xs text-[#C5A85C] leading-relaxed max-w-2xl font-serif italic font-semibold">
                    "Melayani dengan Cepat, Tepat, dan Pasti"
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                    Sistem Pelayanan Persuratan Otomatis Desa {pengaturan.namaDesa}. Silakan pilih menu di panel kiri untuk memulai memproses verifikasi NIK atau menerbitkan draf surat resmi.
                  </p>
                </div>
                <button
                  id="dashboard-btn-cepat"
                  onClick={() => setActiveTab('layanan')}
                  className="bg-[#B8860B] hover:bg-[#996F0A] text-slate-900 font-bold py-2.5 px-5 rounded text-xs flex items-center gap-2 shadow transition-all hover:shadow-md z-10 active:scale-95"
                >
                  Mulai Buat Surat <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Bento Grid Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Total Penduduk */}
                <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex justify-between items-center relative overflow-hidden group hover:border-[#0F2A4A]/40 transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DATABASE PENDUDUK</span>
                    <h3 className="font-serif font-extrabold text-[#0F2A4A] text-3xl">{totalPenduduk} <span className="text-xs font-sans text-slate-400 font-normal">Jiwa</span></h3>
                    <p className="text-[10px] text-slate-400">Tercatat terverifikasi NIK</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-[#0F2A4A]/5 flex items-center justify-center text-[#0F2A4A]">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#0F2A4A] scale-x-0 group-hover:scale-x-100 transition-transform"></div>
                </div>

                {/* Total Jenis Surat */}
                <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex justify-between items-center relative overflow-hidden group hover:border-[#B8860B]/40 transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">TEMPLATE SURAT AKTIF</span>
                    <h3 className="font-serif font-extrabold text-[#0F2A4A] text-3xl">{totalSuratJenis} <span className="text-xs font-sans text-slate-400 font-normal">Format</span></h3>
                    <p className="text-[10px] text-slate-400">Siap cetak otomatis</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-[#B8860B]/10 flex items-center justify-center text-[#B8860B]">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#B8860B] scale-x-0 group-hover:scale-x-100 transition-transform"></div>
                </div>

                {/* Berkas Dikeluarkan */}
                <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex justify-between items-center relative overflow-hidden group hover:border-emerald-500/30 transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DOKUMEN RESMI DIKELUARKAN</span>
                    <h3 className="font-serif font-extrabold text-[#0F2A4A] text-3xl">{totalArsipSurat} <span className="text-xs font-sans text-slate-400 font-normal">Berkas</span></h3>
                    <p className="text-[10px] text-slate-400">Log tercatat digital</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 scale-x-0 group-hover:scale-x-100 transition-transform"></div>
                </div>

                {/* Google Sync */}
                <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex justify-between items-center relative overflow-hidden group hover:border-blue-500/30 transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">KONEKTIVITAS INTEGRASI</span>
                    <h3 className="font-serif font-extrabold text-blue-600 text-lg">
                      {googleConfig.isConnected ? "TERKONEKSI" : "DATABASE LOKAL"}
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-1">Uji sinkronisasi instan</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600">
                    <Database className="w-6 h-6" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 scale-x-0 group-hover:scale-x-100 transition-transform"></div>
                </div>
              </div>

              {/* Demographics Visualization Section */}
              <DashboardCharts pendudukList={pendudukList} />

              {/* Lower Section: Recent Logs & Informational Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Logs Table */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h4 className="font-serif font-bold text-sm text-[#0F2A4A] uppercase tracking-wider">5 Log Surat Terbaru Diterbitkan</h4>
                    <button
                      id="btn-selengkapnya-arsip"
                      onClick={() => setActiveTab('riwayat')}
                      className="text-xs font-bold text-[#B8860B] hover:text-[#0F2A4A] transition-colors flex items-center gap-0.5"
                    >
                      Buka Seluruh Arsip <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                          <th className="py-2 px-3 font-bold">Nomor Surat</th>
                          <th className="py-2 px-3 font-bold">Pemohon (NIK)</th>
                          <th className="py-2 px-3 font-bold">Jenis Surat</th>
                          <th className="py-2 px-3 font-bold">Status QR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {logList.slice(-5).reverse().map((log, idx) => (
                          <tr key={`${log.id}-${idx}`} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{log.nomorSurat}</td>
                            <td className="py-2.5 px-3">
                              <span className="font-semibold text-[#0F2A4A] block">{log.namaPenduduk}</span>
                              <span className="font-mono text-[10px] text-slate-500">{log.nik}</span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">{log.namaJenisSurat}</td>
                            <td className="py-2.5 px-3">
                              <span className="font-mono text-[10px] font-bold text-[#B8860B] bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                {log.kodeVerifikasi}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {logList.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-400">Belum ada surat yang diterbitkan.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Help Panel */}
                <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md space-y-4">
                  <h4 className="font-serif font-bold text-sm text-[#0F2A4A] uppercase tracking-wider border-b border-slate-100 pb-3">Panduan Singkat Layanan</h4>
                  <ul className="space-y-3 text-xs text-slate-600 leading-normal">
                    <li className="flex gap-2 items-start">
                      <span className="w-5 h-5 rounded-full bg-[#0F2A4A] text-white flex-shrink-0 flex items-center justify-center font-bold text-[10px]">1</span>
                      <p>Ketik NIK atau Nama lengkap pemohon pada menu <strong>Layanan Persuratan</strong>.</p>
                    </li>
                    <li className="flex gap-2 items-start">
                      <span className="w-5 h-5 rounded-full bg-[#0F2A4A] text-white flex-shrink-0 flex items-center justify-center font-bold text-[10px]">2</span>
                      <p>Pilih salah satu dari 34 jenis template format resmi kementerian.</p>
                    </li>
                    <li className="flex gap-2 items-start">
                      <span className="w-5 h-5 rounded-full bg-[#0F2A4A] text-white flex-shrink-0 flex items-center justify-center font-bold text-[10px]">3</span>
                      <p>Lengkapi isian dinamis yang diminta, lalu klik sahkan untuk melahirkan nomor surat otomatis.</p>
                    </li>
                    <li className="flex gap-2 items-start">
                      <span className="w-5 h-5 rounded-full bg-[#0F2A4A] text-white flex-shrink-0 flex items-center justify-center font-bold text-[10px]">4</span>
                      <p>Dokumen siap dicetak, lengkap dengan stempel desa digital dan stiker QR Code verifikasi.</p>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LAYANAN PERSURATAN (STEPPER) */}
          {activeTab === 'layanan' && (
            <div className="animate-fadeIn">
              <LetterStepper
                pendudukList={pendudukList}
                jenisSuratList={jenisSuratList}
                pengaturan={pengaturan}
                onCreateLogSurat={handleCreateLogSurat}
                onUploadDrive={handleUploadDrive}
                logList={logList}
              />
            </div>
          )}

          {/* TAB 3: DATABASE PENDUDUK */}
          {activeTab === 'penduduk' && (
            <div className="animate-fadeIn">
              <PendudukManager
                pendudukList={pendudukList}
                onSavePenduduk={handleSavePenduduk}
                onDeletePenduduk={handleDeletePenduduk}
              />
            </div>
          )}

          {/* TAB 4: ARSIP & LOG PERSURATAN */}
          {activeTab === 'riwayat' && (
            <div className="animate-fadeIn">
              <HistoryLog
                logList={logList}
                pengaturan={pengaturan}
                pendudukList={pendudukList}
                jenisSuratList={jenisSuratList}
                onUploadDrive={handleUploadDrive}
              />
            </div>
          )}

          {/* TAB 5: EDITOR TEMPLATE HTML (ADMIN ONLY) */}
          {activeTab === 'editor' && (
            <div className="animate-fadeIn">
              {role === 'admin' ? (
                <TemplateEditor
                  jenisSuratList={jenisSuratList}
                  onSaveTemplate={handleSaveJenisSurat}
                />
              ) : (
                <div className="bg-red-50 border border-red-200 p-8 rounded-lg max-w-md mx-auto text-center space-y-3 shadow-md mt-12">
                  <Lock className="w-12 h-12 text-red-600 mx-auto" />
                  <h4 className="font-serif font-bold text-red-800 text-lg uppercase">Akses Ditolak</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Halaman editor template redaksional surat dibatasi secara ketat hanya untuk tingkat kewenangan <strong>Administrator</strong>. Silakan ubah peran Anda di panel samping kiri bawah untuk mengakses.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: CONFIGURASI INSTANSI & GOOGLE */}
          {activeTab === 'konfig' && (
            <div className="space-y-8 animate-fadeIn">
              {role === 'admin' ? (
                <>
                  <SystemConfig
                    pengaturan={pengaturan}
                    googleConfig={googleConfig}
                    onSavePengaturan={handleSavePengaturan}
                    onSaveGoogleConfig={handleSaveGoogleConfig}
                    onSyncLocalToGoogle={handleSyncLocalToGoogle}
                  />
                  <div className="border-t border-slate-200 pt-8">
                    <LetterTypeManager
                      jenisSuratList={jenisSuratList}
                      onSaveJenisSurat={handleSaveJenisSurat}
                      onDeleteJenisSurat={handleDeleteJenisSurat}
                    />
                  </div>
                </>
              ) : (
                <div className="bg-red-50 border border-red-200 p-8 rounded-lg max-w-md mx-auto text-center space-y-3 shadow-md mt-12">
                  <Lock className="w-12 h-12 text-red-600 mx-auto" />
                  <h4 className="font-serif font-bold text-red-800 text-lg uppercase">Akses Ditolak</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Halaman konfigurasi database dan jenis surat resmi dibatasi secara ketat hanya untuk tingkat kewenangan <strong>Administrator</strong>. Silakan ubah peran Anda di panel samping kiri bawah untuk mengakses.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: TENTANG KAMI */}
          {activeTab === 'about' && (
            <div className="animate-fadeIn">
              <AboutApp />
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
