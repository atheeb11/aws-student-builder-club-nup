export function universityEmail(value: string) {
  return value.length <= 104 && /^[a-z0-9]+(?:[._+-][a-z0-9]+)*@nusaputra\.ac\.id$/i.test(value);
}

// Manual registrations may predate the current AWS-UNP numbering scheme.
export function clubNumber(value: unknown) {
  if (typeof value !== "string") return "";
  const number = value.trim();
  return /^[a-z0-9][a-z0-9._/-]{2,71}$/i.test(number) ? number.toUpperCase() : "";
}

export function codeDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 8);
}

const translations: Record<string,string> = {
  "Invalid or expired code. Please try again.": "Kode salah atau kedaluwarsa. Silakan coba lagi.",
  "Request a new code in this browser.": "Minta kode baru di peramban ini.",
  "Request a new code.": "Minta kode baru.",
  "Use your @nusaputra.ac.id university email.": "Gunakan email universitas @nusaputra.ac.id.",
  "Please wait before requesting another code.": "Tunggu sebentar sebelum meminta kode baru.",
  "The email service is busy. Please try again later.": "Layanan email sedang sibuk. Silakan coba lagi nanti.",
  "The email service is temporarily unavailable.": "Layanan email sementara tidak tersedia. Coba lagi nanti.",
  "The email could not be sent. Please try again.": "Email gagal dikirim. Silakan coba lagi.",
  "Account access is suspended. Please contact the president.": "Akses akun ditangguhkan. Hubungi ketua klub.",
  "University sign-in required.": "Silakan masuk lagi dengan email universitas.",
  "Service temporarily unavailable. Please try again.": "Layanan sementara tidak tersedia. Silakan coba lagi.",
  "This number does not match your signed-in account. Check your club registration email.": "Nomor ini tidak sesuai dengan akun Anda. Periksa email pendaftaran klub.",
  "Verify your member number again before continuing.": "Verifikasi kembali nomor anggota sebelum melanjutkan.",
  "You have already registered for this kit. Reload to see your confirmation.": "Anda sudah mendaftar untuk kit ini. Muat ulang untuk melihat konfirmasi.",
  "An approved membership and a kit invitation are required.": "Keanggotaan harus disetujui dan Anda harus memiliki undangan kit.",
};
export function localizedError(message: string, id: boolean) {
  return id ? translations[message] || message : message;
}
