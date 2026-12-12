export const QUESTION_CATEGORIES = ["TWK", "TIU", "TKP"] as const;

export const QUESTION_SUBCATEGORIES = {
  TWK: [
    "Nasionalisme",
    "Integritas",
    "Bela Negara",
    "Pilar Negara",
    "Bahasa Negara",
  ],
  TIU: [
    "Silogisme",
    "Penalaran Induktif",
    "Analitis",
    "Berhitung",
    "Deret Angka",
    "Perbandingan Kuantitatif",
    "Soal Cerita",
    "Analogi Figural",
    "Serial Figural",
    "Penalaran Matriks",
  ],
  TKP: [
    "Pelayanan Publik",
    "Jejaring Kerja",
    "Sosial Budaya",
    "Teknologi Informasi dan Komunikasi",
    "Profesionalisme",
    "Anti Radikalisme",
  ],
} as const;

export const QUESTION_SUBCATEGORY_VALUES = [
  ...QUESTION_SUBCATEGORIES.TWK,
  ...QUESTION_SUBCATEGORIES.TIU,
  ...QUESTION_SUBCATEGORIES.TKP,
] as const;

export type QuestionCategory = typeof QUESTION_CATEGORIES[number];
export type QuestionSubcategory = typeof QUESTION_SUBCATEGORY_VALUES[number];

const CATEGORY_SORT_ORDER: Record<QuestionCategory, number> = {
  TWK: 0,
  TIU: 1,
  TKP: 2,
};

export function isQuestionSubcategoryForCategory(
  category: QuestionCategory,
  subcategory: string,
): subcategory is QuestionSubcategory {
  return (QUESTION_SUBCATEGORIES[category] as readonly string[]).includes(subcategory);
}

/** Sorts questions into official SKD order (TWK -> TIU -> TKP), preserving id order within each category. */
export function sortQuestionsByCategoryOrder<T extends { id: number; kategori: QuestionCategory }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => {
    const categoryDiff = CATEGORY_SORT_ORDER[a.kategori] - CATEGORY_SORT_ORDER[b.kategori];
    return categoryDiff !== 0 ? categoryDiff : a.id - b.id;
  });
}
