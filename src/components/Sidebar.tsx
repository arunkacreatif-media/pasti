import React from 'react';
import { 
  FileText, 
  Users, 
  History, 
  Settings, 
  ShieldCheck, 
  LayoutDashboard, 
  FileEdit, 
  Database,
  UserCheck,
  LogOut,
  Info
} from 'lucide-react';
import { Operator } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: 'operator' | 'admin';
  villageName?: string;
  operator?: Operator | null;
  onLogout?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, role, villageName = "Sukamaju", operator, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Ringkasan Dashboard', icon: LayoutDashboard, roles: ['operator', 'admin'] },
    { id: 'layanan', label: 'Layanan Persuratan', icon: FileText, roles: ['operator', 'admin'] },
    { id: 'penduduk', label: 'Database Penduduk', icon: Users, roles: ['operator', 'admin'] },
    { id: 'riwayat', label: 'Arsip & Log Surat', icon: History, roles: ['operator', 'admin'] },
    { id: 'editor', label: 'Editor Template', icon: FileEdit, roles: ['admin'] },
    { id: 'konfig', label: 'Pengaturan & Surat', icon: Settings, roles: ['admin'] },
    { id: 'about', label: 'Tentang Kami', icon: Info, roles: ['operator', 'admin'] }
  ];

  return (
    <div className="w-72 bg-[#0F2A4A] text-white flex flex-col h-screen sticky top-0 border-r border-[#B8860B]/30 shadow-2xl overflow-y-auto z-30">
      {/* Decorative Red and White Ribbon */}
      <div className="h-1.5 flex w-full">
        <div className="w-1/2 bg-[#CD202F]"></div>
        <div className="w-1/2 bg-white"></div>
      </div>

      {/* Brand & Logo Header */}
      <div className="p-6 border-b border-[#B8860B]/20 flex flex-col items-center text-center relative overflow-hidden bg-[#0a1e35]">
        <div className="absolute inset-0 opacity-5 pointer-events-none mix-blend-overlay bg-[radial-gradient(#C5A85C_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="w-16 h-16 bg-white/10 rounded-lg border border-[#B8860B]/40 flex items-center justify-center mb-3 shadow-lg backdrop-blur-sm">
          <FileText className="w-10 h-10 text-[#B8860B]" />
        </div>
        <h1 className="font-serif text-xl font-bold tracking-wider text-[#C5A85C]">PASTI DESA</h1>
        <p className="text-[9px] text-slate-300 font-sans tracking-wide leading-snug mt-1 font-semibold">
          Portal Administrasi Surat Terpadu Inovatif Desa
        </p>
        <p className="text-[8px] text-[#C5A85C]/90 italic font-sans mt-1">
          "Melayani dengan Cepat, Tepat, dan Pasti"
        </p>
        <span className="mt-2 text-[10px] bg-[#B8860B]/20 text-[#C5A85C] border border-[#B8860B]/40 px-2.5 py-0.5 font-bold rounded uppercase font-serif tracking-wider">
          DESA {villageName}
        </span>
      </div>

      {/* Authenticated Operator Profile Card */}
      <div className="px-6 py-4 border-b border-[#B8860B]/10 bg-black/10 flex flex-col gap-2.5">
        <label className="text-[10px] text-[#C5A85C] font-mono tracking-wider block">OPERATOR AKTIF</label>
        <div className="bg-slate-950/40 p-3 rounded border border-[#B8860B]/15 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#B8860B] text-slate-950 font-bold flex items-center justify-center text-[10px]">
              {operator?.namaLengkap ? operator.namaLengkap.charAt(0).toUpperCase() : 'O'}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-white truncate">{operator?.namaLengkap || 'Samsuhari'}</h4>
              <p className="text-[9px] text-slate-400 truncate">{operator?.jabatan || 'Seksi Pelayanan'}</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-800 text-[10px]">
            <span className="text-slate-400 uppercase font-mono tracking-wider">HAK AKSES:</span>
            <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${
              role === 'admin' ? 'bg-[#CD202F]/20 text-red-400 border border-[#CD202F]/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {role}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems
          .filter(item => item.roles.includes(role))
          .map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`menu-item-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-bold transition-all duration-150 group rounded uppercase tracking-wider ${
                  isActive
                    ? 'bg-[#153a66] text-white border-l-4 border-[#B8860B] pl-3'
                    : 'text-slate-300 hover:bg-[#153a66]/40 hover:text-white border-l-4 border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  isActive ? 'text-[#C5A85C]' : 'text-slate-400 group-hover:text-white'
                }`} />
                <span>{item.label}</span>
              </button>
            );
          })}
      </nav>

      {/* Action Button: Keluar Sistem */}
      {onLogout && (
        <div className="px-4 py-3 border-t border-[#B8860B]/10 bg-black/10">
          <button
            id="btn-sidebar-logout"
            type="button"
            onClick={onLogout}
            className="w-full py-2 bg-[#CD202F]/10 hover:bg-[#CD202F] text-red-400 hover:text-white border border-[#CD202F]/30 font-semibold rounded text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Sistem
          </button>
        </div>
      )}

      {/* Footer Meta */}
      <div className="p-4 border-t border-[#B8860B]/10 text-center bg-black/15">
        <p className="text-[10px] text-[#C5A85C] font-mono tracking-wider">REPUBLIK INDONESIA</p>
        <p className="text-[9px] text-slate-400 mt-0.5">Sistem Tata Kelola Administrasi v2.4.0</p>
      </div>
    </div>
  );
}
