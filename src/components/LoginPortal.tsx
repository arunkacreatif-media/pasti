import React, { useState } from 'react';
import { Lock, User, UserPlus, Shield, CheckCircle2, AlertCircle, Eye, EyeOff, FileText } from 'lucide-react';
import { Operator, PengaturanDesa } from '../types';

interface LoginPortalProps {
  pengaturan: PengaturanDesa;
  onLoginSuccess: (operator: Operator) => void;
}

export default function LoginPortal({ pengaturan, onLoginSuccess }: LoginPortalProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration state
  const [regUsername, setRegUsername] = useState('');
  const [regNamaLengkap, setRegNamaLengkap] = useState('');
  const [regJabatan, setRegJabatan] = useState('');
  const [regRole, setRegRole] = useState<'operator' | 'admin'>('operator');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  
  // UI States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        onLoginSuccess(result.operator);
      } else {
        setErrorMsg(result.error || 'Terjadi kesalahan sistem saat mencoba masuk.');
      }
    } catch (err: any) {
      setErrorMsg('Gagal terhubung ke server. Silakan pastikan server PASTI Desa Anda aktif.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/operators', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: regUsername,
          namaLengkap: regNamaLengkap,
          jabatan: regJabatan,
          role: regRole,
          password: regPassword,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccessMsg(`Operator "${regNamaLengkap}" berhasil diregistrasikan. Silakan login menggunakan username kependudukan Anda.`);
        setIsRegistering(false);
        // Clear registration form
        setRegUsername('');
        setRegNamaLengkap('');
        setRegJabatan('');
        setRegPassword('');
        setRegConfirmPassword('');
        // Pre-fill login username
        setUsername(regUsername);
      } else {
        setErrorMsg(result.error || 'Gagal mendaftarkan operator baru.');
      }
    } catch (err) {
      setErrorMsg('Gagal mengirimkan registrasi ke server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F2A4A] flex flex-col items-center justify-center relative p-4 font-sans select-none overflow-hidden">
      {/* Dynamic Background Grid Ornament */}
      <div className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay bg-[radial-gradient(#C5A85C_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
      
      {/* Decorative Ribbon Merah Putih (National Pride) */}
      <div className="absolute top-0 left-0 right-0 h-2 flex z-55">
        <div className="w-1/2 bg-[#CD202F]"></div>
        <div className="w-1/2 bg-white"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-xl border border-[#B8860B]/30 shadow-2xl relative overflow-hidden flex flex-col">
        {/* Card Header decoration */}
        <div className="bg-[#0a1e35] p-6 border-b border-[#B8860B]/20 flex flex-col items-center text-center relative">
          <div className="absolute top-0 left-0 w-full h-1 flex">
            <div className="w-1/2 bg-[#CD202F]"></div>
            <div className="w-1/2 bg-white"></div>
          </div>
          
          {pengaturan.logoUrl ? (
            <img 
              src={pengaturan.logoUrl} 
              alt="Logo Desa" 
              className="w-14 h-16 object-contain mb-3 filter drop-shadow referrerPolicy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-14 h-16 bg-white/10 rounded-lg border border-[#B8860B]/40 flex items-center justify-center mb-3">
              <FileText className="w-8 h-8 text-[#C5A85C]" />
            </div>
          )}

          <h1 className="font-serif text-2xl font-bold tracking-wider text-[#C5A85C]">PASTI DESA</h1>
          <p className="text-[10px] text-slate-300 font-sans tracking-wide uppercase mt-1.5 font-bold">Portal Administrasi Surat Terpadu Inovatif Desa</p>
          <p className="text-xs text-[#C5A85C]/95 italic font-sans font-medium mt-1">"Melayani dengan Cepat, Tepat, dan Pasti"</p>
          <span className="mt-2.5 text-[10px] bg-[#B8860B]/25 text-[#C5A85C] border border-[#B8860B]/40 px-3 py-1 font-bold rounded uppercase tracking-widest">
            KANTOR DESA {pengaturan.namaDesa.toUpperCase()}
          </span>
        </div>

        {/* Form Body Container */}
        <div className="p-6 flex-1 flex flex-col justify-center">
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded mb-4 flex items-start gap-2.5 shadow-sm">
              <AlertCircle className="text-red-600 w-5 h-5 flex-shrink-0 mt-0.5" />
              <span className="text-xs font-semibold text-red-800">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded mb-4 flex items-start gap-2.5 shadow-sm">
              <CheckCircle2 className="text-green-600 w-5 h-5 flex-shrink-0 mt-0.5" />
              <span className="text-xs font-semibold text-green-800">{successMsg}</span>
            </div>
          )}

          {!isRegistering ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1.5">Username / ID NIP Operator</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    id="login-username"
                    type="text"
                    placeholder="Contoh: admin atau NIP Anda"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full text-xs p-2.5 pl-10 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] focus:bg-white"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1.5">Kata Sandi / PIN Pengamanan</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs p-2.5 pl-10 pr-10 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A] focus:bg-white"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                id="btn-login-submit"
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#0F2A4A] hover:bg-[#153a66] text-[#C5A85C] border border-[#B8860B]/60 font-semibold py-2.5 px-4 rounded text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all duration-150 disabled:opacity-50"
              >
                <Shield className="w-4 h-4" />
                {isLoading ? 'Memverifikasi...' : 'Masuk Ke Sistem'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setIsRegistering(true);
                  }}
                  className="text-xs text-[#0F2A4A] hover:text-[#B8860B] font-bold tracking-wide flex items-center justify-center gap-1 mx-auto"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Registrasi Akun Operator Baru
                </button>
              </div>
            </form>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Username (NIP / Kode Unik)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    id="reg-username"
                    type="text"
                    placeholder="Contoh: 1974051220..."
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    className="w-full text-xs p-2 pl-10 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Nama Lengkap Operator (Gelar Lengkap)</label>
                <input
                  id="reg-nama"
                  type="text"
                  placeholder="Contoh: Samsuhari, S.IP."
                  value={regNamaLengkap}
                  onChange={(e) => setRegNamaLengkap(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Jabatan Resmi</label>
                  <input
                    id="reg-jabatan"
                    type="text"
                    placeholder="Kasi Pelayanan / Operator"
                    value={regJabatan}
                    onChange={(e) => setRegJabatan(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Hak Akses / Role</label>
                  <select
                    id="reg-role"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as 'operator' | 'admin')}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                    required
                    disabled={isLoading}
                  >
                    <option value="operator">Operator</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Kata Sandi Pengamanan</label>
                <input
                  id="reg-password"
                  type="password"
                  placeholder="Buat kata sandi Anda"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#0F2A4A] uppercase tracking-wider mb-1">Ulangi Kata Sandi</label>
                <input
                  id="reg-confirm"
                  type="password"
                  placeholder="Ulangi kata sandi Anda"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded outline-none focus:border-[#0F2A4A]"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setIsRegistering(false);
                  }}
                  disabled={isLoading}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2 px-3 rounded text-xs uppercase tracking-wider border border-slate-300 transition-all"
                >
                  Batal
                </button>
                <button
                  id="btn-reg-submit"
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-[#0F2A4A] to-[#153a66] hover:brightness-110 text-[#C5A85C] border border-[#B8860B]/50 font-semibold py-2 px-3 rounded text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow transition-all disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  {isLoading ? 'Memproses...' : 'Daftar Akun'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer info and security warning */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center rounded-b-xl">
          <p className="text-[10px] text-slate-500 font-mono">
            Sistem Tata Kelola Administrasi Digital Mandiri v2.4.0
          </p>
          <p className="text-[9px] text-slate-400 mt-1">
            Sistem pengamanan enkripsi lokal. Seluruh aktivitas login dipantau dan terekam dalam pangkalan data resmi desa.
          </p>
        </div>
      </div>
    </div>
  );
}
