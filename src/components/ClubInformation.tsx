"use client";

import { publicLink } from "@/lib/publicRoutes";

import { ArrowLeft, ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { CLUB_EMAIL, GOOGLE_REGISTRATION_URL } from "@/lib/constants";
import { ClubWordmark } from "./ClubWordmark";

export function ClubInformation({ info }: { info: "join" | "privacy" | "terms" }) {
  const { t, language, setLanguage } = useLanguage();
  const id = language === "id";
  const tr = (en: string, indonesian: string) => id ? indonesian : en;
  const title = info === "join" ? tr("Member registration", "Pendaftaran anggota") : t.footer[info];
  const section = "font-display text-lg font-bold text-[#071426]";
  return (
    <div className="min-h-screen bg-[#f3f6fa] text-[#071426]">
      <header className="bg-[#071426] text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-5 sm:px-8">
          <a href={publicLink("home", true)} aria-label={tr("Club homepage", "Beranda klub")}><ClubWordmark university={t.nav.university} /></a>
          <button type="button" lang={id ? "en" : "id"} className="min-h-11 rounded-md border border-white/35 px-3 text-sm font-semibold hover:bg-white/10"
            aria-label={id ? "English" : "Bahasa Indonesia"} onClick={() => setLanguage(id ? "en" : "id")}>{id ? "EN" : "ID"}</button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-12 pt-5 sm:px-8 sm:pt-9">
        <a href={publicLink("home", true)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#075da4] hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />{tr("Club homepage", "Beranda klub")}
        </a>
        <article className="mt-3 space-y-6 rounded-xl border border-t-4 border-slate-200 border-t-[#ff9900] bg-white p-5 leading-relaxed text-slate-700 shadow-sm sm:p-9">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#071426] sm:text-4xl">{title}</h1>
          {info === "join" ? <>
            <p>{tr("Students from every faculty at Nusa Putra University can join. Use your university email so we can send you a registration number.", "Mahasiswa dari semua fakultas Universitas Nusa Putra dapat bergabung. Gunakan email kampus untuk menerima nomor pendaftaran.")}</p>
            <div>
              <h2 className={section}>{t.registration.requirementsTitle}</h2>
              <ul className="mt-3 space-y-2 text-[.95rem]">
                {t.registration.requirements.map(item => <li key={item} className="flex items-start gap-3 wrap-anywhere">
                  <Check size={17} className="mt-1 shrink-0 text-[#08754b]" aria-hidden="true" />{item}
                </li>)}
              </ul>
            </div>
            <div className="rounded-lg bg-[#eef6ff] p-4 text-sm">
              <h2 className="flex items-center gap-2 font-bold text-[#09345f]"><ShieldCheck size={19} aria-hidden="true" />{tr("Before uploading your KTM", "Sebelum mengunggah KTM")}</h2>
              <p className="mt-2">{tr("The club’s form opens on script.google.com. Sign in with Google there. The committee checks your name, university and student number on your KTM to verify your eligibility.", "Formulir klub dibuka di script.google.com. Masuk dengan akun Google di sana. Pengurus memeriksa nama, universitas, dan NIM pada KTM untuk memverifikasi status mahasiswa.")} <a href={publicLink("privacy")} className="font-semibold text-[#075da4] underline">{t.footer.privacy}</a></p>
            </div>
            <a href={GOOGLE_REGISTRATION_URL} rel="noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#ff9900] px-4 py-3 text-center font-bold text-[#071426] hover:bg-[#ffb440]">
              {tr("Continue to the form on Google", "Lanjut ke formulir di Google")} <ArrowUpRight size={18} className="shrink-0" aria-hidden="true" />
            </a>
          </> : <>
            <p>{info === "privacy" ? t.footer.privacyText : t.footer.termsText}</p>
            {info === "privacy" && <section>
              <h2 className={section}>{tr("Registration records", "Data pendaftaran")}</h2>
              <p className="mt-2">{tr("Google hosts the membership form and receives your KTM upload. Registration details sync from Google Sheets to the club’s database on Cloudflare so the committee can review your application.", "Google mengelola formulir keanggotaan dan menerima unggahan KTM. Data pendaftaran disinkronkan dari Google Sheets ke basis data klub di Cloudflare agar pengurus dapat meninjau pendaftaran Anda.")}</p>
            </section>}
            <section>
              <h2 className={section}>{tr("Event notifications", "Pemberitahuan acara")}</h2>
              <p className="mt-2">{info === "privacy" ? tr("When you select “Notify me”, we store your email address, language and confirmation status in Cloudflare D1. Confirmation links expire after 24 hours. Use the unsubscribe link in an announcement to remove your subscription and stop pending event emails.", "Saat Anda memilih “Beri tahu saya”, kami menyimpan alamat email, bahasa, dan status konfirmasi di Cloudflare D1. Tautan konfirmasi berlaku selama 24 jam. Gunakan tautan berhenti berlangganan di email acara untuk menghapus langganan dan membatalkan email yang belum dikirim.") :
                tr("Subscribing to event emails does not reserve a place. Use the registration link for each event and check the fee, location and start time in WIB before you register.", "Langganan email acara tidak menjamin tempat. Gunakan tautan pendaftaran setiap acara dan periksa biaya, lokasi, serta waktu mulai dalam WIB sebelum mendaftar.")}</p>
            </section>
          </>}
          <p className="border-t border-slate-200 pt-5 text-sm">{tr("Questions? Contact the committee at", "Ada pertanyaan? Hubungi pengurus melalui")} <a className="font-semibold text-[#075da4] underline wrap-anywhere" href={`mailto:${CLUB_EMAIL}`}>{CLUB_EMAIL}</a></p>
        </article>
        <footer className="mt-6 flex flex-wrap justify-center gap-x-5 text-sm font-medium text-[#075da4] underline underline-offset-4">
          {info !== "join" && <a className="py-3" href={publicLink("join")}>{tr("Registration", "Pendaftaran")}</a>}
          {info !== "privacy" && <a className="py-3" href={publicLink("privacy")}>{t.footer.privacy}</a>}
          {info !== "terms" && <a className="py-3" href={publicLink("terms")}>{t.footer.terms}</a>}
        </footer>
      </main>
    </div>
  );
}
