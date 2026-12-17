/**
 * types/tryout.ts
 *
 * Type definitions untuk halaman tryout.
 * Soal bergambar menggunakan aset yang diunggah admin.
 */

import type { QuestionCategory, QuestionSubcategory } from "@/lib/constants/question-categories";

// ==========================================
// KONSTANTA KONFIGURASI TIMER
// ==========================================
export const TIMER_CONFIG = {
  durationSeconds: 100 * 60,
  warningThresholdSeconds: 10 * 60,
  criticalThresholdSeconds: 5 * 60,
} as const;

// ==========================================
// KONSTANTA TEKS UI
// ==========================================
export const TEXT_CONTENT = {
  headerBadge:      "CAT",
  headerTitle:      "Ujian Seleksi Kompetensi Dasar",
  headerSubtitle:   "SKD CPNS ·",
  progressLabel:    "Progress Pengerjaan",
  questionNumberLabel: "Soal Nomor",
  actionPrev:       "Sebelumnya",
  actionNext:       "Selanjutnya",
  actionFlag:       "Ragu-Ragu",
  actionUnflag:     "Batalkan Ragu",
  flagTooltip:      "Tandai soal ini untuk ditinjau kembali",
  sidebarTitle:     "Navigasi Soal",
  statusAnswered:   "Terjawab",
  statusFlagged:    "Ragu-Ragu",
  statusUnanswered: "Belum",
  btnSubmit:        "Selesai Ujian",
  btnSubmitting:    "Mengirim...",
  alertTitle:       "Yakin ingin mengakhiri ujian?",
  alertCancel:      "Kembali ke Ujian",
  alertConfirm:     "Ya, Selesaikan",
  tipsTitle:        "Tips Ujian",
  tipsDesc:         "Kerjakan soal yang paling mudah terlebih dahulu. Gunakan fitur Ragu-Ragu untuk menandai soal yang ingin ditinjau ulang.",
} as const;

// ==========================================
// TIPE ENUM
// ==========================================
export type SubTest      = QuestionCategory;
export type AnswerStatus = "answered" | "flagged" | "unanswered";

// ==========================================
// PILIHAN SOAL
// ==========================================
export interface QuestionChoice {
  opsi:  string;
  teks:  string;
  poin?: number;
  imageUrl?: string | null;
  imageAlt?: string | null;
}


// ==========================================
// SOAL
// ==========================================
export interface Question {
  id:         number;
  kategori:   SubTest;
  subkategori: QuestionSubcategory | null;
  pertanyaan: string;

  imageUrl: string | null;
  imageAlt: string | null;
  legacyImageMissing?: boolean;

  pilihan: QuestionChoice[];
}

// ==========================================
// JAWABAN SISWA (STATE LOKAL)
// ==========================================
export interface UserAnswer {
  selectedKey: string | null;
  status:      AnswerStatus;
}
