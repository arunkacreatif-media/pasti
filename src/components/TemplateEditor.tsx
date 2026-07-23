import React, { useState, useEffect } from 'react';
import { FileEdit, Save, HelpCircle, Check, Info, FileText } from 'lucide-react';
import { JenisSurat } from '../types';

interface TemplateEditorProps {
  jenisSuratList: JenisSurat[];
  onSaveTemplate: (data: {
    kodeSurat: string;
    namaSurat: string;
    kategori: string;
    formatNomor: string;
    fieldsTambahan: any[];
    redaksional: string;
  }) => Promise<void>;
}

export default function TemplateEditor({ jenisSuratList, onSaveTemplate }: TemplateEditorProps) {
  const [selectedKode, setSelectedKode] = useState<string>('');
  const [redaksional, setRedaksional] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Available variables list for administrators to copy
  const variables = [
    { code: "{nama_penduduk}", desc: "Nama Lengkap Pemohon (CAPS)" },
    { code: "{nik_penduduk}", desc: "16-digit NIK Pemohon" },
    { code: "{tempat_lahir_penduduk}", desc: "Kota/Kabupaten Tempat Lahir" },
    { code: "{tanggal_lahir_penduduk}", desc: "Tanggal Lahir (Format Indonesia)" },
    { code: "{jenis_kelamin_penduduk}", desc: "Jenis Kelamin (Laki-laki/Perempuan)" },
    { code: "{alamat_penduduk}", desc: "Alamat Lengkap Dusun/Kampung" },
    { code: "{rt_rw_penduduk}", desc: "RT/RW (Contoh: 002/001)" },
    { code: "{pekerjaan_penduduk}", desc: "Jenis Pekerjaan" },
    { code: "{status_perkawinan_penduduk}", desc: "Status (Belum Kawin, Kawin, dll)" },
    { code: "{agama_penduduk}", desc: "Agama" },
    { code: "{kewarganegaraan_penduduk}", desc: "Kewarganegaraan (WNI/WNA)" },
    { code: "{nama_ayah_penduduk}", desc: "Nama Ayah Kandung" },
    { code: "{nama_ibu_penduduk}", desc: "Nama Ibu Kandung" },
    { code: "{nomor_surat}", desc: "Nomor Surat Resmi Terbuat" },
    { code: "{hari_ini}", desc: "Tanggal Cetak (Format Indonesia)" },
    { code: "{nama_desa}", desc: "Nama Desa (Setelan)" },
    { code: "{nama_kecamatan}", desc: "Nama Kecamatan (Setelan)" },
    { code: "{nama_kabupaten}", desc: "Nama Kabupaten (Setelan)" },
    { code: "{nama_kepala_desa}", desc: "Nama Kepala Desa (Setelan)" },
    { code: "{nip_kepala_desa}", desc: "NIP Kepala Desa (Setelan)" },
    { code: "{jabatan_penandatangan}", desc: "Jabatan Penandatangan (Setelan)" }
  ];

  // Set default selection on load
  useEffect(() => {
    if (jenisSuratList.length > 0 && !selectedKode) {
      setSelectedKode(jenisSuratList[0].kodeSurat);
    }
  }, [jenisSuratList, selectedKode]);

  // Load redaksional when chosen letter changes
  useEffect(() => {
    const matched = jenisSuratList.find(j => j.kodeSurat === selectedKode);
    if (matched) {
      setRedaksional(matched.redaksional || '');
    }
  }, [selectedKode, jenisSuratList]);

  const handleCopyVar = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedVar(code);
    setTimeout(() => setCopiedVar(null), 2000);
  };

  const handleSave = async () => {
    const matched = jenisSuratList.find(j => j.kodeSurat === selectedKode);
    if (!matched) return;

    setIsSaving(true);
    setSuccessMsg('');
    try {
      await onSaveTemplate({
        kodeSurat: matched.kodeSurat,
        namaSurat: matched.namaSurat,
        kategori: matched.kategori,
        formatNomor: matched.formatNomor,
        fieldsTambahan: matched.fieldsTambahan,
        redaksional: redaksional
      });
      setSuccessMsg(`Redaksional template untuk "${matched.namaSurat}" berhasil disimpan.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan perubahan template.");
    } finally {
      setIsSaving(false);
    }
  };

  const activeSurat = jenisSuratList.find(j => j.kodeSurat === selectedKode);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
        <h2 className="font-serif font-extrabold text-[#0F2A4A] text-2xl tracking-wide uppercase">EDITOR TEMPLATE PERSURATAN DESA</h2>
        <p className="text-xs text-slate-500 font-sans tracking-wide mt-1">
          Halaman khusus Administrator untuk merubah, merombak, dan merancang redaksional isi surat dinas pemerintahan desa. Gunakan HTML dasar untuk merapikan layout tabel atau cetak tebal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Editor Area */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-col space-y-4">
          {successMsg && (
            <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded text-xs font-semibold text-green-800">
              {successMsg}
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">PILIH DOKUMEN YANG AKAN DIEDIT</label>
            <select
              id="editor-select-surat"
              value={selectedKode}
              onChange={(e) => setSelectedKode(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded font-serif text-sm font-bold text-[#0F2A4A] outline-none"
            >
              {jenisSuratList.map(js => (
                <option key={js.kodeSurat} value={js.kodeSurat}>{js.namaSurat} ({js.kodeSurat})</option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Isi Redaksional HTML Template</label>
              <span className="text-[10px] text-slate-400 italic">Mendukung format tag HTML dasar seperti &lt;p&gt;, &lt;strong&gt;, &lt;table&gt;, &lt;tr&gt;, &lt;td&gt;</span>
            </div>
            <textarea
              id="editor-redaksional-textarea"
              rows={16}
              value={redaksional}
              onChange={(e) => setRedaksional(e.target.value)}
              className="w-full text-xs font-mono p-4 bg-slate-900 text-amber-100 border border-slate-700 rounded-lg outline-none focus:border-[#B8860B] leading-relaxed"
            />
          </div>

          {/* Special inputs present in this selected letter type */}
          {activeSurat && activeSurat.fieldsTambahan.length > 0 && (
            <div className="bg-slate-50 p-4 rounded border border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Info className="w-4 h-4 text-[#B8860B]" />
                Placeholder Variabel Tambahan Khusus Surat Ini:
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeSurat.fieldsTambahan.map(f => (
                  <button
                    key={f.name}
                    onClick={() => handleCopyVar(`{${f.name}}`)}
                    className="bg-amber-50/40 hover:bg-amber-100/40 text-[#0F2A4A] border border-[#B8860B]/30 px-2 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-all"
                  >
                    {`{${f.name}}`}
                    {copiedVar === `{${f.name}}` ? <Check className="w-3 h-3 text-green-600" /> : <HelpCircle className="w-3 h-3 text-slate-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              id="btn-save-template-changes"
              onClick={handleSave}
              disabled={isSaving}
              className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2.5 px-6 rounded text-xs flex items-center gap-2 shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? "Menyimpan..." : "Simpan Perubahan Redaksional"}
            </button>
          </div>
        </div>

        {/* Right Side: Available Variables Helper panel */}
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-serif font-bold text-[#0F2A4A] text-sm uppercase tracking-wider">Kamus Variabel Penyelaras</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Klik pada salah satu variabel di bawah ini untuk menyalin kodenya, lalu tempelkan di dalam teks editor.</p>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 divide-y divide-slate-50">
            {variables.map((v) => {
              const isCopied = copiedVar === v.code;
              return (
                <button
                  key={v.code}
                  onClick={() => handleCopyVar(v.code)}
                  className="w-full text-left py-2.5 hover:bg-slate-50 flex justify-between items-center transition-all group border-b border-transparent"
                >
                  <div className="space-y-0.5 pr-2">
                    <span className="text-xs font-bold font-mono text-[#0F2A4A] group-hover:text-[#B8860B] block transition-colors">
                      {v.code}
                    </span>
                    <span className="text-[10px] text-slate-500 block leading-tight">{v.desc}</span>
                  </div>
                  <div className="flex-shrink-0">
                    {isCopied ? (
                      <span className="text-[9px] font-bold text-green-600 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Tersalin
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-400 group-hover:text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded transition-colors font-semibold">
                        Salin
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
