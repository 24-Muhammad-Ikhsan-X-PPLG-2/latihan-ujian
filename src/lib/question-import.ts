export const OPTION_LABELS = ["A", "B", "C", "D", "E"] as const;
export type OptionLabel = (typeof OPTION_LABELS)[number];

export type ParsedQuestionOption = {
  label: OptionLabel;
  content: string;
  is_correct: boolean;
  sort_order: number;
};

export type ParsedQuestion = {
  nomor: number;
  prompt: string;
  explanation: string;
  options: ParsedQuestionOption[];
};

export type InvalidQuestionItem = {
  index: number;
  nomor: number | string;
  reason: string;
};

export type ParsedUploadResult = {
  judul: string;
  validQuestions: ParsedQuestion[];
  invalidItems: InvalidQuestionItem[];
  essayCount: number;
  fatalError: string | null;
};

const MAX_QUESTIONS_PER_IMPORT = 200;
const MAX_PROMPT_LENGTH = 2000;
const MAX_EXPLANATION_LENGTH = 2000;
const MAX_OPTION_LENGTH = 1000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validasi dan normalisasi JSON upload soal pilihan ganda.
 * Dipakai bersama oleh preview client dan Server Action.
 */
export function parseUploadSoalJson(raw: unknown): ParsedUploadResult {
  if (!isRecord(raw)) {
    return {
      judul: "",
      validQuestions: [],
      invalidItems: [],
      essayCount: 0,
      fatalError: "Format JSON harus berupa objek.",
    };
  }

  const judul = typeof raw.judul === "string" ? raw.judul.trim() : "";
  const essayCount = Array.isArray(raw.essay) ? raw.essay.length : 0;

  if (!Array.isArray(raw.pilihan_ganda)) {
    return {
      judul,
      validQuestions: [],
      invalidItems: [],
      essayCount,
      fatalError: "Properti 'pilihan_ganda' wajib berupa array.",
    };
  }

  if (raw.pilihan_ganda.length === 0) {
    return {
      judul,
      validQuestions: [],
      invalidItems: [],
      essayCount,
      fatalError: "Daftar 'pilihan_ganda' masih kosong.",
    };
  }

  if (raw.pilihan_ganda.length > MAX_QUESTIONS_PER_IMPORT) {
    return {
      judul,
      validQuestions: [],
      invalidItems: [],
      essayCount,
      fatalError: `Maksimal ${MAX_QUESTIONS_PER_IMPORT} soal per unggahan.`,
    };
  }

  const validQuestions: ParsedQuestion[] = [];
  const invalidItems: InvalidQuestionItem[] = [];

  raw.pilihan_ganda.forEach((item, index) => {
    const nomorDisplay = isRecord(item) && typeof item.nomor === "number" ? item.nomor : index + 1;

    if (!isRecord(item)) {
      invalidItems.push({ index, nomor: nomorDisplay, reason: "Item bukan objek soal." });
      return;
    }

    const prompt = typeof item.pertanyaan === "string" ? item.pertanyaan.trim() : "";
    if (!prompt) {
      invalidItems.push({ index, nomor: nomorDisplay, reason: "Pertanyaan kosong." });
      return;
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      invalidItems.push({
        index,
        nomor: nomorDisplay,
        reason: `Pertanyaan melebihi ${MAX_PROMPT_LENGTH} karakter.`,
      });
      return;
    }

    const explanation = typeof item.pembahasan === "string" ? item.pembahasan.trim() : "";
    if (explanation.length > MAX_EXPLANATION_LENGTH) {
      invalidItems.push({
        index,
        nomor: nomorDisplay,
        reason: `Pembahasan melebihi ${MAX_EXPLANATION_LENGTH} karakter.`,
      });
      return;
    }

    if (!isRecord(item.pilihan)) {
      invalidItems.push({ index, nomor: nomorDisplay, reason: "Objek 'pilihan' tidak ditemukan." });
      return;
    }

    const answerRaw = typeof item.jawaban === "string" ? item.jawaban.trim().toUpperCase() : "";
    if (!OPTION_LABELS.includes(answerRaw as OptionLabel)) {
      invalidItems.push({
        index,
        nomor: nomorDisplay,
        reason: `Jawaban '${answerRaw || "-"}' harus berupa A, B, C, D, atau E.`,
      });
      return;
    }
    const correctLabel = answerRaw as OptionLabel;

    const options: ParsedQuestionOption[] = [];
    let optionTooLong = false;

    OPTION_LABELS.forEach((label) => {
      const value = item.pilihan && isRecord(item.pilihan) ? item.pilihan[label] : undefined;
      if (typeof value !== "string") return;
      const content = value.trim();
      if (!content) return;
      if (content.length > MAX_OPTION_LENGTH) {
        optionTooLong = true;
        return;
      }
      options.push({
        label,
        content,
        is_correct: label === correctLabel,
        sort_order: options.length + 1,
      });
    });

    if (optionTooLong) {
      invalidItems.push({
        index,
        nomor: nomorDisplay,
        reason: `Salah satu opsi melebihi ${MAX_OPTION_LENGTH} karakter.`,
      });
      return;
    }

    if (options.length < 2) {
      invalidItems.push({
        index,
        nomor: nomorDisplay,
        reason: "Minimal harus ada 2 pilihan jawaban yang terisi.",
      });
      return;
    }

    if (!options.some((opt) => opt.is_correct)) {
      invalidItems.push({
        index,
        nomor: nomorDisplay,
        reason: `Opsi untuk kunci jawaban '${correctLabel}' kosong atau tidak tersedia.`,
      });
      return;
    }

    validQuestions.push({
      nomor: typeof item.nomor === "number" && Number.isInteger(item.nomor) ? item.nomor : index + 1,
      prompt,
      explanation,
      options,
    });
  });

  return {
    judul,
    validQuestions,
    invalidItems,
    essayCount,
    fatalError: null,
  };
}
