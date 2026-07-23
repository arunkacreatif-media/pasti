import React, { useState } from 'react';
import { 
  Search, 
  User, 
  FileText, 
  FileEdit, 
  Eye, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  ChevronRight,
  Sparkles,
  HelpCircle,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { Penduduk, JenisSurat, LogSurat, PengaturanDesa } from '../types';
import DocumentPreview from './DocumentPreview';

interface LetterStepperProps {
  pendudukList: Penduduk[];
  jenisSuratList: JenisSurat[];
  pengaturan: PengaturanDesa;
  onCreateLogSurat: (data: {
    nik: string;
    namaPenduduk: string;
    kodeJenisSurat: string;
    namaJenisSurat: string;
    detailTambahan: Record<string, string>;
    nomorSurat?: string;
  }) => Promise<LogSurat>;
  onUploadDrive: (nomorSurat: string, kodeVerifikasi: string, htmlContent?: string) => Promise<void>;
  logList: LogSurat[];
}

export default function LetterStepper({
  pendudukList,
  jenisSuratList,
  pengaturan,
  onCreateLogSurat,
  onUploadDrive,
  logList
}: LetterStepperProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);
  
  // Selection States
  const [selectedPenduduk, setSelectedPenduduk] = useState<Penduduk | null>(null);
  const [selectedSurat, setSelectedSurat] = useState<JenisSurat | null>(null);
  
  // Dynamic Form Values
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  
  // Generated Log State
  const [generatedLog, setGeneratedLog] = useState<LogSurat | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [pdfGenerated, setPdfGenerated] = useState<boolean>(false);

  // Official Letter Numbering States (Tata Naskah Dinas Desa)
  const [kelompokSurat, setKelompokSurat] = useState<string>('Surat Kependudukan');
  const [isMediasiSengketa, setIsMediasiSengketa] = useState<boolean>(false);
  const [kodeKlasifikasi, setKodeKlasifikasi] = useState<string>('400.8');
  const [nomorUrut, setNomorUrut] = useState<number>(1);
  const [tanggalSurat, setTanggalSurat] = useState<string>('2026-07-13');

  const KELOMPOK_SURAT_MAP: Record<string, string> = {
    'Surat Kependudukan': '400.8',
    'Surat Pendidikan': '400.1',
    'Surat Kesehatan': '400.5',
    'Surat Sosial': '400.4',
    'Surat Pemerintahan Desa': '100.3',
    'Surat Pertanian': '500.1',
    'Surat UMKM': '500',
    'Surat Pertanahan': '300.2',
  };

  const getRomanMonth = (month: number): string => {
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    return roman[month - 1] || 'I';
  };

  // Helper to calculate recommended sequence number based on existing logs
  const getRecommendedSequence = (classification: string, dateStr: string) => {
    const year = new Date(dateStr).getFullYear() || 2026;
    let highestNo = 0;
    logList.forEach(log => {
      const parts = log.nomorSurat.split('/');
      if (parts.length >= 5) {
        const logYear = parseInt(parts[4]) || new Date(log.tanggalDibuat).getFullYear();
        const logClass = parts[1];
        if (logClass === classification && logYear === year) {
          const serial = parseInt(parts[0]);
          if (serial > highestNo) {
            highestNo = serial;
          }
        }
      }
    });
    return highestNo + 1;
  };

  // Recalculate default recommended nomor urut whenever classification or date changes
  React.useEffect(() => {
    if (currentStep === 3 && selectedSurat) {
      const rec = getRecommendedSequence(kodeKlasifikasi, tanggalSurat);
      setNomorUrut(rec);
    }
  }, [kodeKlasifikasi, tanggalSurat, currentStep]);

  // Search & Filters
  const [searchPenduduk, setSearchPenduduk] = useState<string>('');
  const [searchSurat, setSearchSurat] = useState<string>('');
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');

  const categories = [
    'Semua',
    'Kependudukan',
    'Sosial Ekonomi',
    'Pertanahan',
    'Hukum',
    'Pendidikan',
    'Ketenagakerjaan',
    'Perizinan',
    'Internal'
  ];

  // Handlers
  const handleSelectPenduduk = (p: Penduduk) => {
    setSelectedPenduduk(p);
    setSearchPenduduk('');
    setCurrentStep(2);
  };

  const handleSelectSurat = (s: JenisSurat) => {
    setSelectedSurat(s);
    // Initialize default values for extra fields
    const initialVals: Record<string, string> = {};
    s.fieldsTambahan.forEach(field => {
      initialVals[field.name] = field.defaultValue || '';
    });
    setFormValues(initialVals);

    // Intelligent classification auto-fill
    let defaultKelompok = 'Surat Kependudukan';
    let defaultKode = '400.8';

    if (s.kategori === 'Kependudukan') {
      defaultKelompok = 'Surat Kependudukan';
      defaultKode = '400.8';
    } else if (s.kategori === 'Pendidikan') {
      defaultKelompok = 'Surat Pendidikan';
      defaultKode = '400.1';
    } else if (s.kategori === 'Pertanahan') {
      defaultKelompok = 'Surat Pertanahan';
      defaultKode = '300.2'; // default pertanahan lain
    } else if (s.kategori === 'Internal' || s.kategori === 'Hukum') {
      defaultKelompok = 'Surat Pemerintahan Desa';
      defaultKode = '100.3';
    } else if (s.kategori === 'Sosial Ekonomi') {
      const isSku = s.kodeSurat === 'SKU' || s.namaSurat.toLowerCase().includes('usaha') || s.namaSurat.toLowerCase().includes('umkm');
      if (isSku) {
        defaultKelompok = 'Surat UMKM';
        defaultKode = '500';
      } else {
        defaultKelompok = 'Surat Sosial';
        defaultKode = '400.4';
      }
    } else if (s.namaSurat.toLowerCase().includes('tani') || s.namaSurat.toLowerCase().includes('kebun') || s.namaSurat.toLowerCase().includes('sawah')) {
      defaultKelompok = 'Surat Pertanian';
      defaultKode = '500.1';
    } else if (s.namaSurat.toLowerCase().includes('sehat') || s.namaSurat.toLowerCase().includes('sakit') || s.namaSurat.toLowerCase().includes('dokter') || s.namaSurat.toLowerCase().includes('puskesmas')) {
      defaultKelompok = 'Surat Kesehatan';
      defaultKode = '400.5';
    }

    setKelompokSurat(defaultKelompok);
    setKodeKlasifikasi(defaultKode);
    setIsMediasiSengketa(false);

    // Current local date (default to 2026-07-13)
    const todayStr = '2026-07-13'; 
    setTanggalSurat(todayStr);

    const rec = getRecommendedSequence(defaultKode, todayStr);
    setNomorUrut(rec);

    setCurrentStep(3);
  };

  const handleInputChange = (fieldName: string, value: string) => {
    setFormValues(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPenduduk || !selectedSurat) return;

    setIsGenerating(true);
    setPdfGenerated(false);

    // Format final official letter number
    const formattedNomorUrut = String(nomorUrut).padStart(3, '0');
    const dateObj = new Date(tanggalSurat);
    const romanMonth = getRomanMonth(dateObj.getMonth() + 1);
    const selectedYear = dateObj.getFullYear() || 2026;
    const kodeWilayah = pengaturan.kodeWilayahDesa || '';

    const isKodeWilayahValid = !!kodeWilayah && kodeWilayah.trim() !== '';
    if (!isKodeWilayahValid) {
      alert("Kritikal: Kode Wilayah Desa belum diatur! Silakan isi terlebih dahulu di tab Pengaturan.");
      setIsGenerating(false);
      return;
    }

    const generatedNomorSurat = `${formattedNomorUrut}/${kodeKlasifikasi}/${kodeWilayah}/${romanMonth}/${selectedYear}`;

    try {
      const log = await onCreateLogSurat({
        nik: selectedPenduduk.nik,
        namaPenduduk: selectedPenduduk.namaLengkap,
        kodeJenisSurat: selectedSurat.kodeSurat,
        namaJenisSurat: selectedSurat.namaSurat,
        detailTambahan: formValues,
        nomorSurat: generatedNomorSurat
      });
      setGeneratedLog(log);
      setCurrentStep(4);
    } catch (err) {
      console.error(err);
      alert("Gagal melakukan pencatatan / locking nomor surat.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUploadDrive = async (htmlContent?: string) => {
    if (!generatedLog) return;
    setIsGenerating(true);
    try {
      await onUploadDrive(generatedLog.nomorSurat, generatedLog.kodeVerifikasi, htmlContent);
      setPdfGenerated(true);
    } catch (err) {
      console.error(err);
      alert("Gagal mengunggah file PDF digital ke folder Drive Desa.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetWizard = () => {
    setSelectedPenduduk(null);
    setSelectedSurat(null);
    setFormValues({});
    setGeneratedLog(null);
    setPdfGenerated(false);
    setCurrentStep(1);
  };

  // Filtering Lists
  const filteredPenduduk = searchPenduduk 
    ? pendudukList.filter(p => 
        p.namaLengkap.toLowerCase().includes(searchPenduduk.toLowerCase()) || 
        p.nik.includes(searchPenduduk)
      )
    : [];

  const filteredSurat = jenisSuratList.filter(s => {
    const matchesSearch = s.namaSurat.toLowerCase().includes(searchSurat.toLowerCase()) || 
                          s.kodeSurat.toLowerCase().includes(searchSurat.toLowerCase());
    const matchesCat = selectedKategori === 'Semua' || s.kategori === selectedKategori;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Visual Stepper Progress Bar */}
      <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
        <div className="flex justify-between items-center max-w-4xl mx-auto relative">
          {/* Connector Line behind steps */}
          <div className="absolute left-6 right-6 top-5 h-0.5 bg-slate-200 -z-0">
            <div 
              className="h-full bg-[#B8860B] transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
            ></div>
          </div>

          {[
            { step: 1, label: "Verifikasi NIK", desc: "Pilih Penduduk" },
            { step: 2, label: "Pilih Surat", desc: "Kategori Surat" },
            { step: 3, label: "Form Dinamis", desc: "Isi Variabel Tambahan" },
            { step: 4, label: "Pratinjau & Cetak", desc: "Cetak Dokumen Resmi" }
          ].map((s) => (
            <div key={s.step} className="flex flex-col items-center z-10 relative">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 ${
                  currentStep === s.step
                    ? 'bg-[#0F2A4A] border-[#B8860B] text-[#C5A85C] shadow-lg scale-110'
                    : currentStep > s.step
                    ? 'bg-[#B8860B] border-[#B8860B] text-slate-900'
                    : 'bg-white border-slate-300 text-slate-500'
                }`}
              >
                {currentStep > s.step ? "✓" : s.step}
              </div>
              <span className="text-xs font-bold font-serif text-[#0F2A4A] mt-2 block tracking-wide">{s.label}</span>
              <span className="text-[10px] text-slate-500 font-sans tracking-wide">{s.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: PILIH PENDUDUK */}
      {currentStep === 1 && (
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h3 className="font-serif font-extrabold text-[#0F2A4A] text-xl uppercase tracking-wide">PENCARIAN BIODATA PENDUDUK</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cari penduduk menggunakan NIK (16 digit) atau Nama Lengkap untuk otomatis memuat seluruh variabel data kependudukan resmi.
            </p>
          </div>

          <div className="relative max-w-lg mx-auto">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </span>
            <input
              id="stepper-search-penduduk"
              type="text"
              placeholder="Ketik NIK atau Nama Lengkap Penduduk..."
              value={searchPenduduk}
              onChange={(e) => setSearchPenduduk(e.target.value)}
              className="pl-10 pr-4 py-3 w-full border-2 border-slate-200 rounded-lg outline-none focus:border-[#0F2A4A] focus:ring-1 focus:ring-[#0F2A4A] text-sm"
              autoFocus
            />
          </div>

          {/* Autocomplete Results Box */}
          {searchPenduduk && (
            <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden divide-y divide-slate-100">
              {filteredPenduduk.length > 0 ? (
                filteredPenduduk.map((p, idx) => (
                  <button
                    id={`stepper-select-p-${p.nik}`}
                    key={`${p.nik}-${idx}`}
                    onClick={() => handleSelectPenduduk(p)}
                    className="w-full text-left p-4 hover:bg-amber-50/30 flex justify-between items-center transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#0F2A4A]/5 rounded-full flex items-center justify-center text-[#0F2A4A]">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 group-hover:text-[#0F2A4A]">{p.namaLengkap}</h4>
                        <p className="text-xs text-slate-500 font-mono tracking-wider">NIK: {p.nik} | Pekerjaan: {p.pekerjaan}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#B8860B] font-bold">
                      Pilih <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-sm font-sans">
                  Penduduk tidak ditemukan. Silakan registrasikan penduduk terlebih dahulu di menu <strong>Database Penduduk</strong>.
                </div>
              )}
            </div>
          )}

          {/* Recent selection card (if previously selected) */}
          {selectedPenduduk && !searchPenduduk && (
            <div className="max-w-xl mx-auto bg-amber-50/20 border border-[#B8860B]/30 p-4 rounded-lg flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#0F2A4A] text-[#C5A85C] rounded-full flex items-center justify-center font-bold">
                  ✓
                </div>
                <div>
                  <h4 className="font-semibold text-[#0F2A4A]">Penduduk Terpilih: {selectedPenduduk.namaLengkap}</h4>
                  <p className="text-xs font-mono text-slate-600">NIK: {selectedPenduduk.nik} | RT/RW: {selectedPenduduk.rtRw}</p>
                </div>
              </div>
              <button
                id="btn-next-step-2"
                onClick={() => setCurrentStep(2)}
                className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] py-2 px-4 rounded text-xs font-semibold flex items-center gap-2 transition-all border border-[#B8860B]/50"
              >
                Lanjutkan <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: PILIH JENIS SURAT */}
      {currentStep === 2 && (
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <button
                id="btn-back-step-1"
                onClick={() => setCurrentStep(1)}
                className="text-xs font-semibold text-[#0F2A4A] hover:text-[#B8860B] flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Pilih Penduduk
              </button>
              <h3 className="font-serif font-extrabold text-[#0F2A4A] text-lg uppercase tracking-wide mt-2">PILIP JENIS SURAT PEMERINTAHAN (34 JENIS)</h3>
              <p className="text-xs text-slate-500 mt-0.5">Penduduk terpilih: <strong className="text-slate-800">{selectedPenduduk?.namaLengkap} ({selectedPenduduk?.nik})</strong></p>
            </div>
            
            {/* Search filter in grid */}
            <input
              id="search-surat-wizard"
              type="text"
              placeholder="Cari surat atau nomor kode..."
              value={searchSurat}
              onChange={(e) => setSearchSurat(e.target.value)}
              className="py-1.5 px-3 w-64 border border-slate-300 rounded text-sm outline-none focus:border-[#0F2A4A]"
            />
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedKategori(cat)}
                className={`py-1.5 px-3 text-xs font-semibold rounded tracking-wide transition-all ${
                  selectedKategori === cat
                    ? 'bg-[#0F2A4A] text-[#C5A85C] border border-[#B8860B]/40 shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Letters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSurat.map((s, idx) => {
              const isSelected = selectedSurat?.kodeSurat === s.kodeSurat;
              return (
                <button
                  id={`stepper-select-surat-${s.kodeSurat}`}
                  key={`${s.kodeSurat}-${idx}`}
                  onClick={() => handleSelectSurat(s)}
                  className={`text-left p-4 rounded-lg border-2 transition-all flex flex-col justify-between h-36 ${
                    isSelected
                      ? 'border-[#B8860B] bg-amber-50/10 shadow-md'
                      : 'border-slate-200 hover:border-[#0F2A4A]/40 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#B8860B] bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {s.kategori}
                    </span>
                    <h4 className="font-serif font-bold text-[#0F2A4A] text-sm leading-tight mt-2.5">
                      {s.namaSurat}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wide mt-1">Format: {s.formatNomor}</p>
                  </div>
                  <div className="text-right w-full text-[11px] font-bold text-[#0F2A4A] flex items-center justify-end gap-1 mt-2">
                    Lanjut <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: ISI FORMULIR DINAMIS */}
      {currentStep === 3 && selectedSurat && selectedPenduduk && (
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md space-y-6">
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <button
                id="btn-back-step-2"
                onClick={() => setCurrentStep(2)}
                className="text-xs font-semibold text-[#0F2A4A] hover:text-[#B8860B] flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Pilih Jenis Surat
              </button>
              <h3 className="font-serif font-extrabold text-[#0F2A4A] text-lg uppercase tracking-wide mt-2">
                VARIABEL KHUSUS: {selectedSurat.namaSurat.toUpperCase()}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Silakan lengkapi kolom isian dinamis di bawah ini khusus untuk memenuhi redaksional jenis surat ini.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded text-xs text-slate-700 font-sans space-y-1">
              <p>Pemohon: <strong>{selectedPenduduk.namaLengkap}</strong></p>
              <p>NIK: <span className="font-mono font-semibold">{selectedPenduduk.nik}</span></p>
            </div>
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-6 max-w-xl mx-auto">
            {selectedSurat.fieldsTambahan.length > 0 ? (
              <div className="space-y-4">
                {selectedSurat.fieldsTambahan.map((field, idx) => (
                  <div key={`${field.name}-${idx}`} className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>

                    {field.type === 'select' ? (
                      <select
                        id={`dynamic-field-${field.name}`}
                        value={formValues[field.name] || ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        className="w-full text-sm p-2.5 bg-slate-50 border border-slate-300 rounded focus:border-[#0F2A4A] outline-none"
                        required={field.required}
                      >
                        <option value="">-- Pilih {field.label} --</option>
                        {field.options?.map((opt, idx) => (
                          <option key={`${opt}-${idx}`} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        id={`dynamic-field-${field.name}`}
                        rows={3}
                        value={formValues[field.name] || ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        placeholder={`Ketik ${field.label.toLowerCase()}...`}
                        className="w-full text-sm p-2.5 bg-slate-50 border border-slate-300 rounded focus:border-[#0F2A4A] outline-none"
                        required={field.required}
                      />
                    ) : (
                      <input
                        id={`dynamic-field-${field.name}`}
                        type={field.type}
                        value={formValues[field.name] || ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        placeholder={`Ketik ${field.label.toLowerCase()}...`}
                        className="w-full text-sm p-2.5 bg-slate-50 border border-slate-300 rounded focus:border-[#0F2A4A] outline-none"
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-amber-50/20 border border-[#B8860B]/20 p-6 rounded-lg text-center text-slate-600 text-sm">
                Jenis surat ini tidak memerlukan kolom isian tambahan. Semua redaksional akan otomatis disinkronkan dari pangkalan data penduduk dan instansi desa.
              </div>
            )}

            {/* Seksi Penomoran Surat Resmi (Tata Naskah Dinas Desa) */}
            <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2 mb-2">
                <FileCheck2 className="text-[#B8860B] w-5 h-5" />
                <h4 className="font-serif font-bold text-sm text-[#0F2A4A] uppercase tracking-wider">
                  Seksi Penomoran Surat Resmi (Tata Naskah Dinas Desa)
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Kelompok Surat Dropdown */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kelompok Surat / Klasifikasi *
                  </label>
                  <select
                    id="select-kelompok-surat"
                    value={kelompokSurat}
                    onChange={(e) => {
                      const val = e.target.value;
                      setKelompokSurat(val);
                      if (val === 'Surat Pertanahan') {
                        setKodeKlasifikasi(isMediasiSengketa ? '300.2.7' : '300.2');
                      } else {
                        setKodeKlasifikasi(KELOMPOK_SURAT_MAP[val] || '');
                      }
                    }}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  >
                    <option value="Surat Kependudukan">Surat Kependudukan (400.8)</option>
                    <option value="Surat Pendidikan">Surat Pendidikan (400.1)</option>
                    <option value="Surat Kesehatan">Surat Kesehatan (400.5)</option>
                    <option value="Surat Sosial">Surat Sosial (400.4)</option>
                    <option value="Surat Pemerintahan Desa">Surat Pemerintahan Desa (100.3)</option>
                    <option value="Surat Pertanian">Surat Pertanian (500.1)</option>
                    <option value="Surat UMKM">Surat UMKM (500)</option>
                    <option value="Surat Pertanahan">Surat Pertanahan (Bercabang)</option>
                    <option value="Lainnya">Lainnya / Kustom</option>
                  </select>
                </div>

                {/* Custom/Manual Klasifikasi Input */}
                {kelompokSurat === 'Lainnya' ? (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Kode Klasifikasi Kustom *
                    </label>
                    <input
                      id="input-kustom-klasifikasi"
                      type="text"
                      value={kodeKlasifikasi}
                      onChange={(e) => setKodeKlasifikasi(e.target.value)}
                      placeholder="Contoh: 100 / 400"
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono font-bold"
                      required
                    />
                  </div>
                ) : kelompokSurat === 'Surat Pertanahan' ? (
                  <div className="bg-amber-50/50 p-2 text-slate-700 rounded border border-amber-200">
                    <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1">
                      Tipe Urusan Pertanahan *
                    </label>
                    <div className="flex gap-4 mt-1.5 font-sans font-semibold">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="pertanahan-type"
                          checked={isMediasiSengketa}
                          onChange={() => {
                            setIsMediasiSengketa(true);
                            setKodeKlasifikasi('300.2.7');
                          }}
                          className="accent-[#0F2A4A]"
                        />
                        Mediasi Sengketa (300.2.7)
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="pertanahan-type"
                          checked={!isMediasiSengketa}
                          onChange={() => {
                            setIsMediasiSengketa(false);
                            setKodeKlasifikasi('300.2');
                          }}
                          className="accent-[#0F2A4A]"
                        />
                        Urusan Lainnya (300.2)
                      </label>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Kode Klasifikasi Terpilih (Otomatis)
                    </label>
                    <input
                      type="text"
                      value={kodeKlasifikasi}
                      disabled
                      className="w-full text-xs p-2 bg-slate-100 text-slate-500 border border-slate-200 rounded font-mono font-bold cursor-not-allowed"
                    />
                  </div>
                )}

                {/* Tanggal Pembuatan Surat & Bulan Romawi */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tanggal Pembuatan Surat *
                  </label>
                  <input
                    id="input-tanggal-surat"
                    type="date"
                    value={tanggalSurat}
                    onChange={(e) => setTanggalSurat(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* Nomor Urut Input */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                      Nomor Urut Surat (Leading Zeros) *
                    </label>
                    <span className="text-[9px] text-slate-500 font-semibold font-sans">
                      Rekomendasi Terakhir: {getRecommendedSequence(kodeKlasifikasi, tanggalSurat) - 1}
                    </span>
                  </div>
                  <input
                    id="input-nomor-urut"
                    type="number"
                    min={1}
                    value={nomorUrut}
                    onChange={(e) => setNomorUrut(parseInt(e.target.value) || 1)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-bold"
                    required
                  />
                </div>
              </div>

              {/* Live Preview Badge */}
              <div className="bg-slate-950 text-white p-3.5 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border border-slate-800 shadow-inner">
                <div>
                  <span className="text-[9px] font-mono text-[#C5A85C] uppercase tracking-widest block font-bold">
                    DRAF PRATINJAU NOMOR RESMI
                  </span>
                  <span className="font-mono font-bold text-sm tracking-wider text-white">
                    Nomor : {String(nomorUrut).padStart(3, '0')}/{kodeKlasifikasi}/{pengaturan.kodeWilayahDesa || '35.20.01.2001'}/{getRomanMonth(new Date(tanggalSurat).getMonth() + 1)}/{new Date(tanggalSurat).getFullYear() || 2026}
                  </span>
                </div>
                <div className="text-[9px] text-slate-400 font-sans leading-relaxed md:text-right">
                  <span className="block font-bold">Rincian Segmen:</span>
                  <span className="font-mono text-[#C5A85C]">
                    {String(nomorUrut).padStart(3, '0')} (Urutan) / {kodeKlasifikasi} (Klasifikasi) / {pengaturan.kodeWilayahDesa || '35.20.01.2001'} (Wilayah) / {getRomanMonth(new Date(tanggalSurat).getMonth() + 1)} ({new Date(tanggalSurat).toLocaleDateString('id-ID', {month: 'long'})}) / {new Date(tanggalSurat).getFullYear() || 2026}
                  </span>
                </div>
              </div>

              {/* Warning block if Kode Wilayah Desa is empty */}
              {(!pengaturan.kodeWilayahDesa || pengaturan.kodeWilayahDesa.trim() === '') && (
                <div className="bg-red-50 border-l-4 border-red-600 p-3 rounded text-red-800 flex items-start gap-2.5 shadow-sm">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-xs">KODE WILAYAH DESA BELUM DIATUR</h5>
                    <p className="text-[10px] leading-relaxed">
                      Sesuai tata naskah dinas resmi, pembuatan nomor surat membutuhkan Kode Wilayah Desa yang valid.
                      Silakan lengkapi terlebih dahulu di menu <strong>Pengaturan</strong> sebelum menerbitkan surat ini.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Stepper Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                id="btn-wizard-submit"
                type="submit"
                disabled={isGenerating}
                className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2 px-6 rounded text-xs flex items-center gap-2 shadow-md transition-all disabled:opacity-50"
              >
                {isGenerating ? "Menerbitkan..." : "Sahkan & Buat Draf Surat"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 4: PRATINJAU & CETAK */}
      {currentStep === 4 && generatedLog && selectedSurat && selectedPenduduk && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg border border-[#B8860B]/20 shadow flex justify-between items-center">
            <div className="flex items-center gap-2">
              <CheckCircle className="text-green-600 w-5 h-5" />
              <span className="text-sm font-semibold text-slate-800">
                Surat Resmi Berhasil Disinkronkan dengan Kode Registrasi: <strong className="font-mono text-[#0F2A4A]">{generatedLog.kodeVerifikasi}</strong>
              </span>
            </div>
            <button
              id="btn-buat-surat-baru"
              onClick={handleResetWizard}
              className="text-xs font-semibold text-[#B8860B] hover:text-[#0F2A4A] border border-[#B8860B]/40 py-1.5 px-3 rounded hover:bg-[#0F2A4A]/5 transition-all"
            >
              Ulang / Buat Surat Baru
            </button>
          </div>

          <DocumentPreview
            pengaturan={pengaturan}
            penduduk={selectedPenduduk}
            jenisSurat={selectedSurat}
            logSurat={generatedLog}
            onGeneratePdf={handleUploadDrive}
            isGenerating={isGenerating}
            pdfGenerated={pdfGenerated}
          />
        </div>
      )}
    </div>
  );
}
