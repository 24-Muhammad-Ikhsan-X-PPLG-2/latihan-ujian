// Token sesi dipakai sebagai identitas anonim siswa. Tidak ada login,
// sehingga riwayat latihan bisa dilihat kembali di browser yang sama.
const STORAGE_KEY = "pplg2-session-token";

export function getSessionToken(): string {
  if (typeof window === "undefined") return "";

  let token = window.localStorage.getItem(STORAGE_KEY);
  if (!token || !/^[0-9a-f-]{32,36}$/i.test(token)) {
    token = crypto.randomUUID();
    window.localStorage.setItem(STORAGE_KEY, token);
  }
  return token;
}
