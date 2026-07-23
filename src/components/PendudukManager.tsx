import React, { useState } from 'react';
import { Search, UserPlus, Edit2, Trash2, ShieldAlert, CheckCircle, X } from 'lucide-react';
import { Penduduk } from '../types';

const convertToInputDate = (dateStr: string): string => {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  const match = dateStr.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (match) {
    const day = match[1].padStart(2, '0');
    const month = match[2].padStart(2, '0');
    const year = match[3];
    return `${year}-${month}-${day}`;
  }
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return '';
};

interface PendudukManagerProps {
  pendudukList: Penduduk[];
  onSavePenduduk: (p: Penduduk) => Promise<void>;
  onDeletePenduduk: (nik: string) => Promise<void>;
}

export default function PendudukManager({ pendudukList, onSavePenduduk, onDeletePenduduk }: PendudukManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPenduduk, setEditingPenduduk] = useState<Penduduk | null>(null);
  
  // Form fields state
  const [nik, setNik] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [alamat, setAlamat] = useState('');
  const [rtRw, setRtRw] = useState('');
  const [pekerjaan, setPekerjaan] = useState('');
  const [statusPerkawinan, setStatusPerkawinan] = useState<Penduduk['statusPerkawinan']>('Belum Kawin');
  const [agama, setAgama] = useState('Islam');
  const [kewarganegaraan, setKewarganegaraan] = useState('WNI');
  const [namaAyah, setNamaAyah] = useState('');
  const [namaIbu, setNamaIbu] = useState('');
  const [noKk, setNoKk] = useState('');
  const [pendidikan, setPendidikan] = useState('');
  const [golDarah, setGolDarah] = useState('');
  const [hubunganKeluarga, setHubunganKeluarga] = useState('');

  // Notifications
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isDeletingNik, setIsDeletingNik] = useState<string | null>(null);

  const resetForm = () => {
    setNik('');
    setNamaLengkap('');
    setTempatLahir('');
    setTanggalLahir('');
    setJenisKelamin('Laki-laki');
    setAlamat('');
    setRtRw('');
    setPekerjaan('');
    setStatusPerkawinan('Belum Kawin');
    setAgama('Islam');
    setKewarganegaraan('WNI');
    setNamaAyah('');
    setNamaIbu('');
    setNoKk('');
    setPendidikan('');
    setGolDarah('');
    setHubunganKeluarga('');
    setEditingPenduduk(null);
    setErrorMsg('');
  };

  const handleOpenAddForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (p: Penduduk) => {
    setEditingPenduduk(p);
    setNik(p.nik);
    setNamaLengkap(p.namaLengkap);
    setTempatLahir(p.tempatLahir);
    setTanggalLahir(convertToInputDate(p.tanggalLahir));
    setJenisKelamin(p.jenisKelamin);
    setAlamat(p.alamat);
    setRtRw(p.rtRw);
    setPekerjaan(p.pekerjaan);
    setStatusPerkawinan(p.statusPerkawinan);
    setAgama(p.agama);
    setKewarganegaraan(p.kewarganegaraan);
    setNamaAyah(p.namaAyah);
    setNamaIbu(p.namaIbu);
    setNoKk(p.noKk || '');
    setPendidikan(p.pendidikan || '');
    setGolDarah(p.golDarah || '');
    setHubunganKeluarga(p.hubunganKeluarga || '');
    setErrorMsg('');
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Strict Validations
    if (!/^\d{16}$/.test(nik)) {
      setErrorMsg("Format NIK tidak valid. NIK harus terdiri dari tepat 16 digit angka.");
      return;
    }
    if (!namaLengkap || !tempatLahir || !tanggalLahir || !alamat || !rtRw) {
      setErrorMsg("Harap lengkapi semua field wajib (*) sebelum menyimpan.");
      return;
    }

    const data: Penduduk = {
      nik,
      namaLengkap,
      tempatLahir,
      tanggalLahir,
      jenisKelamin,
      alamat,
      rtRw,
      pekerjaan,
      statusPerkawinan,
      agama,
      kewarganegaraan,
      namaAyah,
      namaIbu,
      noKk,
      pendidikan,
      golDarah,
      hubunganKeluarga
    };

    try {
      await onSavePenduduk(data);
      setSuccessMsg(`Data penduduk atas nama ${namaLengkap} berhasil disimpan.`);
      setIsFormOpen(false);
      resetForm();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan data penduduk.");
    }
  };

  const handleDelete = async (nikToDelete: string) => {
    try {
      await onDeletePenduduk(nikToDelete);
      setSuccessMsg("Data penduduk berhasil dihapus dari sistem.");
      setIsDeletingNik(null);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menghapus data penduduk.");
    }
  };

  const filteredList = pendudukList.filter(p => 
    p.namaLengkap.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.nik.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
        <div>
          <h2 className="font-serif font-extrabold text-[#0F2A4A] text-2xl tracking-wide uppercase">DATABASE KEPENDUDUKAN DESA</h2>
          <p className="text-xs text-slate-500 font-sans tracking-wide mt-1">
            Kelola dan cari data kependudukan resmi penduduk untuk mempercepat layanan surat terintegrasi.
          </p>
        </div>
        <button
          id="btn-tambah-penduduk"
          onClick={handleOpenAddForm}
          className="bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2 px-4 rounded flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
        >
          <UserPlus className="w-4 h-4" />
          Registrasi Penduduk Baru
        </button>
      </div>

      {/* Messages */}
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

      {/* Main Grid View */}
      <div className="bg-white rounded-lg border border-[#B8860B]/20 shadow-md overflow-hidden">
        {/* Search Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              id="search-penduduk"
              type="text"
              placeholder="Cari berdasarkan NIK atau Nama Lengkap..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full text-sm bg-white border border-slate-300 rounded focus:ring-1 focus:ring-[#0F2A4A] focus:border-[#0F2A4A] outline-none"
            />
          </div>
          <span className="text-xs font-bold font-mono text-slate-500 uppercase">
            TERDISPLAY: {filteredList.length} DARI {pendudukList.length} JIWA
          </span>
        </div>

        {/* Archival Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0F2A4A]/5 border-b border-[#B8860B]/20">
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase">NIK / NO. KK</th>
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase">Nama Lengkap / Hubungan</th>
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase">Tempat, Tgl Lahir / JK</th>
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase">Agama / Gol. Darah</th>
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase">Pekerjaan / Pendidikan</th>
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase">Alamat Domisili (RT/RW)</th>
                <th className="py-2.5 px-3 font-serif text-[10px] font-bold tracking-wider text-[#0F2A4A] uppercase text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px]">
              {filteredList.length > 0 ? (
                filteredList.map((p, idx) => (
                  <tr key={`${p.nik}-${idx}`} className="hover:bg-amber-50/20 transition-all">
                    <td className="py-2 px-3">
                      <div className="font-mono font-bold text-slate-800">{p.nik}</div>
                      <div className="font-mono text-[9px] text-slate-400">KK: {p.noKk || '-'}</div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="font-semibold text-[#0F2A4A]">{p.namaLengkap}</div>
                      {p.hubunganKeluarga && (
                        <div className="text-[9px] text-amber-700 font-medium italic">{p.hubunganKeluarga}</div>
                      )}
                    </td>
                    <td className="py-2 px-3 text-slate-600">
                      <div>{p.tempatLahir}, {p.tanggalLahir}</div>
                      <div className="text-[9px] text-slate-400">{p.jenisKelamin}</div>
                    </td>
                    <td className="py-2 px-3 text-slate-600">
                      <div>{p.agama}</div>
                      <div className="text-[9px] text-slate-400">Gol: {p.golDarah || '-'}</div>
                    </td>
                    <td className="py-2 px-3 text-slate-600">
                      <div>{p.pekerjaan}</div>
                      <div className="text-[9px] text-slate-400">Pendidikan: {p.pendidikan || '-'}</div>
                    </td>
                    <td className="py-2 px-3 text-slate-600">
                      <div>{p.alamat}</div>
                      <div className="text-[9px] text-slate-400">RT/RW {p.rtRw}</div>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          id={`btn-edit-penduduk-${p.nik}`}
                          onClick={() => handleOpenEditForm(p)}
                          className="p-1 text-slate-600 hover:text-[#0F2A4A] hover:bg-slate-100 rounded transition-colors"
                          title="Edit Biodata"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`btn-delete-penduduk-${p.nik}`}
                          onClick={() => setIsDeletingNik(p.nik)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Hapus Data"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-sans">
                    Tidak ada data penduduk yang cocok dengan kata pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeletingNik && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border-2 border-red-600 max-w-md w-full shadow-2xl p-6 relative">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <ShieldAlert className="w-8 h-8" />
              <h3 className="font-serif font-bold text-lg">Peringatan: Penghapusan Data</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Apakah Anda yakin ingin menghapus data penduduk dengan NIK <strong className="font-mono text-red-600">{isDeletingNik}</strong>? 
              Tindakan ini bersifat permanen dan data penduduk tersebut tidak akan dapat digunakan lagi untuk memproses persuratan otomatis.
            </p>
            <div className="flex justify-end gap-3">
              <button
                id="btn-cancel-delete"
                onClick={() => setIsDeletingNik(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs transition-all"
              >
                Batal
              </button>
              <button
                id="btn-confirm-delete"
                onClick={() => handleDelete(isDeletingNik)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded text-xs transition-all"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg border border-[#B8860B]/30 max-w-3xl w-full shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-[#0F2A4A] text-white p-5 border-b border-[#B8860B]/30 flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#C5A85C]">
                  {editingPenduduk ? "UBAH DATA BIODATA PENDUDUK" : "REGISTRASI PENDUDUK BARU"}
                </h3>
                <p className="text-[11px] text-slate-300">Harap isi data kependudukan secara cermat sesuai KK/KTP fisik.</p>
              </div>
              <button 
                id="btn-close-form"
                onClick={resetForm} 
                className="text-slate-300 hover:text-white p-1 rounded hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {errorMsg && (
                <div className="bg-red-50 border-l-4 border-red-600 p-3 rounded text-xs font-semibold text-red-800 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* NIK */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    NIK (Nomor Induk Kependudukan) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-nik"
                    type="text"
                    maxLength={16}
                    value={nik}
                    onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                    placeholder="Masukkan 16 digit NIK..."
                    disabled={!!editingPenduduk}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
                    required
                  />
                </div>

                {/* Nomor KK */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nomor KK (Kartu Keluarga)
                  </label>
                  <input
                    id="form-nokk"
                    type="text"
                    maxLength={16}
                    value={noKk}
                    onChange={(e) => setNoKk(e.target.value.replace(/\D/g, ''))}
                    placeholder="Masukkan 16 digit Nomor KK..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] font-mono"
                  />
                </div>

                {/* Nama Lengkap */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-nama"
                    type="text"
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value.toUpperCase())}
                    placeholder="NAMA LENGKAP SESUAI KK..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* Tempat Lahir */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tempat Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-tempat-lahir"
                    type="text"
                    value={tempatLahir}
                    onChange={(e) => setTempatLahir(e.target.value)}
                    placeholder="Kota / Kabupaten Lahir..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* Tanggal Lahir */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Tanggal Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-tanggal-lahir"
                    type="date"
                    value={tanggalLahir}
                    onChange={(e) => setTanggalLahir(e.target.value)}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                 {/* Jenis Kelamin */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Jenis Kelamin <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="form-jk"
                    value={jenisKelamin}
                    onChange={(e) => setJenisKelamin(e.target.value as 'Laki-laki' | 'Perempuan')}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                {/* Golongan Darah */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Golongan Darah
                  </label>
                  <select
                    id="form-gol-darah"
                    value={golDarah}
                    onChange={(e) => setGolDarah(e.target.value)}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  >
                    <option value="">Pilih / Belum Tahu</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                {/* Pekerjaan */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pekerjaan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-pekerjaan"
                    type="text"
                    value={pekerjaan}
                    onChange={(e) => setPekerjaan(e.target.value)}
                    placeholder="Pekerjaan sesuai KK..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* Pendidikan */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pendidikan Terakhir
                  </label>
                  <input
                    id="form-pendidikan"
                    type="text"
                    value={pendidikan}
                    onChange={(e) => setPendidikan(e.target.value)}
                    placeholder="Contoh: SD, SMP, SMA, S1, S2, dsb..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  />
                </div>

                {/* Status Perkawinan */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Status Perkawinan <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="form-status"
                    value={statusPerkawinan}
                    onChange={(e) => setStatusPerkawinan(e.target.value as Penduduk['statusPerkawinan'])}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  >
                    <option value="Belum Kawin">Belum Kawin</option>
                    <option value="Kawin">Kawin</option>
                    <option value="Cerai Hidup">Cerai Hidup</option>
                    <option value="Cerai Mati">Cerai Mati</option>
                  </select>
                </div>

                {/* Hubungan Keluarga */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Hubungan Keluarga
                  </label>
                  <select
                    id="form-hubungan-keluarga"
                    value={hubunganKeluarga}
                    onChange={(e) => setHubunganKeluarga(e.target.value)}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  >
                    <option value="">Pilih Hubungan...</option>
                    <option value="Kepala Keluarga">Kepala Keluarga</option>
                    <option value="Suami">Suami</option>
                    <option value="Istri">Istri</option>
                    <option value="Anak">Anak</option>
                    <option value="Menantu">Menantu</option>
                    <option value="Cucu">Cucu</option>
                    <option value="Orang Tua">Orang Tua</option>
                    <option value="Mertua">Mertua</option>
                    <option value="Famili Lain">Famili Lain</option>
                    <option value="Pembantu">Pembantu</option>
                  </select>
                </div>

                {/* Agama */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Agama <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-agama"
                    type="text"
                    value={agama}
                    onChange={(e) => setAgama(e.target.value)}
                    placeholder="Islam / Kristen / Katolik / Hindu / Buddha / Konghucu"
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* Kewarganegaraan */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kewarganegaraan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-kewarganegaraan"
                    type="text"
                    value={kewarganegaraan}
                    onChange={(e) => setKewarganegaraan(e.target.value)}
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>

                {/* RT / RW */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    RT / RW <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="form-rtrw"
                    type="text"
                    value={rtRw}
                    onChange={(e) => setRtRw(e.target.value)}
                    placeholder="Contoh: 002/001"
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                  />
                </div>
              </div>

              {/* Alamat Jalan / Dusun */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Alamat Jalan / Dusun / Kampung <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="form-alamat"
                  rows={2}
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, nama dusun..."
                  className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                {/* Nama Ayah */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nama Ayah Kandung
                  </label>
                  <input
                    id="form-ayah"
                    type="text"
                    value={namaAyah}
                    onChange={(e) => setNamaAyah(e.target.value)}
                    placeholder="Nama ayah kandung..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  />
                </div>

                {/* Nama Ibu */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nama Ibu Kandung
                  </label>
                  <input
                    id="form-ibu"
                    type="text"
                    value={namaIbu}
                    onChange={(e) => setNamaIbu(e.target.value)}
                    placeholder="Nama ibu kandung..."
                    className="w-full text-sm p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  />
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  id="btn-cancel-form"
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs transition-all"
                >
                  Batal
                </button>
                <button
                  id="btn-save-form"
                  type="submit"
                  className="px-4 py-2 bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold rounded text-xs shadow-md transition-all"
                >
                  {editingPenduduk ? "Simpan Perubahan" : "Registrasi Penduduk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
