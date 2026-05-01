import { Calculator, BookOpen, Atom, Globe, Shield } from "lucide-react";

export const SUBJECTS = [
  {
    id: "matematika",
    name: "Matematika",
    icon: Calculator,
    description: "Operasi hitung, geometri, dan pemecahan masalah angka.",
    color: "bg-blue-500",
  },
  {
    id: "bahasa-indonesia",
    name: "Bahasa Indonesia",
    icon: BookOpen,
    description: "Kemampuan literasi, membaca, menulis, dan berbicara.",
    color: "bg-red-500",
  },
  {
    id: "ipa",
    name: "IPA (Sains)",
    icon: Atom,
    description: "Eksplorasi alam, makhluk hidup, dan fenomena fisik.",
    color: "bg-green-500",
  },
  {
    id: "ips",
    name: "IPS (Sosial)",
    icon: Globe,
    description: "Sejarah, geografi, dan kehidupan bermasyarakat.",
    color: "bg-orange-500",
  },
  {
    id: "pkn",
    name: "Pendidikan Pancasila",
    icon: Shield,
    description: "Nilai kebangsaan, kewarganegaraan, dan moral.",
    color: "bg-purple-500",
  },
];

export const SCHOOL_TYPES = [
  { id: "SD", name: "SD Umum" },
  { id: "SDLB", name: "SDLB (Sekolah Luar Biasa)" },
];

export const DISABILITY_TYPES = [
  "Tunnetra (A/Gangguan Penglihatan)",
  "Tunarungu (B/Gangguan Pendengaran)",
  "Tunagrahita (C/Hambatan Intelektual)",
  "Tunadaksa (D/Hambatan Fisik)",
  "Autisme (Q)",
  "Tunalaras (E/Hambatan Emosi)",
  "Lamban Belajar (Slow Learner)",
];

export const CURRICULUMS = [
  { id: "merdeka", name: "Kurikulum Merdeka" },
  { id: "k13", name: "Kurikulum 2013 (K13)" },
];
