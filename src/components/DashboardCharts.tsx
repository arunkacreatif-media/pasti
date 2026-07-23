import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Baby, 
  Briefcase, 
  GraduationCap, 
  Activity, 
  Heart, 
  Layers,
  Award
} from 'lucide-react';
import { Penduduk } from '../types';

interface DashboardChartsProps {
  pendudukList: Penduduk[];
}

// Helper to calculate exact age in years and total months
const calculateAgeDetails = (tanggalLahirStr: string): { years: number; totalMonths: number } => {
  if (!tanggalLahirStr) return { years: 0, totalMonths: 0 };
  
  let birthDate: Date;
  if (/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahirStr)) {
    birthDate = new Date(tanggalLahirStr);
  } else {
    const match = tanggalLahirStr.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
    if (match) {
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const year = parseInt(match[3], 10);
      birthDate = new Date(year, month, day);
    } else {
      birthDate = new Date(tanggalLahirStr);
    }
  }

  if (isNaN(birthDate.getTime())) {
    return { years: 0, totalMonths: 0 };
  }

  const today = new Date();
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  
  if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
    years--;
    months += 12;
  }
  
  const totalMonths = (today.getFullYear() - birthDate.getFullYear()) * 12 + (today.getMonth() - birthDate.getMonth());
  return { years, totalMonths };
};

