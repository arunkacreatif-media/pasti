import React, { useEffect, useState } from 'react';
import { Shield, Clock, Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { getIndonesianDateString } from '../data/defaultTemplates';
import { PengaturanDesa } from '../types';

interface HeaderProps {
  pengaturan: PengaturanDesa;
  role: 'operator' | 'admin';
  operatorName: string;
  databaseStatus: {
    databaseMode: string;
    isGoogleConnected: boolean;
    totals: { penduduk: number; jenisSurat: number; logSurat: number };
  };
}

export default function Header({ pengaturan, role, operatorName, databaseStatus }: HeaderProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formattedTime = now.toLocaleTimeString('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      setTime(`${formattedTime} WIB`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white border-b-2 border-[#B8860B]/30 px-8 py-4 flex justify-between items-center shadow-md relative">
      {/* Accent Ribbon Merah Putih di Header */}
      <div className="absolute top-0 left-0 right-0 h-1 flex">
        <div className="w-1/2 bg-[#CD202F]"></div>
        <div className="w-1/2 bg-white border-b border-gray-200"></div>
      </div>

      {/* Desa/Kecamatan/Kabupaten Info */}
      <div className="flex items-center gap-4 mt-1">
        {pengaturan.logoUrl ? (
          <img 
            src={pengaturan.logoUrl} 
            alt="Logo Pemkab" 
            className="w-12 h-14 object-contain filter drop-shadow"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-12 h-14 bg-[#0F2A4A]/10 border border-[#B8860B] rounded flex items-center justify-center font-bold text-xs text-[#0F2A4A]">
            PEMKAB
          </div>
        )}
        <div>
          <h2 className="font-serif font-extrabold text-[#0F2A4A] text-lg leading-tight tracking-wide">
            PEMERINTAH KABUPATEN {pengaturan.namaKabupaten.toUpperCase()}
          </h2>
          <h3 className="font-serif font-bold text-slate-800 text-sm leading-tight">
            KECAMATAN {pengaturan.namaKecamatan.toUpperCase()}
          </h3>
          <h4 className="font-sans font-bold text-[#B8860B] text-xs uppercase tracking-widest mt-0.5">
            DESA {pengaturan.namaDesa}
          </h4>
        </div>
      </div>

      {/* Operator Info, Status & Live Clock */}
      <div className="flex items-center gap-6">
        {/* Status Database */}
        <div className="flex flex-col items-end border-r border-slate-200 pr-6">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold">
            <span className="text-slate-500 uppercase tracking-wider">DATABASE:</span>
            {databaseStatus.isGoogleConnected ? (
              <span className="text-green-600 flex items-center gap-0.5 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                <CheckCircle2 className="w-3 h-3" /> G-SHEETS
              </span>
            ) : (
              <span className="text-amber-600 flex items-center gap-0.5 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                <Database className="w-3 h-3" /> LOKAL SECURE
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-400 mt-1">
            {databaseStatus.totals.penduduk} Penduduk • {databaseStatus.totals.jenisSurat} Jenis Surat • {databaseStatus.totals.logSurat} Arsip
          </span>
        </div>

        {/* Live Clock & Date */}
        <div className="flex flex-col items-end border-r border-slate-200 pr-6">
          <div className="flex items-center gap-1.5 text-[#0F2A4A] text-xs font-semibold">
            <Clock className="w-4 h-4 text-[#B8860B]" />
            <span>{getIndonesianDateString()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 font-bold tracking-wider mt-0.5">
            {time}
          </span>
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col text-right">
            <span className="text-xs text-slate-500 uppercase font-bold tracking-wider font-mono">
              {role === 'admin' ? 'ADMINISTRATOR' : 'OPERATOR'}
            </span>
            <span className="text-sm font-semibold text-[#0F2A4A]">
              {operatorName}
            </span>
          </div>
          <div className="w-10 h-10 bg-[#0F2A4A] text-[#B8860B] rounded-full border border-[#B8860B]/50 flex items-center justify-center font-serif font-bold shadow-inner">
            {operatorName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
