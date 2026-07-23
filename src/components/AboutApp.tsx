import React from 'react';
import { Shield, Sparkles, Zap, Smartphone, CheckCircle, Send, MessageSquare } from 'lucide-react';

export default function AboutApp() {
  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto pb-12">
      {/* App Header Banner */}
      <div className="bg-gradient-to-r from-[#0F2A4A] to-[#1a406b] text-white p-8 rounded-lg border border-[#B8860B]/30 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none w-1/3 bg-repeat" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?q=80&w=500')" }}></div>
        <div className="space-y-3 z-10 relative">
          <span className="bg-[#B8860B] text-slate-900 font-bold px-3 py-1 rounded text-[10px] uppercase tracking-wider inline-block">PASTI DESA</span>
          <h2 className="font-serif font-extrabold text-3xl tracking-wide">Portal Administrasi Surat Terpadu Inovatif Desa</h2>
          <p className="text-sm text-[#C5A85C] font-serif italic font-semibold tracking-wide">
            "Melayani dengan Cepat, Tepat, dan Pasti"
          </p>
          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl pt-2">
            PASTI DESA hadir sebagai solusi mutakhir bagi aparatur desa di seluruh Indonesia dalam mengelola administrasi persuratan secara digital, modern, aman, dan efisien. Berorientasi pada kemudahan pengoperasian, sistem ini mempercepat birokrasi pelayanan publik dari hitungan jam menjadi hitungan detik.
          </p>
        </div>
      </div>

      {/* Keunggulan Utama Grid */}
      <div className="space-y-4">
        <h3 className="font-serif font-bold text-lg text-[#0F2A4A] uppercase tracking-wider border-b border-slate-200 pb-2">Fitur & Keunggulan Utama</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-full bg-[#0F2A4A]/5 flex items-center justify-center text-[#B8860B] mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#0F2A4A] mb-2">Pelayanan Kilat Otomatis</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Integrasi cerdas dengan basis data kependudukan memungkinkan pengisian formulir surat secara otomatis hanya dengan memasukkan NIK pemohon.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-full bg-[#0F2A4A]/5 flex items-center justify-center text-[#B8860B] mb-4">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#0F2A4A] mb-2">QR Code & Kode Verifikasi</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Keamanan dokumen terjamin dengan adanya stiker QR Code unik di setiap surat yang diproduksi, memungkinkan publik memverifikasi keaslian draf surat secara langsung.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-[#B8860B]/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-full bg-[#0F2A4A]/5 flex items-center justify-center text-[#B8860B] mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#0F2A4A] mb-2">34+ Format Surat Kementerian</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Telah disesuaikan secara dinamis dengan regulasi kementerian terbaru, mencakup berbagai kebutuhan layanan administrasi surat pengantar, surat keterangan, dsb.
            </p>
          </div>
        </div>
      </div>

      {/* Profil Pengembang */}
      <div className="bg-white p-8 rounded-lg border border-[#B8860B]/20 shadow-md space-y-6">
        <h3 className="font-serif font-bold text-lg text-[#0F2A4A] uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center gap-2">
          <span>Profil Pengembang Aplikasi</span>
        </h3>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="w-40 h-40 bg-[#0F2A4A]/5 rounded-xl border border-[#B8860B]/15 flex items-center justify-center p-3 flex-shrink-0 shadow-inner bg-white">
            <img 
              src="https://res.cloudinary.com/maswardi/image/upload/v1775745397/akm_yq9a7m.png" 
              alt="Arunika Kreatif Media Logo" 
              className="w-full h-full object-contain filter drop-shadow-sm"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="space-y-1">
              <h4 className="font-serif font-extrabold text-xl text-[#0F2A4A] tracking-wide">Arunika Kreatif Media</h4>
              <p className="text-xs text-[#B8860B] font-mono uppercase tracking-wider font-semibold">Digital Solutions & Public Service Innovation</p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Arunika Kreatif Media merupakan studio pengembang solusi teknologi informasi independen yang berkomitmen kuat dalam mendukung digitalisasi instansi pemerintahan pedesaan dan institusi pelayanan publik di Indonesia. Kami berupaya melahirkan produk digital berkualitas tinggi, andal, mudah digunakan, dan berkontribusi nyata dalam mempercepat transformasi administrasi nasional yang bersih, transparan, dan modern.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              <a
                href="https://wa.me/6285150617732"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs tracking-wider uppercase shadow-md hover:shadow-lg transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                Hubungi via WhatsApp
              </a>
              <span className="text-xs text-slate-500 font-mono">
                No. HP/WA: +62 851-5061-7732
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Hak Cipta */}
      <div className="text-center text-[10px] text-slate-400 font-mono pt-4">
        <p>© {new Date().getFullYear()} Arunika Kreatif Media. Seluruh Hak Cipta Dilindungi.</p>
        <p className="mt-1">PASTI Desa - Sistem Integrasi Persuratan Digital Kependudukan</p>
      </div>
    </div>
  );
}