export default function DashboardCharts({ pendudukList }: DashboardChartsProps) {
  
  // 1. Process demographic data
  const stats = useMemo(() => {
    const total = pendudukList.length;
    
    // Initial structures
    const agamaCounts: Record<string, number> = {};
    const pendidikanCounts: Record<string, number> = {};
    const pekerjaanCounts: Record<string, number> = {};
    
    let lakiLaki = 0;
    let perempuan = 0;
    
    const ageGroups = {
      '0 - 11 bulan': 0,
      '12 bulan - 6 tahun': 0,
      '7 - 12 tahun': 0,
      '13 - 15 tahun': 0,
      '16 - 17 tahun': 0,
      '18 - 29 tahun': 0,
      '30 - 39 tahun': 0,
      '40 - 59 tahun': 0,
      '60 tahun keatas': 0,
    };

    pendudukList.forEach(p => {
      // Gender
      const normGender = (p.jenisKelamin || '').trim().toUpperCase();
      if (normGender === 'LAKI-LAKI' || normGender === 'L') {
        lakiLaki++;
      } else if (normGender === 'PEREMPUAN' || normGender === 'P') {
        perempuan++;
      }

      // Agama
      const rawAgama = (p.agama || 'LAINNYA').trim().toUpperCase();
      agamaCounts[rawAgama] = (agamaCounts[rawAgama] || 0) + 1;

      // Pendidikan
      const rawPendidikan = (p.pendidikan || 'BELUM/TIDAK SEKOLAH').trim().toUpperCase();
      pendidikanCounts[rawPendidikan] = (pendidikanCounts[rawPendidikan] || 0) + 1;

      // Pekerjaan
      const rawPekerjaan = (p.pekerjaan || 'BELUM/TIDAK BEKERJA').trim().toUpperCase();
      pekerjaanCounts[rawPekerjaan] = (pekerjaanCounts[rawPekerjaan] || 0) + 1;

      // Age calculation
      const { years, totalMonths } = calculateAgeDetails(p.tanggalLahir);
      if (totalMonths < 12) {
        ageGroups['0 - 11 bulan']++;
      } else if (totalMonths >= 12 && years < 7) {
        ageGroups['12 bulan - 6 tahun']++;
      } else if (years >= 7 && years <= 12) {
        ageGroups['7 - 12 tahun']++;
      } else if (years >= 13 && years <= 15) {
        ageGroups['13 - 15 tahun']++;
      } else if (years >= 16 && years <= 17) {
        ageGroups['16 - 17 tahun']++;
      } else if (years >= 18 && years <= 29) {
        ageGroups['18 - 29 tahun']++;
      } else if (years >= 30 && years <= 39) {
        ageGroups['30 - 39 tahun']++;
      } else if (years >= 40 && years <= 59) {
        ageGroups['40 - 59 tahun']++;
      } else if (years >= 60) {
        ageGroups['60 tahun keatas']++;
      }
    });

    // Sort mappings
    const listAgama = Object.entries(agamaCounts)
      .map(([name, count]) => ({ name, count, pct: total > 0 ? (count / total) * 100 : 0 }))
      .sort((a, b) => b.count - a.count);

    const listPendidikan = Object.entries(pendidikanCounts)
      .map(([name, count]) => ({ name, count, pct: total > 0 ? (count / total) * 100 : 0 }))
      .sort((a, b) => b.count - a.count);

    const listPekerjaan = Object.entries(pekerjaanCounts)
      .map(([name, count]) => ({ name, count, pct: total > 0 ? (count / total) * 100 : 0 }))
      .sort((a, b) => b.count - a.count);

    const listAgeGroups = Object.entries(ageGroups).map(([name, count]) => ({
      name,
      count,
      pct: total > 0 ? (count / total) * 100 : 0,
    }));

    return {
      total,
      gender: {
        lakiLaki,
        perempuan,
        lakiLakiPct: total > 0 ? (lakiLaki / total) * 100 : 0,
        perempuanPct: total > 0 ? (perempuan / total) * 100 : 0,
      },
      agama: listAgama,
      pendidikan: listPendidikan,
      pekerjaan: listPekerjaan,
      umur: listAgeGroups,
    };
  }, [pendudukList]);

  if (stats.total === 0) {
    return (
      <div className="bg-white p-8 rounded-lg border border-[#B8860B]/20 text-center text-slate-400 font-sans shadow-md">
        Belum ada data kependudukan untuk menyusun visualisasi statistik. Silakan tambahkan penduduk di tab Database Penduduk.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div>
          <h3 className="font-serif font-extrabold text-lg text-[#0F2A4A] uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#B8860B]" />
            STATISTIK DEMOGRAFI & DATA KEPENDUDUKAN DESA
          </h3>
          <p className="text-xs text-slate-400 font-sans">
            Laporan grafis real-time sebaran biodata kependudukan terintegrasi.
          </p>
        </div>
        <span className="text-[10px] font-bold bg-[#0F2A4A]/5 text-[#0F2A4A] border border-[#0F2A4A]/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
          SINKRONISASI AKTIF: {stats.total} JIWA
        </span>
      </div>

      {/* Bento Layout Row 1: Gender & Kelompok Umur */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Gender Distribution Widget */}
        <div className="lg:col-span-5 bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">GENDER & SEBARAN SEX</span>
            <h4 className="font-serif font-extrabold text-[#0F2A4A] text-sm uppercase">Data Berdasarkan Jenis Kelamin</h4>
          </div>

          {/* Graphical sex-ratio indicator */}
          <div className="py-8 flex justify-around items-center gap-4">
            {/* Laki-laki */}
            <div className="text-center space-y-2 group">
              <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto shadow-inner group-hover:scale-105 transition-transform">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-500 block">LAKI-LAKI</span>
                <span className="font-serif font-extrabold text-slate-800 text-2xl">{stats.gender.lakiLaki} <span className="text-xs font-sans text-slate-400 font-normal">Jiwa</span></span>
                <span className="text-[10px] font-bold font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{stats.gender.lakiLakiPct.toFixed(1)}%</span>
              </div>
            </div>

            {/* Split Bar */}
            <div className="h-16 w-[1px] bg-slate-100"></div>

            {/* Perempuan */}
            <div className="text-center space-y-2 group">
              <div className="w-16 h-16 rounded-full bg-pink-50 border border-pink-200 text-pink-500 flex items-center justify-center mx-auto shadow-inner group-hover:scale-105 transition-transform">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-500 block">PEREMPUAN</span>
                <span className="font-serif font-extrabold text-slate-800 text-2xl">{stats.gender.perempuan} <span className="text-xs font-sans text-slate-400 font-normal">Jiwa</span></span>
                <span className="text-[10px] font-bold font-mono text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded">{stats.gender.perempuanPct.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Double Stack Progress Bar */}
          <div className="space-y-1.5">
            <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden flex shadow-inner">
              <motion.div 
                className="bg-blue-500 h-full"
                initial={{ width: 0 }}
                animate={{ width: `${stats.gender.lakiLakiPct}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
              <motion.div 
                className="bg-pink-400 h-full"
                initial={{ width: 0 }}
                animate={{ width: `${stats.gender.perempuanPct}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono font-bold text-slate-400">
              <span>LAKI-LAKI ({stats.gender.lakiLakiPct.toFixed(1)}%)</span>
              <span>PEREMPUAN ({stats.gender.perempuanPct.toFixed(1)}%)</span>
            </div>
          </div>
        </div>

        {/* Age Groups Distribution Widget */}
        <div className="lg:col-span-7 bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md">
          <div className="space-y-1 mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">DISTRIBUSI KELOMPOK UMUR</span>
            <h4 className="font-serif font-extrabold text-[#0F2A4A] text-sm uppercase">Data Penduduk Berdasarkan Kelompok Usia</h4>
          </div>

          {/* Bar Chart / Age Pyramid list */}
          <div className="space-y-2.5">
            {stats.umur.map((group, index) => {
              // Find the max value to compute proper relative width
              const maxCount = Math.max(...stats.umur.map(g => g.count), 1);
              const relativePct = (group.count / maxCount) * 100;
              
              return (
                <div key={group.name} className="flex items-center gap-3 text-xs">
                  {/* Label */}
                  <span className="w-32 font-medium text-slate-600 text-[11px] truncate">{group.name}</span>
                  
                  {/* Graphic Bar */}
                  <div className="flex-1 h-5 bg-slate-50 rounded border border-slate-100 overflow-hidden relative shadow-inner">
                    <motion.div 
                      className="bg-gradient-to-r from-[#0F2A4A]/70 to-[#0F2A4A] h-full rounded"
                      initial={{ width: 0 }}
                      animate={{ width: `${relativePct}%` }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: index * 0.05 }}
                    />
                    {group.count > 0 && (
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono font-bold text-[10px] text-[#C5A85C]">
                        {group.count} Jiwa
                      </span>
                    )}
                  </div>

                  {/* Absolute Pct Label */}
                  <span className="w-10 text-right font-mono text-[10px] text-slate-400 font-semibold">
                    {group.pct.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bento Layout Row 2: Agama, Pendidikan & Pekerjaan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Religion Box */}
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-col justify-between">
          <div>
            <div className="space-y-1 mb-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">KEYAKINAN & AGAMA</span>
              <h4 className="font-serif font-extrabold text-[#0F2A4A] text-sm uppercase">Data Penduduk Berdasarkan Agama</h4>
            </div>

            <div className="space-y-3.5">
              {stats.agama.slice(0, 6).map((item, index) => {
                const maxCount = Math.max(...stats.agama.map(a => a.count), 1);
                const barWidth = (item.count / maxCount) * 100;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-600 font-medium">
                      <span className="truncate">{item.name}</span>
                      <span className="font-mono text-slate-800 font-semibold">{item.count} <span className="text-[10px] text-slate-400 font-normal">Jiwa</span></span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        className="bg-[#B8860B] h-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                );
              })}
              {stats.agama.length === 0 && (
                <p className="text-center py-6 text-slate-400 text-xs font-sans">Tidak ada data agama kependudukan.</p>
              )}
            </div>
          </div>
        </div>

        {/* Education Box */}
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-col justify-between">
          <div>
            <div className="space-y-1 mb-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">TINGKAT PENDIDIKAN</span>
              <h4 className="font-serif font-extrabold text-[#0F2A4A] text-sm uppercase">Data Penduduk Berdasarkan Pendidikan</h4>
            </div>

            <div className="space-y-3.5">
              {stats.pendidikan.slice(0, 6).map((item, index) => {
                const maxCount = Math.max(...stats.pendidikan.map(e => e.count), 1);
                const barWidth = (item.count / maxCount) * 100;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-600 font-medium">
                      <span className="truncate">{item.name}</span>
                      <span className="font-mono text-slate-800 font-semibold">{item.count} <span className="text-[10px] text-slate-400 font-normal">Jiwa</span></span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        className="bg-emerald-600 h-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                );
              })}
              {stats.pendidikan.length === 0 && (
                <p className="text-center py-6 text-slate-400 text-xs font-sans">Tidak ada data tingkat pendidikan.</p>
              )}
            </div>
          </div>
        </div>

        {/* Occupation Box */}
        <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-md flex flex-col justify-between">
          <div>
            <div className="space-y-1 mb-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SEKTOR PEKERJAAN</span>
              <h4 className="font-serif font-extrabold text-[#0F2A4A] text-sm uppercase">Data Penduduk Berdasarkan Pekerjaan</h4>
            </div>

            <div className="space-y-3.5">
              {stats.pekerjaan.slice(0, 6).map((item, index) => {
                const maxCount = Math.max(...stats.pekerjaan.map(j => j.count), 1);
                const barWidth = (item.count / maxCount) * 100;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-600 font-medium">
                      <span className="truncate">{item.name}</span>
                      <span className="font-mono text-slate-800 font-semibold">{item.count} <span className="text-[10px] text-slate-400 font-normal">Jiwa</span></span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        className="bg-sky-600 h-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                );
              })}
              {stats.pekerjaan.length === 0 && (
                <p className="text-center py-6 text-slate-400 text-xs font-sans">Tidak ada data lapangan pekerjaan.</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
