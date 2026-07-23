import React, { useRef } from 'react';
import { Printer, ShieldCheck, Download, CheckCircle, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { PengaturanDesa, Penduduk, JenisSurat, LogSurat } from '../types';
import { getIndonesianDateString } from '../data/defaultTemplates';

interface DocumentPreviewProps {
  pengaturan: PengaturanDesa;
  penduduk: Penduduk;
  jenisSurat: JenisSurat;
  logSurat: LogSurat;
  onGeneratePdf: (htmlContent?: string) => void;
  isGenerating: boolean;
  pdfGenerated: boolean;
}

export default function DocumentPreview({
  pengaturan,
  penduduk,
  jenisSurat,
  logSurat,
  onGeneratePdf,
  isGenerating,
  pdfGenerated
}: DocumentPreviewProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Parse template placeholders
  const renderTemplateContent = () => {
    let html = jenisSurat.redaksional || "";

    // Replace Penduduk placeholders
    html = html
      .replace(/{nama_penduduk}/g, penduduk.namaLengkap)
      .replace(/{nik_penduduk}/g, penduduk.nik)
      .replace(/{tempat_lahir_penduduk}/g, penduduk.tempatLahir)
      .replace(/{tanggal_lahir_penduduk}/g, getIndonesianDateString(penduduk.tanggalLahir))
      .replace(/{jenis_kelamin_penduduk}/g, penduduk.jenisKelamin)
      .replace(/{alamat_penduduk}/g, penduduk.alamat)
      .replace(/{rt_rw_penduduk}/g, penduduk.rtRw)
      .replace(/{pekerjaan_penduduk}/g, penduduk.pekerjaan)
      .replace(/{status_perkawinan_penduduk}/g, penduduk.statusPerkawinan)
      .replace(/{agama_penduduk}/g, penduduk.agama)
      .replace(/{kewarganegaraan_penduduk}/g, penduduk.kewarganegaraan)
      .replace(/{nama_ayah_penduduk}/g, penduduk.namaAyah || "-")
      .replace(/{nama_ibu_penduduk}/g, penduduk.namaIbu || "-");

    // Replace Pengaturan Desa placeholders
    html = html
      .replace(/{nama_desa}/g, pengaturan.namaDesa)
      .replace(/{nama_kecamatan}/g, pengaturan.namaKecamatan)
      .replace(/{nama_kabupaten}/g, pengaturan.namaKabupaten)
      .replace(/{nama_kepala_desa}/g, pengaturan.namaKepalaDesa)
      .replace(/{nip_kepala_desa}/g, pengaturan.nipKepalaDesa || "")
      .replace(/{jabatan_penandatangan}/g, pengaturan.jabatanPenandatangan)
      .replace(/{website_desa}/g, pengaturan.websiteDesa || "")
      .replace(/{telepon}/g, pengaturan.websiteDesa || "");

    // Replace letter logging placeholders
    html = html
      .replace(/{nomor_surat}/g, logSurat.nomorSurat)
      .replace(/{hari_ini}/g, getIndonesianDateString(logSurat.tanggalDibuat));

    // Replace extra field values dynamically
    if (logSurat.detailTambahan) {
      Object.entries(logSurat.detailTambahan).forEach(([key, value]) => {
        const regex = new RegExp(`{${key}}`, 'g');
        html = html.replace(regex, value || "-");
      });
    }

    // Layer 1 Fallback: If the redaksional still contains hardcoded defaults (Sukamaju, Cisalak, Subang),
    // replace them with actual active pengaturan values dynamically.
    if (pengaturan.namaDesa) {
      html = html.replace(/Sukamaju/g, pengaturan.namaDesa);
    }
    if (pengaturan.namaKecamatan) {
      html = html.replace(/Cisalak/g, pengaturan.namaKecamatan);
    }
    if (pengaturan.namaKabupaten) {
      html = html.replace(/Subang/g, pengaturan.namaKabupaten);
    }

    return html;
  };

  const handlePrint = () => {
    const printContent = printAreaRef.current?.innerHTML;

    if (printContent) {
      // Gather all stylesheets and style elements from the parent document to ensure Tailwind styles are available
      const parentStyles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
        .map(el => el.outerHTML)
        .join('\n');

      const style = `
        <style>
          @page {
            size: A4;
            margin: 0; /* Menghilangkan default header dan footer browser (tanggal, judul, about:blank, halaman) */
          }
          body { 
            background: white !important; 
            color: black !important; 
            font-family: Arial, Helvetica, sans-serif !important; 
            font-size: 10.5pt !important;
            margin: 0 !important;
            padding: 0 !important;
            line-height: 1.35 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print { display: none !important; }
          .print-container { 
            border: none !important; 
            box-shadow: none !important; 
            width: 210mm !important; 
            height: 297mm !important;
            max-height: 297mm !important;
            padding: 15mm 20mm !important; /* Generous 20mm left/right, optimized 15mm top/bottom margin */
            margin: 0 !important;
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: flex-start !important;
            overflow: hidden !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          /* Force Arial on everything in the printed output */
          *, *:before, *:after {
            font-family: Arial, Helvetica, sans-serif !important;
          }
          
          /* Auto-compress elements inside print-container to guarantee 1-page fit */
          .print-container > * {
            flex-shrink: 1 !important;
          }
          
          /* Reduce spacing utility classes for print */
          .print-container .mb-4 { margin-bottom: 0.4rem !important; }
          .print-container .mb-3 { margin-bottom: 0.3rem !important; }
          .print-container .mt-8 { margin-top: 1rem !important; }
          .print-container .space-y-3 > * + * { margin-top: 0.2rem !important; }
          .print-container .space-y-2 > * + * { margin-top: 0.15rem !important; }
          
          /* Compress paragraph spacing & line heights and force strict 10.5pt font-size uniform across all elements */
          .print-container p, 
          .print-container td, 
          .print-container div,
          .print-container li,
          .print-container span {
            line-height: 1.35 !important;
            font-size: 10.5pt !important;
          }
          .print-container .qr-text-1 { font-size: 6.5pt !important; }
          .print-container .qr-text-2 { font-size: 6pt !important; }
          .print-container .qr-text-3 { font-size: 5.5pt !important; }
          .print-container p {
            margin-top: 0.2rem !important;
            margin-bottom: 0.2rem !important;
          }
          .print-container .prose p,
          .print-container .prose li {
            margin-top: 0.2rem !important;
            margin-bottom: 0.2rem !important;
            line-height: 1.35 !important;
            text-align: justify !important;
            font-size: 10.5pt !important;
          }
          
          /* Compress biodata table rows for print */
          .print-container table {
            margin-top: 0.4rem !important;
            margin-bottom: 0.4rem !important;
          }
          .print-container table td {
            padding-top: 1px !important;
            padding-bottom: 1px !important;
          }
          
          /* Explicit Print Layout Fallbacks for Logo & Watermark & QR Code */
          .relative { position: relative !important; }
          .absolute { position: absolute !important; }
          .inset-0 { top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important; }
          .flex { display: flex !important; }
          .items-center { align-items: center !important; }
          .justify-center { justify-content: center !important; }
          .pointer-events-none { pointer-events: none !important; }
          .select-none { user-select: none !important; }
          .object-contain { object-fit: contain !important; }
          
          /* Main Logo positioning and sizing */
          .w-20 { width: 80px !important; }
          .h-24 { height: 96px !important; }
          .left-0 { left: 0 !important; }
          .top-0 { top: 0 !important; }
          
          /* Watermark positioning and subtle sizing/opacity */
          .w-96 { width: 384px !important; }
          .h-96 { height: 384px !important; }
          .opacity-\\[0\\.03\\] { opacity: 0.03 !important; }
          .opacity-3 { opacity: 0.03 !important; }

          /* QR Verification Badge Print Overrides */
          .gap-3 { gap: 12px !important; }
          .p-3 { padding: 12px !important; }
          .p-1\\.5 { padding: 6px !important; }
          .border-slate-300 { border-color: #cbd5e1 !important; }
          .rounded { border-radius: 6px !important; }
          .bg-slate-50\\/50 { background-color: rgba(248, 250, 252, 0.5) !important; }
          .bg-white { background-color: #ffffff !important; }
          .text-slate-900 { color: #000000 !important; }
          .text-slate-700 { color: #000000 !important; }
          .text-slate-600 { color: #000000 !important; }
          .text-slate-500 { color: #000000 !important; }
          .text-emerald-700 { color: #047857 !important; }
          .bg-emerald-600 { background-color: #059669 !important; }
          .w-\\[270px\\] { width: 270px !important; }
          .font-extrabold { font-weight: 800 !important; }
          .font-bold { font-weight: 700 !important; }
          .font-medium { font-weight: 500 !important; }
          .font-semibold { font-weight: 600 !important; }
          .tracking-wide { letter-spacing: 0.025em !important; }
          .tracking-wider { letter-spacing: 0.05em !important; }
          .leading-tight { line-height: 1.25 !important; }
          .leading-snug { line-height: 1.375 !important; }
          .flex-shrink-0 { flex-shrink: 0 !important; }
        </style>
      `;
      const printWindow = window.open('', '', 'height=600,width=800');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Cetak Surat - ' + logSurat.nomorSurat + '</title>');
        // Write parent styles (Tailwind, fonts, etc.)
        printWindow.document.write(parentStyles);
        // Write our print overrides
        printWindow.document.write(style);
        printWindow.document.write('</head><body>');
        printWindow.document.write('<div class="print-container">' + printContent + '</div>');
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        
        // Let images and CSS load completely
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 800);
      }
    }
  };

  const handlePrintAndUpload = async () => {
    // 1. Buka dialog cetak browser segera agar instan & responsif
    handlePrint();

    // 2. Jika belum terunggah ke Drive, unggah otomatis di background
    if (!pdfGenerated && onGeneratePdf) {
      try {
        const letterHtml = printAreaRef.current?.innerHTML || "";
        await onGeneratePdf(letterHtml);
      } catch (err) {
        console.error("Gagal melakukan sinkronisasi otomatis ke Google Drive:", err);
      }
    }
  };

  const verificationUrl = `${window.location.origin}/verifikasi/${logSurat.kodeVerifikasi}`;

  return (
    <div className="space-y-6">
      {/* Dynamic Action Sticky Bar */}
      <div className="bg-slate-900 text-white p-4 rounded-lg border border-[#B8860B]/30 flex flex-wrap justify-between items-center gap-4 shadow-lg sticky top-4 z-40 backdrop-blur-sm bg-slate-900/95">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2 rounded border border-emerald-500/40 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-[#C5A85C]">PREVIEW DOKUMEN SIAP CETAK</h4>
            <p className="text-xs text-slate-300">Nomor Surat Resmi: <strong className="font-mono text-white">{logSurat.nomorSurat}</strong></p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="btn-print-dokumen"
            onClick={handlePrintAndUpload}
            disabled={isGenerating}
            className="bg-[#B8860B] hover:bg-[#996F0A] disabled:opacity-50 text-slate-900 font-bold py-2.5 px-5 rounded text-xs flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Menyimpan ke Google Drive...
              </>
            ) : (
              <>
                <Printer className="w-4 h-4" />
                Cetak Surat (Print/PDF)
              </>
            )}
          </button>

          {pdfGenerated ? (
            <div className="flex items-center gap-1 bg-green-500/20 text-green-300 border border-green-500/40 px-3 py-2.5 rounded text-xs font-semibold">
              <CheckCircle className="w-4 h-4" />
              Terunggah ke Drive
            </div>
          ) : (
            !isGenerating && (
              <div className="flex items-center gap-1.5 bg-amber-500/10 text-[#C5A85C] border border-[#B8860B]/30 px-3 py-2.5 rounded text-[10px] uppercase font-bold tracking-wider animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#B8860B]" />
                Otomatis Simpan ke Google Drive
              </div>
            )
          )}
        </div>
      </div>

      {/* Style block to ensure both Live Preview and Print outputs share identical compact spacing rules */}
      <style dangerouslySetInnerHTML={{ __html: `
        .document-print-area {
          box-sizing: border-box !important;
        }
        .document-print-area p,
        .document-print-area td,
        .document-print-area div,
        .document-print-area li,
        .document-print-area span {
          line-height: 1.35 !important;
          font-size: 10.5pt !important;
        }
        .document-print-area .qr-text-1 { font-size: 6.5pt !important; }
        .document-print-area .qr-text-2 { font-size: 6pt !important; }
        .document-print-area .qr-text-3 { font-size: 5.5pt !important; }
        .document-print-area p {
          margin-top: 0.15rem !important;
          margin-bottom: 0.15rem !important;
        }
        .document-print-area .prose p,
        .document-print-area .prose li {
          margin-top: 0.15rem !important;
          margin-bottom: 0.15rem !important;
          line-height: 1.35 !important;
          text-align: justify !important;
          text-indent: 2rem !important;
          font-size: 10.5pt !important;
        }
        .document-print-area table {
          margin-top: 0.3rem !important;
          margin-bottom: 0.3rem !important;
        }
        .document-print-area table td {
          padding-top: 1px !important;
          padding-bottom: 1px !important;
        }
        .document-print-area .prose ul,
        .document-print-area .prose ol {
          margin-top: 0.15rem !important;
          margin-bottom: 0.15rem !important;
          padding-left: 1.25rem !important;
        }
        .document-print-area .prose li {
          margin-top: 1px !important;
          margin-bottom: 1px !important;
          line-height: 1.35 !important;
        }
      `}} />

      {/* Sheet Container: Designed to match exact real dimensions scaled to fit */}
      <div className="flex justify-center bg-slate-100 p-6 rounded-lg border border-slate-300 shadow-inner overflow-hidden">
        <div 
          ref={printAreaRef}
          className="bg-white text-black py-[1.5cm] px-[2cm] w-full max-w-[21cm] h-[29.7cm] max-h-[29.7cm] shadow-2xl relative border border-slate-200 flex flex-col justify-start overflow-hidden document-print-area"
          style={{ 
            fontFamily: "Arial, Helvetica, sans-serif", 
            fontSize: "10.5pt",
            lineHeight: "1.35",
            boxSizing: "border-box"
          }}
        >
          {/* WATERMARK BACKGROUND (SUBTLE EMBLEM) */}
          {pengaturan.logoUrl && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.03] z-0">
              <img 
                src={pengaturan.logoUrl} 
                alt="Watermark Desa" 
                className="w-96 h-96 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          {/* KOP SURAT KELEMBAGAAN */}
          <div className="flex items-center pb-1 relative z-10" style={{ minHeight: "100px" }}>
            {pengaturan.logoUrl && (
              <img 
                src={pengaturan.logoUrl} 
                alt="Logo Instansi" 
                className="w-20 h-24 object-contain absolute left-0 top-0"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="text-center w-full" style={{ paddingLeft: "90px", paddingRight: "10px" }}>
              <h1 className="text-[14pt] font-bold tracking-wide uppercase text-black" style={{ fontFamily: "Arial, sans-serif", lineHeight: "1.1", margin: "0 0 2px 0" }}>
                PEMERINTAH KABUPATEN {pengaturan.namaKabupaten.toUpperCase()}
              </h1>
              <h2 className="text-[12pt] font-bold tracking-wide uppercase text-black" style={{ fontFamily: "Arial, sans-serif", lineHeight: "1.1", margin: "0 0 2px 0" }}>
                KECAMATAN {pengaturan.namaKecamatan.toUpperCase()}
              </h2>
              <h3 className="text-[18pt] font-extrabold tracking-wider uppercase text-black" style={{ fontFamily: "Arial, sans-serif", lineHeight: "1.15", margin: "0 0 4px 0" }}>
                DESA {pengaturan.namaDesa.toUpperCase()}
              </h3>
              <p className="text-[9.5pt] text-black font-medium" style={{ fontFamily: "Arial, sans-serif", lineHeight: "1.2", margin: "0 0 1px 0" }}>
                {pengaturan.alamatKantorDesa} {pengaturan.kodePos ? `Kode Pos: ${pengaturan.kodePos}` : ""}
              </p>
              {pengaturan.email || pengaturan.websiteDesa ? (
                <p className="text-[9.5pt] text-black font-medium" style={{ fontFamily: "Arial, sans-serif", lineHeight: "1.2", margin: "0" }}>
                  {pengaturan.email ? `e-mail : ${pengaturan.email.toLowerCase()}` : ""}
                  {pengaturan.email && pengaturan.websiteDesa ? " . " : ""}
                  {pengaturan.websiteDesa ? `http://${pengaturan.websiteDesa.replace(/^https?:\/\//i, "").toLowerCase()}` : ""}
                </p>
              ) : null}
            </div>
          </div>

          {/* KOP DOUBLE LINE */}
          <div className="w-full mb-3 relative z-10">
            <div className="flex justify-end text-[9pt] font-sans font-bold pr-1 mb-0.5 text-black" style={{ fontFamily: "Arial, sans-serif" }}>
              Kode Pos : {pengaturan.kodePos}
            </div>
            <div className="border-t-[3px] border-black w-full"></div>
            <div className="border-t-[1px] border-black w-full mt-[1.5px]"></div>
          </div>

          {/* CORE BODY CONTAINER: flex-grow lets it expand/shrink while guaranteeing signature remains at the bottom */}
          <div className="flex-grow flex flex-col justify-start relative z-10 overflow-hidden">
            {/* JUDUL SURAT RESMI */}
            <div className="text-center mb-3">
              <h2 className="text-[13pt] font-bold uppercase tracking-wider underline text-black">
                {jenisSurat.namaSurat}
              </h2>
              <p className="text-[11pt] font-semibold text-black mt-0.5">
                Nomor: {logSurat.nomorSurat}
              </p>
            </div>

            {/* DOKUMEN: DATA PENDUDUK YANG DIMOHONKAN */}
            <div className="mb-3 space-y-2">
              <p className="indent-8 text-justify text-black">
                Yang bertanda tangan di bawah ini Kepala Desa {pengaturan.namaDesa}, Kecamatan {pengaturan.namaKecamatan}, Kabupaten {pengaturan.namaKabupaten}, menerangkan dengan sebenarnya bahwa penduduk dengan identitas di bawah ini:
              </p>

              {/* Biodata Table */}
              <table className="w-[90%] mx-auto text-left text-black" style={{ borderCollapse: "collapse" }}>
                <tbody>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 w-[35%] font-semibold text-black whitespace-nowrap">1. Nama Lengkap</td>
                    <td className="py-0.5 pr-2 w-[5%] text-black">:</td>
                    <td className="py-0.5 w-[60%] uppercase font-bold text-black">{penduduk.namaLengkap}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">2. NIK (KTP)</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 font-bold text-black">{penduduk.nik}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">3. Tempat, Tanggal Lahir</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 text-black">{penduduk.tempatLahir}, {getIndonesianDateString(penduduk.tanggalLahir)}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">4. Jenis Kelamin</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 text-black">{penduduk.jenisKelamin}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">5. Kewarganegaraan / Agama</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 text-black">{penduduk.kewarganegaraan} / {penduduk.agama}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">6. Status Perkawinan</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 text-black">{penduduk.statusPerkawinan}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">7. Pekerjaan</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 text-black">{penduduk.pekerjaan}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5 pr-3 font-semibold text-black whitespace-nowrap">8. Alamat Domisili</td>
                    <td className="py-0.5 pr-2 text-black">:</td>
                    <td className="py-0.5 leading-normal text-black">
                      {penduduk.alamat}  {penduduk.rtRw} Desa {pengaturan.namaDesa} Kec. {pengaturan.namaKecamatan} Kab. {pengaturan.namaKabupaten}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* DINAMIS: REDAKSIONAL TEMPLATE & HASIL EDIT */}
            <div className="mb-3 text-justify leading-relaxed">
              <div 
                className="prose prose-sm max-w-none text-black"
                dangerouslySetInnerHTML={{ __html: renderTemplateContent() }}
              />
            </div>

            {/* BAGIAN TANDA TANGAN (SIGNATURE BLOCK) - TEPAT DIBAWAH PENUTUP DOKUMEN */}
            <div className="mt-4 flex justify-end relative z-10" style={{ pageBreakInside: "avoid" }}>
              {/* Signature Block */}
              <div className="text-center min-w-[220px]">
                <p className="text-black leading-normal mb-1">
                  {pengaturan.namaDesa}, {getIndonesianDateString(logSurat.tanggalDibuat)}
                </p>
                <p className="font-bold uppercase text-black leading-normal">
                  {pengaturan.jabatanPenandatangan} {pengaturan.namaDesa}
                </p>
                
                {/* Signature / Stamp area */}
                <div className="h-16"></div>

                <p className="font-bold text-black underline uppercase leading-normal">
                  {pengaturan.namaKepalaDesa}
                </p>
                {pengaturan.nipKepalaDesa && (
                  <p className="font-sans text-[10.5pt] leading-normal text-black mt-0.5">
                    NIP. {pengaturan.nipKepalaDesa}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Keamanan Digital QR (Tanda Tangan Elektronik) - Pojok Kiri Bawah, Rapi & Tidak Dominan */}
          <div className="absolute left-[2cm] bottom-[1.5cm] flex items-center gap-2 text-left z-10" style={{ fontFamily: "Arial, sans-serif" }}>
            <div className="bg-white p-1 border border-slate-200 rounded shadow-xs flex-shrink-0 flex items-center justify-center">
              <QRCodeSVG 
                value={window.location.origin + "/verifikasi/" + logSurat.kodeVerifikasi}
                size={40}
                level="M"
                includeMargin={false}
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="qr-text-1 text-[6.5pt] font-extrabold text-black uppercase tracking-wider leading-none block">
                TERVERIFIKASI DIGITAL
              </span>
              <span className="qr-text-2 text-[6pt] text-black leading-normal mt-0.5 block">
                Pindai QR untuk verifikasi keaslian
              </span>
              <span className="qr-text-3 text-[5.5pt] font-sans font-bold text-black block mt-0.5">
                ID: {logSurat.kodeVerifikasi}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
