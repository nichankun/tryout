import type { QuestionCategory } from "@/lib/constants/question-categories";
import { SKD_TRAINING_THRESHOLDS } from "@/lib/constants/scoring";

export const SKD_SUBTEST_DETAILS: Record<
  QuestionCategory,
  {
    code: QuestionCategory;
    title: string;
    shortTitle: string;
    passingGrade: number;
    topics: string;
  }
> = {
  TWK: {
    code: "TWK",
    title: "Tes Wawasan Kebangsaan",
    shortTitle: "Wawasan Kebangsaan",
    passingGrade: SKD_TRAINING_THRESHOLDS.twk,
    topics: "Nasionalisme, Integritas, Bela Negara, Pilar Negara, dan Bahasa Negara.",
  },
  TIU: {
    code: "TIU",
    title: "Tes Inteligensia Umum",
    shortTitle: "Inteligensia Umum",
    passingGrade: SKD_TRAINING_THRESHOLDS.tiu,
    topics: "Kemampuan Verbal, Numerik, dan Figural.",
  },
  TKP: {
    code: "TKP",
    title: "Tes Karakteristik Pribadi",
    shortTitle: "Karakteristik Pribadi",
    passingGrade: SKD_TRAINING_THRESHOLDS.tkp,
    topics: "Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, dan Anti Radikalisme.",
  },
};

const shortDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const fullDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function toValidDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Formats a date concisely for history tables and summary metadata. */
export function formatRiwayatDate(
  value: Date | string | null | undefined,
  variant: "short" | "long" = "short",
): string {
  const date = toValidDate(value);
  if (!date) return "-";
  return (variant === "long" ? fullDateTimeFormatter : shortDateTimeFormatter).format(date);
}

/** Formats elapsed tryout duration between startTime and endTime in readable Indonesian. */
export function formatAttemptDuration(
  start: Date | string | null | undefined,
  end: Date | string | null | undefined,
): string | null {
  const startDate = toValidDate(start);
  const endDate = toValidDate(end);
  if (!startDate || !endDate) return null;

  const diffSeconds = Math.round((endDate.getTime() - startDate.getTime()) / 1000);
  if (diffSeconds <= 0 || diffSeconds > 24 * 60 * 60) return null;

  const hours = Math.floor(diffSeconds / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours} jam ${minutes} mnt` : `${hours} jam`;
  }
  if (minutes > 0) {
    return seconds > 0 && minutes < 10 ? `${minutes} mnt ${seconds} dtk` : `${minutes} mnt`;
  }
  return `${seconds} dtk`;
}

/** Clamps a score ratio to an integer percentage between 0 and 100. */
export function calcScorePercent(score: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((score / maxScore) * 100)));
}
