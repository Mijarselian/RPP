import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { marked } from "marked";
import { 
  ChevronLeft, 
  Sparkles, 
  Loader2, 
  Printer,
  CheckCircle2,
  FileDown
} from "lucide-react";
import { SUBJECTS, SCHOOL_TYPES, DISABILITY_TYPES, CURRICULUMS } from "./constants";
import { generateRPP } from "./services/geminiService";

type Step = "SELECT_SUBJECT" | "INPUT_TOPIC" | "GENERATING" | "RESULT";

export default function App() {
  const [step, setStep] = useState<Step>("SELECT_SUBJECT");
  const [selectedSubject, setSelectedSubject] = useState<typeof SUBJECTS[0] | null>(null);
  const [schoolType, setSchoolType] = useState("SD");
  const [curriculum, setCurriculum] = useState("merdeka");
  const [disabilityType, setDisabilityType] = useState("");
  const [topic, setTopic] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [nip, setNip] = useState("");
  const [principalName, setPrincipalName] = useState("");
  const [principalNip, setPrincipalNip] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSelectSubject = (subject: typeof SUBJECTS[0]) => {
    setSelectedSubject(subject);
    setStep("INPUT_TOPIC");
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    
    setLoading(true);
    setStep("GENERATING");
    try {
      const rppContent = await generateRPP(
        selectedSubject?.name || "", 
        topic, 
        teacherName, 
        nip,
        schoolType,
        curriculum,
        principalName,
        principalNip,
        disabilityType
      );
      setResult(rppContent || "");
      setStep("RESULT");
    } catch (error) {
      alert("Terjadi kesalahan saat membuat RPP. Silakan coba lagi.");
      setStep("INPUT_TOPIC");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportWord = async () => {
    try {
      const htmlContent = marked.parse(result);
      
      const preHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>RPP</title></head><body>";
      const postHtml = "</body></html>";
      const fullHtml = preHtml + htmlContent + postHtml;

      const blob = new Blob(['\ufeff', fullHtml], {
        type: 'application/msword'
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `RPP_${selectedSubject?.name}_${topic.substring(0, 20)}.doc`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Word export failed:", error);
      alert("Gagal mengunduh file Word. Silakan coba lagi.");
    }
  };

  const reset = () => {
    setStep("SELECT_SUBJECT");
    setSelectedSubject(null);
    setSchoolType("SD");
    setCurriculum("merdeka");
    setDisabilityType("");
    setTopic("");
    setTeacherName("");
    setNip("");
    setPrincipalName("");
    setPrincipalNip("");
    setResult("");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              R
            </div>
            <h1 className="font-bold text-lg hidden sm:block">RPP Generator SD Kelas 5</h1>
          </div>
          {step !== "SELECT_SUBJECT" && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Kembali
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {step === "SELECT_SUBJECT" && (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
              id="subject-grid-container"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Pilih Mata Pelajaran</h2>
                <p className="text-slate-500 max-w-xl mx-auto text-lg lowercase first-letter:uppercase">pilih salah satu mata pelajaran di bawah ini untuk memulai pembuatan rpp kelas 5 sd.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="subject-list">
                {SUBJECTS.map((subject) => {
                  const Icon = subject.icon;
                  return (
                    <button
                      key={subject.id}
                      id={`subject-${subject.id}`}
                      onClick={() => handleSelectSubject(subject)}
                      className="group relative p-6 bg-white border border-slate-200 rounded-2xl text-left hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 overflow-hidden"
                    >
                      <div className={`w-12 h-12 ${subject.color} rounded-xl flex items-center justify-center text-white mb-4 transition-transform group-hover:scale-110`}>
                        <Icon strokeWidth={2.5} />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-slate-800">{subject.name}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed lowercase first-letter:uppercase">{subject.description}</p>
                      
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === "INPUT_TOPIC" && selectedSubject && (
            <motion.div
              key="topic"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto space-y-8"
              id="input-form-container"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${selectedSubject.color} rounded-xl flex items-center justify-center text-white`}>
                    <selectedSubject.icon strokeWidth={2.5} />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-indigo-600 uppercase tracking-wider">Langkah 2</span>
                    <h2 className="text-2xl font-bold">{selectedSubject.name}</h2>
                  </div>
                </div>
                <h3 className="text-xl font-semibold">Tentukan Topik Pembelajaran</h3>
                <p className="text-slate-500">Masukkan judul bab atau topik spesifik yang ingin diajarkan. AI akan menyusun rencana pembelajaran lengkap berdasarkan kurikulum merdeka.</p>
              </div>

              <div className="space-y-6" id="form-body">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Jenjang / Tipe Sekolah</label>
                    <div className="flex gap-2">
                      {SCHOOL_TYPES.map((type) => (
                        <button
                          key={type.id}
                          onClick={() => setSchoolType(type.id)}
                          className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${
                            schoolType === type.id 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                          }`}
                        >
                          {type.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Kurikulum</label>
                    <div className="flex gap-2">
                      {CURRICULUMS.map((curr) => (
                        <button
                          key={curr.id}
                          onClick={() => setCurriculum(curr.id)}
                          className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${
                            curriculum === curr.id 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                          }`}
                        >
                          {curr.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {schoolType === "SDLB" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <label htmlFor="disability-select" className="block text-sm font-medium text-slate-700 mb-2">Tipe Kekhususan SLB</label>
                    <select
                      id="disability-select"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all text-base"
                      value={disabilityType}
                      onChange={(e) => setDisabilityType(e.target.value)}
                    >
                      <option value="">-- Pilih Kekhususan --</option>
                      {DISABILITY_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="teacher-input" className="block text-sm font-medium text-slate-700 mb-2">Nama Guru Kelas</label>
                    <input
                      id="teacher-input"
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-base"
                      placeholder="Nama Lengkap & Gelar"
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="nip-input" className="block text-sm font-medium text-slate-700 mb-2">NIP Guru</label>
                    <input
                      id="nip-input"
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-base"
                      placeholder="Contoh: 19850101..."
                      value={nip}
                      onChange={(e) => setNip(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="principal-input" className="block text-sm font-medium text-slate-700 mb-2">Nama Kepala Sekolah</label>
                    <input
                      id="principal-input"
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-base"
                      placeholder="Nama Kepala Sekolah"
                      value={principalName}
                      onChange={(e) => setPrincipalName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="principal-nip-input" className="block text-sm font-medium text-slate-700 mb-2">NIP Kepala Sekolah</label>
                    <input
                      id="principal-nip-input"
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-base"
                      placeholder="NIP Kepala Sekolah"
                      value={principalNip}
                      onChange={(e) => setPrincipalNip(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="topic-input" className="block text-sm font-medium text-slate-700 mb-2">Judul Materi / Topik</label>
                  <textarea
                    id="topic-input"
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none text-lg"
                    placeholder="Contoh: Operasi Hitung Pecahan Campuran atau Ekosistem Laut..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>

                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex gap-3 items-start">
                  <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-indigo-800 leading-relaxed uppercase font-semibold">
                    AI kami akan membuat rpp yang selaras dengan profil pelajar pancasila dan tujuan pembelajaran kurikulum merdeka.
                  </p>
                </div>

                <button
                  id="generate-button"
                  onClick={handleGenerate}
                  disabled={!topic.trim() || loading || (schoolType === "SDLB" && !disabilityType)}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98]"
                >
                  Buat RPP Sekarang
                </button>
              </div>
            </motion.div>
          )}

          {step === "GENERATING" && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
              id="loading-container"
            >
              <div className="relative">
                <div className="absolute inset-0 animate-ping opacity-20 bg-indigo-500 rounded-full"></div>
                <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold">Menyusun RPP Anda...</h3>
                <p className="text-slate-500 animate-pulse">Sedang menganalisis kurikulum dan menyusun strategi pembelajaran terbaik.</p>
              </div>
            </motion.div>
          )}

          {step === "RESULT" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
              id="result-container"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                    RPP Berhasil Dibuat
                  </h2>
                  <p className="text-slate-500">Anda dapat meninjau, menyalin, atau mencetak hasil rpp di bawah ini.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleExportWord}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
                  >
                    <FileDown className="w-4 h-4" />
                    Download Word
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    Cetak
                  </button>
                  <button 
                    onClick={reset}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
                  >
                    Mulai Baru
                  </button>
                </div>
              </div>

              {/* RPP Content */}
              <div 
                className="bg-white border border-slate-200 rounded-3xl shadow-xl p-8 md:p-12 prose prose-slate max-w-none print:shadow-none print:border-none print:p-0"
                id="rpp-paper"
              >
                <div className="markdown-content">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              </div>
              
              <div className="flex justify-center pt-8 print:hidden">
                <button 
                  onClick={reset}
                  className="text-slate-400 hover:text-indigo-600 font-medium transition-colors"
                >
                  ← Buat RPP Pelajaran Lain
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 border-t border-slate-200 mt-20 print:hidden">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© 2024 Generator RPP Digital. Membantu Admin Guru SD Kelas 5.</p>
        </div>
      </footer>

      {/* Global CSS for printing and markdown polish */}
      <style>{`
        @media print {
          body { background: white; }
          header, footer, button, .print\\:hidden { display: none !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:border-none { border: none !important; }
          .print\\:p-0 { padding: 0 !important; }
          main { padding: 0 !important; margin: 0 !important; }
          #rpp-paper { width: 100% !important; margin: 0 !important; }
        }
        .markdown-content h1 { font-size: 1.875rem; font-weight: 800; margin-bottom: 1.5rem; text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 1rem; color: #1e293b; }
        .markdown-content h2 { font-size: 1.5rem; font-weight: 700; margin-top: 2rem; margin-bottom: 1rem; color: #334155; border-left: 4px solid #4f46e5; padding-left: 1rem; }
        .markdown-content h3 { font-size: 1.25rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.75rem; color: #475569; }
        .markdown-content p { margin-bottom: 1rem; line-height: 1.7; color: #334155; }
        .markdown-content ul, .markdown-content ol { margin-bottom: 1.5rem; padding-left: 1.5rem; }
        .markdown-content li { margin-bottom: 0.5rem; list-style-type: disc; }
        .markdown-content table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; margin-top: 2rem; }
        .markdown-content th, .markdown-content td { border: 1px solid #e2e8f0; padding: 0.75rem; text-align: left; }
        .markdown-content th { background-color: #f8fafc; font-weight: 600; }
        /* Hide borders for signature tables */
        .markdown-content table:last-child { border: none !important; }
        .markdown-content table:last-child td, .markdown-content table:last-child th { border: none !important; padding: 0.5rem 0; }
        .markdown-content strong { color: #0f172a; }
      `}</style>
    </div>
  );
}

