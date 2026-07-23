import React, { useState } from 'react';
import { Plus, Trash, Trash2, Edit2, ShieldAlert, CheckCircle, X, HelpCircle, Save } from 'lucide-react';
import { JenisSurat, FieldTambahanDef } from '../types';

interface LetterTypeManagerProps {
  jenisSuratList: JenisSurat[];
  onSaveJenisSurat: (data: any) => Promise<void>;
  onDeleteJenisSurat: (kode: string) => Promise<void>;
}

export default function LetterTypeManager({
  jenisSuratList,
  onSaveJenisSurat,
  onDeleteJenisSurat
}: LetterTypeManagerProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSurat, setEditingSurat] = useState<JenisSurat | null>(null);

  // Form Fields State
  const [kodeSurat, setKodeSurat] = useState('');
  const [namaSurat, setNamaSurat] = useState('');
  const [kategori, setKategori] = useState<JenisSurat['kategori']>('Kependudukan');
  const [formatNomor, setFormatNomor] = useState('{no}/DS-{kode}/{bulan_romawi}/{tahun}');
  const [redaksional, setRedaksional] = useState('');
  
  // Dynamic fields addition state
  const [fieldsTambahan, setFieldsTambahan] = useState<FieldTambahanDef[]>([]);

  // State to manage individual new field inputs
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<FieldTambahanDef['type']>('text');
  const [newFieldOptions, setNewFieldOptions] = useState(''); // comma-separated

  // Feedback notifications
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [deletingKode, setDeletingKode] = useState<string | null>(null);

  const resetForm = () => {
    setKodeSurat('');
    setNamaSurat('');
    setKategori('Kependudukan');
    setFormatNomor('{no}/DS-{kode}/{bulan_romawi}/{tahun}');
    setRedaksional('');
    setFieldsTambahan([]);
    setNewFieldName('');
    setNewFieldLabel('');
    setNewFieldType('text');
    setNewFieldOptions('');
    setEditingSurat(null);
    setErrorMsg('');
  };

  const handleOpenAddForm = () => {
    resetForm();
    setRedaksional(`<p>Yang bertanda tangan di bawah ini Kepala Desa Sukamaju, menerangkan bahwa penduduk tersebut di atas benar merupakan warga kami.</p>\n<p>Demikian Surat Keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>`);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (js: JenisSurat) => {
    setEditingSurat(js);
    setKodeSurat(js.kodeSurat);
    setNamaSurat(js.namaSurat);
    setKategori(js.kategori);
    setFormatNomor(js.formatNomor);
    setRedaksional(js.redaksional || '');
    setFieldsTambahan(js.fieldsTambahan || []);
    setErrorMsg('');
    setIsFormOpen(true);
  };

  // Add field to the temporary list
  const handleAddExtraField = () => {
    if (!newFieldName || !newFieldLabel) {
      alert("Nama field teknis dan Label form wajib diisi.");
      return;
    }
    const cleanName = newFieldName.toLowerCase().replace(/[^a-z0-9_]/g, '');
    
    // Check duplication
    if (fieldsTambahan.some(f => f.name === cleanName)) {
      alert("Nama field teknis sudah digunakan. Silakan pilih nama lain.");
      return;
    }

    const field: FieldTambahanDef = {
      name: cleanName,
      label: newFieldLabel,
      type: newFieldType,
      required: true
    };

    if (newFieldType === 'select' && newFieldOptions) {
      field.options = newFieldOptions.split(',').map(o => o.trim());
    }

    setFieldsTambahan([...fieldsTambahan, field]);
    
    // Reset field creator inputs
    setNewFieldName('');
    setNewFieldLabel('');
    setNewFieldType('text');
    setNewFieldOptions('');
  };

  const handleRemoveExtraField = (index: number) => {
    setFieldsTambahan(fieldsTambahan.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!kodeSurat || !namaSurat) {
      setErrorMsg("Harap isi Kode Surat dan Nama Surat.");
      return;
    }

    const cleanKode = kodeSurat.toUpperCase().replace(/[^A-Z0-9_]/g, '_');

    try {
      await onSaveJenisSurat({
        kodeSurat: cleanKode,
        namaSurat,
        kategori,
        formatNomor,
        fieldsTambahan,
        redaksional
      });
      setSuccessMsg(`Jenis Surat "${namaSurat}" berhasil disimpan ke dalam sistem.`);
      setIsFormOpen(false);
      resetForm();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan konfigurasi jenis surat.");
    }
  };

  const handleDelete = async (kode: string) => {
    try {
      await onDeleteJenisSurat(kode);
      setSuccessMsg("Jenis Surat berhasil dihapus dari sistem.");
      setDeletingKode(null);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menghapus jenis surat.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
        <div>
          <h2 className="font-serif font-extrabold text-[#0F2A4A] text-2xl tracking-wide uppercase">KONFIGURASI PERSURATAN & METADATA</h2>
          <p className="text-xs text-slate-500 font-sans tracking-wide mt-1">
            Halaman khusus Administrator untuk mendaftarkan kategori surat dinas baru, merubah sistem penomoran, dan menambahkan input field dinamis.
          </p>
        </div>
        <button
          id="btn-tambah-jenis-surat"
          onClick={handleOpenAddForm}
          className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2 px-4 rounded flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Tambah Jenis Surat Baru
        </button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded shadow flex items-center gap-3">
          <CheckCircle className="text-green-600 w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold text-green-800">{successMsg}</span>
        </div>
      )}

      {errorMsg && !isFormOpen && (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded shadow flex items-center gap-3">
          <ShieldAlert className="text-red-600 w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold text-red-800">{errorMsg}</span>
        </div>
      )}

      {/* Main Table View */}
      <div className="bg-white rounded-lg border border-[#B8860B]/20 shadow-md overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <span className="text-xs font-bold font-mono text-slate-500 uppercase">DAFTAR KATEGORI SURAT DESA</span>
          <span className="text-xs font-bold font-mono text-[#0F2A4A]">TOTAL: {jenisSuratList.length} DRAF SURAT</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0F2A4A]/5 border-b border-[#B8860B]/20">
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Kode Surat</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Nama Surat resmi</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Kategori</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase">Sistem Penomoran Surat</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase text-center">Jumlah Field Tambahan</th>
                <th className="py-3 px-4 font-serif text-xs font-bold tracking-wider text-[#0F2A4A] uppercase text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {jenisSuratList.map((js, idx) => (
                <tr key={`${js.kodeSurat}-${idx}`} className="hover:bg-amber-50/20 transition-all">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{js.kodeSurat}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#0F2A4A]">{js.namaSurat}</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-[#0F2A4A]/10 border border-[#0F2A4A]/20 text-[#0F2A4A] px-2 py-0.5 rounded font-medium">
                      {js.kategori}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{js.formatNomor}</td>
                  <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-700">
                    {js.fieldsTambahan ? js.fieldsTambahan.length : 0} Field
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        id={`btn-edit-js-${js.kodeSurat}`}
                        onClick={() => handleOpenEditForm(js)}
                        className="p-1 text-slate-600 hover:text-[#0F2A4A] hover:bg-slate-100 rounded transition-colors"
                        title="Edit Konfigurasi"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        id={`btn-delete-js-${js.kodeSurat}`}
                        onClick={() => setDeletingKode(js.kodeSurat)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Hapus Surat"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Warning Modal */}
      {deletingKode && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border-2 border-red-600 max-w-md w-full shadow-2xl p-6 relative">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <ShieldAlert className="w-8 h-8" />
              <h3 className="font-serif font-bold text-lg">Peringatan: Penghapusan Template</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Apakah Anda yakin ingin menghapus template surat <strong className="font-mono text-red-600">{deletingKode}</strong>? 
              Tindakan ini akan menghapus permanen template surat, draf redaksional, dan seluruh skema form input dari sistem.
            </p>
            <div className="flex justify-end gap-3">
              <button
                id="btn-cancel-del-js"
                onClick={() => setDeletingKode(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs transition-all"
              >
                Batal
              </button>
              <button
                id="btn-confirm-del-js"
                onClick={() => handleDelete(deletingKode)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded text-xs transition-all"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Dialog Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg border border-[#B8860B]/30 max-w-3xl w-full shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-[#0F2A4A] text-white p-5 border-b border-[#B8860B]/30 flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#C5A85C]">
                  {editingSurat ? "UBAH METADATA JENIS SURAT" : "DAFTARKAN JENIS SURAT BARU"}
                </h3>
                <p className="text-[11px] text-slate-300">Setiap surat didaftarkan dengan kode unik, skema form variabel, dan format nomor otomatis.</p>
              </div>
              <button onClick={resetForm} className="text-slate-300 hover:text-white p-1 rounded hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {errorMsg && (
                <div className="bg-red-50 border-l-4 border-red-600 p-3 rounded text-xs font-semibold text-red-800 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kode Surat */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kode Surat (Teknis Unik) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-js-kode"
                    type="text"
                    value={kodeSurat}
                    onChange={(e) => setKodeSurat(e.target.value.toUpperCase().replace(/\s+/g, '_'))}
                    placeholder="Contoh: SURAT_HIBAH"
                    disabled={!!editingSurat}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono font-bold"
                    required
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Menggunakan kapital dan underscore, tidak boleh pakai spasi.</p>
                </div>

                {/* Nama Surat */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nama Resmi Surat <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-js-nama"
                    type="text"
                    value={namaSurat}
                    onChange={(e) => setNamaSurat(e.target.value)}
                    placeholder="Contoh: Surat Keterangan Hibah Ternak"
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* Kategori */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kategori Layanan <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="form-js-kategori"
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as JenisSurat['kategori'])}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  >
                    <option value="Kependudukan">Kependudukan & Identitas</option>
                    <option value="Sosial Ekonomi">Sosial Ekonomi</option>
                    <option value="Pertanahan">Pertanahan</option>
                    <option value="Hukum">Kepolisian & Hukum</option>
                    <option value="Pendidikan">Pendidikan</option>
                    <option value="Ketenagakerjaan">Ketenagakerjaan</option>
                    <option value="Perizinan">Kegiatan & Perizinan Desa</option>
                    <option value="Internal">Administrasi Internal Desa</option>
                  </select>
                </div>

                {/* Format Nomor Surat */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sistem Penomoran Otomatis <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-js-format"
                    type="text"
                    value={formatNomor}
                    onChange={(e) => setFormatNomor(e.target.value)}
                    placeholder="{no}/DS-{kode}/{bulan_romawi}/{tahun}"
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
                    required
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Gunakan variabel placeholder: <code className="font-mono text-slate-600">{`{no}`}</code>, <code className="font-mono text-slate-600">{`{kode}`}</code>, <code className="font-mono text-slate-600">{`{bulan_romawi}`}</code>, <code className="font-mono text-slate-600">{`{tahun}`}</code>.</p>
                </div>
              </div>

              {/* DYNAMIC FORM BUILDER PANEL */}
              <div className="bg-slate-50 p-4 rounded border border-slate-200 mt-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 pb-2 border-b border-slate-200">
                  Perancang Formulir Isian Tambahan (Dynamic Inputs)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end bg-white p-3 rounded border border-slate-200">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Kode Isian (Tanpa spasi)</label>
                    <input
                      id="js-new-field-name"
                      type="text"
                      placeholder="e.g. luas_tanah"
                      value={newFieldName}
                      onChange={(e) => setNewFieldName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                      className="w-full text-xs p-2 border border-slate-300 rounded outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Label Formulir</label>
                    <input
                      id="js-new-field-label"
                      type="text"
                      placeholder="e.g. Luas Tanah (m²)"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                      className="w-full text-xs p-2 border border-slate-300 rounded outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Tipe Input</label>
                    <select
                      id="js-new-field-type"
                      value={newFieldType}
                      onChange={(e) => setNewFieldType(e.target.value as FieldTambahanDef['type'])}
                      className="w-full text-xs p-2 border border-slate-300 rounded outline-none"
                    >
                      <option value="text">Teks Singkat (Text)</option>
                      <option value="number">Angka (Number)</option>
                      <option value="date">Tanggal (Date)</option>
                      <option value="textarea">Teks Panjang (Textarea)</option>
                      <option value="select">Dropdown Pilihan (Select)</option>
                    </select>
                  </div>
                  <button
                    id="btn-add-extra-field"
                    type="button"
                    onClick={handleAddExtraField}
                    className="w-full bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] py-2 px-3 rounded font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 border border-[#B8860B]/40"
                  >
                    <Plus className="w-4 h-4" /> Tambah Field
                  </button>
                </div>

                {newFieldType === 'select' && (
                  <div className="mt-2 p-2 bg-white rounded border border-slate-200">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Daftar Pilihan Dropdown (Pisahkan dengan tanda koma)</label>
                    <input
                      id="js-new-field-options"
                      type="text"
                      placeholder="Pilihan A, Pilihan B, Pilihan C..."
                      value={newFieldOptions}
                      onChange={(e) => setNewFieldOptions(e.target.value)}
                      className="w-full text-xs p-2 border border-slate-300 rounded outline-none"
                    />
                  </div>
                )}

                {/* Added Fields Table */}
                <div className="mt-4 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">STRUKTUR FORMULIR SAAT INI:</span>
                  {fieldsTambahan.length > 0 ? (
                    <div className="bg-white border border-slate-200 rounded divide-y divide-slate-100 overflow-hidden text-xs">
                      {fieldsTambahan.map((f, idx) => (
                        <div key={`${f.name}-${idx}`} className="flex justify-between items-center p-2.5">
                          <div>
                            <span className="font-bold text-[#0F2A4A] font-mono mr-2">{`{${f.name}}`}</span>
                            <span className="text-slate-600">— Label: <strong>{f.label}</strong> ({f.type})</span>
                            {f.options && <span className="text-[10px] text-slate-400 block ml-4">Opsi: {f.options.join(', ')}</span>}
                          </div>
                          <button
                            id={`btn-remove-field-${idx}`}
                            type="button"
                            onClick={() => handleRemoveExtraField(idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center p-4 text-slate-400 italic text-xs bg-white border border-slate-200 rounded">
                      Belum ada variabel isian tambahan yang ditambahkan. Surat ini murni mengandalkan biodata penduduk baku.
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  id="btn-cancel-js-form"
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs transition-all"
                >
                  Batal
                </button>
                <button
                  id="btn-save-js-form"
                  type="submit"
                  className="px-4 py-2 bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold rounded text-xs shadow-md transition-all flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingSurat ? "Simpan Perubahan" : "Simpan Jenis Surat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
