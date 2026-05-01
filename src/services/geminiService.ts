import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateRPP(
  subject: string, 
  topic: string, 
  teacherName: string, 
  nip: string,
  schoolType: string,
  curriculum: string,
  principalName: string,
  principalNip: string,
  disabilityType?: string
) {
  const prompt = `
    Buatlah Rencana Pelaksanaan Pembelajaran (RPP) yang mendetail untuk:
    Jenjang: ${schoolType === 'SDLB' ? 'Sekolah Dasar Luar Biasa (SDLB)' : 'Sekolah Dasar (SD)'}
    ${schoolType === 'SDLB' ? `Kekhususan: ${disabilityType}` : ''}
    Kelas: 5
    Mata Pelajaran: ${subject}
    Topik/Materi: ${topic}
    Nama Guru: ${teacherName}
    NIP Guru: ${nip}
    Nama Kepala Sekolah: ${principalName}
    NIP Kepala Sekolah: ${principalNip}
    Kurikulum: ${curriculum === 'merdeka' ? 'Kurikulum Merdeka' : 'Kurikulum 2013 (K13)'} ${schoolType === 'SDLB' ? '(Adaptif SLB)' : ''}

    RPP harus mencakup bagian-bagian standar Indonesia:
    1. Identitas (Nama Sekolah, Mata Pelajaran, Kelas/Semester, Alokasi Waktu)
    ${curriculum === 'merdeka' ? `
    2. Kompetensi Awal & Profil Pelajar Pancasila
    3. Sarana dan Prasarana
    4. Target Peserta Didik
    5. Model Pembelajaran
    6. Komponen Inti (Tujuan Pembelajaran, Pemahaman Bermakna, Pertanyaan Pemantik, Kegiatan Pembelajaran)
    7. Asesmen, Pengayaan, dan Remedial
    ` : `
    2. Kompetensi Inti (KI)
    3. Kompetensi Dasar (KD) dan Indikator
    4. Tujuan Pembelajaran
    5. Materi Pembelajaran
    6. Metode Pembelajaran
    7. Langkah-langkah Kegiatan Pembelajaran
    8. Penilaian Hasil Belajar
    `}

    DI BAGIAN PALING BAWAH, buatlah tata letak tanda tangan menggunakan tabel Markdown tanpa border (atau format yang rapi) sebagai berikut:
    
    Mengetahui,
    [Tempat], [Tanggal Hari Ini]
    
    | Kepala Sekolah | Guru Kelas |
    | :--- | :--- |
    | | |
    | | |
    | **${principalName}** | **${teacherName}** |
    | NIP. ${principalNip} | NIP. ${nip} |

    Gunakan format Markdown yang sangat rapi, profesional, dan sesuai standar administrasi sekolah di Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error generating RPP:", error);
    throw new Error("Gagal menghasilkan RPP. Silakan coba lagi.");
  }
}
