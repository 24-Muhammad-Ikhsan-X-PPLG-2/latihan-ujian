export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function textField(
  formData: FormData,
  key: string,
  options: { required?: boolean; max?: number } = {},
): string {
  const raw = formData.get(key);
  const value = typeof raw === "string" ? raw.trim() : "";
  if (options.required && value.length === 0) {
    throw new Error(`Kolom ${key} wajib diisi.`);
  }
  if (options.max && value.length > options.max) {
    throw new Error(`Kolom ${key} terlalu panjang (maksimal ${options.max} karakter).`);
  }
  return value;
}

export function slugField(formData: FormData, key: string, fallback?: string): string {
  const raw = textField(formData, key) || fallback || "";
  const slug = slugify(raw);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
  }
  return slug;
}

export function checkboxField(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba lagi.";
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
