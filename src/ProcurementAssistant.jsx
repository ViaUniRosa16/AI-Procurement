import { useState } from "react";
import { 
  Upload, 
  User, 
  CheckCircle, 
  XCircle, 
  ChevronDown, 
  FileText, 
  AlertTriangle,
  Search,
  Loader2,
  File,
  X,
  AlertCircle
} from "lucide-react";

export default function LexProcureDashboard() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // State untuk Hasil & Error
  const [analysis, setAnalysis] = useState(null);
  const [extensionError, setExtensionError] = useState(false); // State khusus error ekstensi
  
  // Form State
  const [docType, setDocType] = useState("");
  const [namaPengadaan, setNamaPengadaan] = useState("");
  const [isDocTypeMissing, setIsDocTypeMissing] = useState(false); // Validasi tipe dokumen
  
  const [loading, setLoading] = useState(false);

  // --- Constants ---
  const ALLOWED_EXTENSIONS = ["docx", "pdf"];

  // --- Mapping Label ---
  const labelMapping = {
    nama_pengirim: "Nama Pengirim Ditemukan",
    nama_penerima: "Nama Penerima Ditemukan",
    latar_belakang: "Latar Belakang Ditemukan",
    anggota_panitia: "Anggota Panitia Pengadaan Ditemukan",
    tanda_tangan: "Tanda Tangan Pengirim Memo Ditemukan"
  };

  // --- Handle Input File (Tanpa Blokir Awal) ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        setUploadedFile(file);
        resetState();
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
        setUploadedFile(file);
        resetState();
    }
  };

  const resetState = () => {
    setAnalysis(null);
    setExtensionError(false);
    setIsDocTypeMissing(false);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setUploadedFile(null);
    resetState();
  };

  // --- LOGIKA UTAMA: Cek Dokumen ---
  const handleAnalyze = async () => {
    // 1. Reset Error sebelumnya
    setExtensionError(false);
    setIsDocTypeMissing(false);
    setAnalysis(null);

    // 2. Validasi: Tipe Dokumen Wajib Dipilih
    if (!docType) {
        setIsDocTypeMissing(true);
        return; // Stop proses
    }

    if (!uploadedFile) return;

    // 3. Validasi: Cek Ekstensi File
    const extension = uploadedFile.name.split(".").pop().toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
        // Jika salah ekstensi, set error state agar muncul UI Error di tengah
        setExtensionError(true);
        return; 
    }
    
    // 4. Jika Lolos Validasi, Lanjut Loading & Analisa
    setLoading(true);

    setTimeout(() => {
        // Dummy Data Response (Skenario Sukses)
        const dummyResponse = {
            success: true,
            analysis: {
                nama_pengirim: { status: true, desc: "Bpk. Ahmad Fauzi" },
                nama_penerima: { status: true, desc: "Divisi Pengadaan" },
                latar_belakang: { status: true, desc: "Kebutuhan upgrade server." },
                anggota_panitia: { status: true, desc: "Terlampir dalam SK." },
                tanda_tangan: { status: false, desc: "Tanda tangan basah tidak terdeteksi." }, 
                summary: "Document telah mencakup 4 bagian penting yang wajib tercantum di dalam dokumen pengadaan ini."
            }
        };
        setAnalysis(dummyResponse.analysis);
        setLoading(false);
    }, 2000);
  };

  // --- Helper UI Variables ---
  const dynamicKeys = analysis 
    ? Object.keys(analysis).filter((k) => k !== "summary" && labelMapping[k]) 
    : [];
  const total = dynamicKeys.length || 1; 
  const benar = analysis 
    ? dynamicKeys.filter((key) => analysis[key]?.status === true).length 
    : 0;
  const scoreDisplay = `${benar}/${total}`;

  // SVG Circle Calc
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - ((benar / total) * circumference); 

  return (
    <div className="min-h-screen flex bg-[#F0F5F8] font-sans text-slate-800 overflow-hidden">
      
      {/* === LEFT SIDEBAR === */}
      <aside className="w-[340px] bg-[#EAF6F8] p-6 flex flex-col gap-6 border-r border-cyan-100 shadow-[2px_0_20px_rgba(0,94,106,0.05)] z-20 relative">
        
        {/* Logo */}
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center">
            <span className="font-bold text-2xl text-[#F15A23] tracking-tighter">BNI</span>
            <div className="h-6 w-[1.5px] bg-slate-300 mx-3"></div>
            <div className="flex items-center gap-1 text-[#005E6A] font-bold text-xl tracking-tight">
               <div className="relative">
                 <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#F15A23] rounded-full"></div>
                 <FileText className="text-[#005E6A]" size={20} />
               </div>
               LexProcure
            </div>
          </div>
        </div>

        {/* Input Forms */}
        <div className="space-y-4">
          
          {/* Dropdown 1: Tipe Dokumen (WAJIB) */}
          <div className="relative group transition-all duration-300">
            <div className={`absolute left-4 top-4 text-[#005E6A]`}>
               <FileText size={18}/>
            </div>
            <select
              value={docType}
              onChange={(e) => {
                  setDocType(e.target.value);
                  setIsDocTypeMissing(false); // Hilangkan error saat user memilih
              }}
              className={`w-full pl-12 pr-10 py-4 rounded-xl shadow-sm border text-sm font-semibold text-[#005E6A] focus:outline-none appearance-none cursor-pointer
                ${isDocTypeMissing 
                    ? "bg-red-50 border-red-500 ring-1 ring-red-500" // Style Error
                    : "bg-gradient-to-br from-[#D9EEF2] to-[#CFE9ED] border-cyan-100/50 focus:ring-2 focus:ring-[#005E6A]/20"
                }
              `}
            >
              <option value="">Tipe Dokumen {isDocTypeMissing ? "(Wajib Dipilih!)" : ""}</option>
              <option value="memo">Memo Pembentukan Panitia</option>
              <option value="kontrak">Draft Kontrak</option>
            </select>
            <ChevronDown className="absolute right-4 top-4 text-[#005E6A]" size={18} />
          </div>

          {/* Dropdown 2: Nama Pengadaan (OPSIONAL) */}
          <div className="relative group transition-all duration-300">
            <div className="absolute left-4 top-4 text-[#005E6A]">
               <FileText size={18}/> 
            </div>
            <select
              value={namaPengadaan}
              onChange={(e) => setNamaPengadaan(e.target.value)}
              className="w-full pl-12 pr-10 py-4 rounded-xl bg-gradient-to-br from-[#D9EEF2] to-[#CFE9ED] shadow-sm border border-cyan-100/50 text-sm font-semibold text-[#005E6A] focus:outline-none focus:ring-2 focus:ring-[#005E6A]/20 cursor-pointer appearance-none"
            >
              <option value="">Nama Pengadaan (Opsional)</option>
              <option value="project_a">Lisensi Robotic PACE</option>
              <option value="project_b">Renovasi Cabang</option>
            </select>
            <ChevronDown className="absolute right-4 top-4 text-[#005E6A]" size={18} />
          </div>
        </div>

        {/* Upload Area */}
        <div 
          onClick={() => document.getElementById("fileInput").click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative group flex-1 min-h-[200px] flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden
            ${isDragging 
                ? "border-[#005E6A] bg-teal-50 scale-[1.02]" 
                : "border-[#A0D6DC] bg-white hover:bg-[#FAFEFF] hover:border-[#005E6A]/50"
            }
          `}
        >
          {uploadedFile ? (
             <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                <div className="relative mb-4 shadow-lg shadow-orange-100 rounded-lg">
                    {/* Icon File Besar */}
                    <div className="w-16 h-20 bg-[#F15A23] rounded-lg flex items-center justify-center">
                        <File className="text-white" size={32} />
                    </div>
                    {/* Badge Extension */}
                    <div className={`absolute -bottom-2 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded shadow border uppercase
                        ${extensionError 
                            ? "bg-red-600 text-white border-red-700" // Badge merah jika error
                            : "bg-white text-gray-600 border-gray-200"
                        }
                    `}>
                        {uploadedFile.name.split('.').pop()}
                    </div>
                </div>
                <p className="text-sm font-bold text-gray-700 text-center px-4 break-all line-clamp-2">
                    {uploadedFile.name}
                </p>
                
                <button 
                    onClick={handleRemoveFile}
                    className="mt-4 flex items-center gap-1 text-xs text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-full transition-colors z-10"
                >
                    <X size={12}/> Ganti File
                </button>
             </div>
          ) : (
            <div className="flex flex-col items-center text-center p-4">
               <div className="w-16 h-16 bg-[#FFF4F0] rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Upload size={32} className="text-[#F15A23]" />
               </div>
               <p className="text-sm font-bold text-gray-600">Drag and drop or Browse</p>
            </div>
          )}
          
          <input id="fileInput" type="file" className="hidden" onChange={handleFileChange} />
        </div>

        {/* Action Button */}
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`w-full py-4 rounded-xl font-bold shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm tracking-wide
            ${loading 
              ? "bg-[#CFE9ED] text-[#8CBAC1] cursor-not-allowed shadow-none" 
              : "bg-[#B2EBF2] text-[#005E6A] hover:bg-[#80DEEA] hover:shadow-teal-200 active:scale-[0.98]"}`}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" /> Memproses...
            </>
          ) : "Cek Dokumen"}
        </button>
      </aside>


      {/* === MAIN CONTENT === */}
      <main className="flex-1 flex flex-col h-screen relative bg-[#F4F7F9]">
        
        {/* Header */}
        <header className="bg-[#005E6A] h-[80px] px-8 flex justify-between items-center shadow-md z-10 shrink-0">
          <h1 className="text-lg font-bold text-white tracking-wide">Hasil Pemeriksaan Dokumen</h1>
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-bold text-white">Via Uni Rosa Sianipar</p>
              <p className="text-[11px] text-teal-100 opacity-80">Procurement Specialist</p>
            </div>
            <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-white border border-white/20">
              <User size={20} />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative">
          
          {/* State: Kosong (Belum ada aksi) */}
          {!analysis && !loading && !extensionError && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 select-none">
                <div className="bg-white p-8 rounded-full shadow-sm mb-6">
                   <Search size={64} className="text-[#CFE9ED]" />
                </div>
                <h2 className="text-xl font-bold text-gray-500">Menunggu Dokumen</h2>
             </div>
          )}

          {/* State: Loading */}
          {loading && (
             <div className="absolute inset-0 z-30 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                 <div className="bg-white p-8 rounded-3xl shadow-xl flex flex-col items-center">
                    <Loader2 size={48} className="text-[#005E6A] animate-spin mb-4" />
                    <h3 className="text-[#005E6A] font-bold">Menganalisis...</h3>
                 </div>
             </div>
          )}

          {/* Grid Layout untuk Hasil / Error */}
          {(analysis || extensionError) && (
          <div className="h-full overflow-y-auto p-8">
            <div className="max-w-[1200px] mx-auto grid grid-cols-12 gap-8 animate-in slide-in-from-bottom-4 duration-500">
              
              {/* === KOLOM TENGAH (HASIL / ERROR) === */}
              <div className="col-span-12 lg:col-span-8 space-y-6">
                
                {/* 1. STATE ERROR EXTENSION (Tampilan Sesuai Gambar) */}
                {extensionError ? (
                    <div className="bg-white rounded-xl shadow-sm border border-[#005E6A] p-0 overflow-hidden">
                        {/* Header Box */}
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-bold text-lg text-slate-800">Score Kepatuhan</h3>
                        </div>
                        
                        {/* Body Box */}
                        <div className="p-8 flex items-center gap-6">
                            {/* Icon Lingkaran Merah Besar */}
                            <div className="w-24 h-24 rounded-full border-4 border-[#CC0000] flex items-center justify-center flex-shrink-0">
                                <span className="text-6xl font-bold text-[#CC0000]">!</span>
                            </div>
                            
                            {/* Teks Error */}
                            <p className="text-slate-600 text-lg leading-relaxed italic">
                                Harap periksa kembali extension dokumen anda tidak di dapat di proses untuk tipe dokumen ini
                            </p>
                        </div>
                    </div>
                ) : (
                    /* 2. STATE SUKSES (Score & Checklist) */
                    <>
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-8 relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-2 h-full bg-[#005E6A]"></div>
                          <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                              <svg className="w-full h-full transform -rotate-90">
                                <circle cx="50%" cy="50%" r={radius} stroke="#EEF2F6" strokeWidth="8" fill="transparent" />
                                <circle 
                                  cx="50%" cy="50%" r={radius} stroke="#005E6A" strokeWidth="8" fill="transparent"
                                  strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round"
                                />
                              </svg>
                              <span className="absolute text-3xl font-bold text-slate-800">{scoreDisplay}</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-xl text-slate-800 mb-2">Score Kepatuhan</h3>
                            <p className="text-sm text-slate-500">{analysis.summary}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {dynamicKeys.map((key) => (
                            <div key={key} className="bg-white border border-slate-100 rounded-xl px-6 py-4 shadow-sm flex justify-between items-center">
                               <div className="flex items-center gap-4">
                                    {analysis[key]?.status ? <CheckCircle className="text-[#005E6A]"/> : <XCircle className="text-red-500"/>}
                                    <span className="font-bold text-slate-700 text-sm">{labelMapping[key]}</span>
                               </div>
                               <ChevronDown className="text-gray-300" size={18} />
                            </div>
                          ))}
                        </div>
                    </>
                )}
              </div>

              {/* === KOLOM KANAN (RECOMMENDATION) === */}
              <div className="col-span-12 lg:col-span-4 space-y-6">
                 <div className="sticky top-0">
                    <div className="bg-[#005E6A] text-white text-xs font-bold py-3 px-4 rounded-t-xl tracking-wider text-center">
                        RECOMMENDATION
                    </div>
                    {/* Jika Error Extension, Body Recommendation Kosong (Sesuai Gambar) */}
                    <div className="bg-[#F4F8F9] rounded-b-xl min-h-[500px]">
                        {/* Render Recommendation hanya jika Analysis sukses & ada issue */}
                        {!extensionError && analysis && benar < total && (
                             <div className="bg-white border-l-4 border-red-500 p-4 m-4 shadow-sm">
                                <p className="text-xs text-slate-600 italic">"Tanda tangan tidak ditemukan..."</p>
                             </div>
                        )}
                    </div>
                 </div>
              </div>

            </div>
          </div>
          )}

        </div>
      </main>
    </div>
  );
}