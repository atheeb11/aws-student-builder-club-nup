"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CircleAlert, CircleHelp, Globe2,
  LoaderCircle, LogOut, Mail, MailOpen, MapPin, UserRound, UsersRound,
} from "lucide-react";
import { ClubWordmark } from "@/components/ClubWordmark";
import { useEnterprise } from "@/context/EnterpriseContext";
import { useLanguage } from "@/context/LanguageContext";
import { clubNumber, codeDigits, localizedError, universityEmail } from "@/lib/signIn";
import { committeeSignIn, dashboardURL } from "@/lib/portalRoutes";
import { CLUB_EMAIL, REGISTRATION_URL } from "@/lib/constants";
import styles from "./login.module.css";

type Design = "dusk" | "badge" | undefined;
type Translate = (en: string, id: string) => string;

export default function Login() {
  return (
    <Suspense fallback={<div className={styles.splash}><ClubWordmark /></div>}>
      <LoginView />
    </Suspense>
  );
}

function LoginView() {
  const params = useSearchParams();
  const requested = params.get("design");
  const design: Design = requested === "dusk" || requested === "badge" ? requested : undefined;
  const committee = params.get("portal") === "committee";
  const { language, setLanguage, t } = useLanguage();
  const en = language === "en";
  const tr: Translate = (english, indonesian) => en ? english : indonesian;
  const home = tr("Club home", "Beranda klub");

  const logo = (
    <Link prefetch={false} href="/" aria-label={"AWS Student Builder Club — " + home} className={styles.logo}>
      <ClubWordmark university={t.nav.university} />
    </Link>
  );
  // Never carry a code from the previous portal across browser history changes.
  const signIn = <SignIn key={committee ? "committee" : "member"} tr={tr} committee={committee} design={design} />;

  return (
    <main lang={language} className={styles.page} data-design={design}>
      {!design && <div className={styles.brand}>
        {logo}
        <div aria-hidden="true" className={styles.art} />
        <div className={styles.location}>
          <MapPin size={16} aria-hidden="true" />Sukabumi, Indonesia
        </div>
      </div>}
      <div className={styles.panel}>
        <header className={styles.toolbar}>
          {design === "dusk" && logo}
          <Link prefetch={false} className={styles.home} href="/"><ArrowLeft size={17} aria-hidden="true" />{home}</Link>
          <button type="button" lang={en ? "id" : "en"} aria-label={en ? "Bahasa Indonesia" : "English"} onClick={() => setLanguage(en ? "id" : "en")}>
            <Globe2 size={16} aria-hidden="true" />
            <span>{en ? "Bahasa Indonesia" : "English"}</span>
            {design && <span className={styles.shortLang}>{en ? "ID" : "EN"}</span>}
          </button>
        </header>
        <div className={styles.center}>
          {design === "badge" ? (
            <div className={styles.pass}>
              <div className={styles.passTop}>
                <svg aria-hidden="true" className={styles.engraving} viewBox="0 0 450 145" preserveAspectRatio="none">
                  {Array.from({ length: 17 }, (_, i) => (
                    <path key={i} d={"M130 158 C330 " + (124 + i * 7) + " 352 " + (15 + i * 2) + " 460 " + (5 + i * 4)} fill="none" stroke="#72b1ec" strokeWidth=".65" opacity=".42" />
                  ))}
                  <path d="M243 148 Q351 88 454 88 L454 97 Q355 95 243 148" fill="#ffa10d" />
                </svg>
                {logo}
              </div>
              <span aria-hidden="true" className={styles.strap}><i /></span>
              {signIn}
            </div>
          ) : signIn}
        </div>
        <footer className={styles.footer}>
          {design === "dusk" && <span className={styles.place}><MapPin size={15} aria-hidden="true" />{tr("Sukabumi, West Java", "Sukabumi, Jawa Barat")}</span>}
          <a href={"mailto:" + CLUB_EMAIL}><CircleHelp size={16} aria-hidden="true" />{tr("Sign-in help", "Bantuan masuk")}</a>
          <Link prefetch={false} href="/privacy">{tr("Privacy", "Privasi")}</Link>
          <Link prefetch={false} href="/terms">{tr("Terms", "Ketentuan")}</Link>
        </footer>
      </div>
    </main>
  );
}

function Loading({ tr }: { tr: Translate }) {
  return <p className={styles.loading} role="status">
    <LoaderCircle className={styles.spin} size={19} aria-hidden="true" />
    {tr("Checking your session…", "Memeriksa sesi…")}
  </p>;
}

function SignIn({ tr, committee, design }: { tr: Translate; committee: boolean; design: Design }) {
  const memberPath = design ? "/login?design=" + design : "/login";
  const staffPath = design ? committeeSignIn + "&design=" + design : committeeSignIn;
  const { session, loading, logout, problem } = useEnterprise();
  const { language } = useLanguage();
  const [identifier, setIdentifier] = useState("");
  const email = identifier.trim();
  const registrationNumber = committee || email.includes("@") ? "" : clubNumber(email);
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const officer = session?.role === "committee" || session?.role === "admin";
  const portal = committee ? tr("Committee sign-in", "Masuk sebagai pengurus") : tr("Member sign-in", "Masuk sebagai anggota");
  const dashboard = session?.role === "admin" ? tr("Admin dashboard", "Dasbor admin") : tr("Committee dashboard", "Dasbor pengurus");
  const welcome = tr("Welcome back", "Selamat datang");
  const title = session?.role ? welcome : sent ? tr("Check your inbox", "Periksa email Anda") : portal;

  useEffect(() => { document.title = title + " | AWS Student Builder Club"; }, [title]);
  useEffect(() => {
    if (!resendAt) return;
    // A mobile browser may pause timers while the student checks their inbox.
    function update() {
      const seconds = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setCooldown(seconds);
      if (!seconds) setResendAt(0);
    }
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [resendAt]);

  function changeAccount() {
    setSent(false);
    setCode("");
    setError("");
    setResendAt(0);
    setCooldown(0);
    requestAnimationFrame(() => field.current?.focus());
  }

  async function authenticate(verify: boolean) {
    if (busy) return;
    if (!registrationNumber && !universityEmail(email)) {
      setError(committee || email.includes("@")
        ? tr("Please use your @nusaputra.ac.id university email.", "Gunakan email universitas @nusaputra.ac.id.")
        : tr("Enter your full club registration number or university email.", "Masukkan nomor pendaftaran klub lengkap atau email universitas Anda."));
      field.current?.focus();
      return;
    }
    if (verify && code.length !== 8) {
      setError(tr("Enter all eight digits.", "Masukkan delapan digit kode."));
      field.current?.focus();
      return;
    }
    setError("");
    setBusy(true);
    try {
      const account = registrationNumber ? { registrationNumber } : { email };
      const payload = verify ? { code, intent: committee ? "committee" : "member", registrationNumber: registrationNumber || undefined } : account;
      const res = await fetch(verify ? "/api/auth/verify" : "/api/auth/send", {
        method: "POST", signal: AbortSignal.timeout(28000), headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok && typeof data.error === "string") {
        setError(data.error);
        if (verify) field.current?.select();
        return;
      }
      if (!res.ok || (verify ? typeof data.destination !== "string" : data.sent !== true)) throw Error();
      if (verify) {
        window.location.replace(data.destination);
        return;
      }
      setCode("");
      setSent(true);
      setResendAt(Date.now() + 60000);
      setCooldown(60);
      requestAnimationFrame(() => field.current?.focus());
    } catch {
      setError(tr("Couldn’t confirm sign-in. Check your connection and try again.", "Gagal mengonfirmasi proses masuk. Periksa koneksi dan coba lagi."));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void authenticate(sent);
  }

  if (loading) return <Loading tr={tr} />;

  return (
    <section className={styles.content} aria-labelledby="login-heading">
      {sent && !session?.role && <p className={styles.context}><MailOpen size={17} aria-hidden="true" />{portal}</p>}
      <h1 id="login-heading">{!sent && !session?.role && design === "dusk" ? welcome : title}</h1>
      {session?.role ? (
        <>
          <p className={styles.description}>{session.email}</p>
          {committee && !officer && <p role="status" className={styles.notice}>
            {session.officer?.status === "pending_activation"
              ? tr("Your committee account is awaiting activation. You can still view your membership.", "Akun pengurus Anda menunggu aktivasi. Anda tetap dapat melihat keanggotaan Anda.")
              : tr("This email has no active committee access. Open your membership or sign out to use the email assigned by the president.", "Email ini tidak memiliki akses pengurus aktif. Buka keanggotaan Anda atau keluar untuk menggunakan email yang ditetapkan oleh ketua.")}
          </p>}
          <div className={styles.actions}>
            {committee && officer && <a href={dashboardURL(session.role)} className={styles.primary}>{dashboard}<ArrowRight size={18} aria-hidden="true" /></a>}
            <a href={dashboardURL("member")} className={committee && officer ? styles.secondary : styles.primary}>
              {tr("Member portal", "Portal anggota")}<ArrowRight size={18} aria-hidden="true" />
            </a>
            {officer && !committee && <a href={dashboardURL(session.role)} className={styles.secondary}>{dashboard}<ArrowRight size={18} aria-hidden="true" /></a>}
            <button type="button" onClick={logout} className={styles.textButton}><LogOut size={16} aria-hidden="true" />{tr("Sign out", "Keluar")}</button>
          </div>
        </>
      ) : (
        <>
          {!sent && <>
            <p className={styles.description}>{design
              ? committee ? tr("Sign in with your activated university email.", "Masuk dengan email kampus yang telah diaktifkan.")
                : design === "badge" ? tr("Open your digital ID and check your kit status.", "Lihat kartu anggota digital dan status kit Anda.")
                : tr("Sign in to your club account.", "Masuk ke akun klub Anda.")
              : committee
              ? tr("Open the committee dashboard with your activated university email.", "Buka dasbor pengurus dengan email kampus yang sudah diaktifkan.")
              : tr("Access your digital ID, membership details and Builder Kit status.", "Lihat kartu anggota digital, detail keanggotaan, dan status Builder Kit.")}</p>
            <nav aria-label={tr("Sign-in portal", "Portal masuk")} className={styles.tabs}>
              <Link prefetch={false} href={memberPath} onClick={event => { if (busy) event.preventDefault(); }} aria-current={!committee ? "page" : undefined}>
                <UserRound size={17} aria-hidden="true" />{tr("Member", "Anggota")}
              </Link>
              <Link prefetch={false} href={staffPath} aria-current={committee ? "page" : undefined}
                onClick={event => { if (busy) event.preventDefault(); }}>
                <UsersRound size={18} aria-hidden="true" />{tr("Committee", "Pengurus")}
              </Link>
            </nav>
          </>}
          {session?.blocked && <p role="alert" className={styles.notice}>
            {tr("This account is suspended. Please contact the club president.", "Akun ini ditangguhkan. Hubungi ketua klub.")}
          </p>}
          {session?.direct && <form className={styles.form} noValidate onSubmit={submit}>
            {sent ? <>
              <p className={styles.description} id="sign-in-help">
                {registrationNumber
                  ? tr("If the number matches your registration, you’ll receive an eight-digit code in your university inbox.", "Jika nomor sesuai dengan pendaftaran Anda, kode delapan digit akan dikirim ke email universitas Anda.")
                  : <>{tr("Enter the eight-digit code sent to", "Masukkan delapan digit kode yang dikirim ke")} <strong>{email}</strong>.</>}
                {" "}{tr("It expires in 10 minutes.", "Kode berlaku selama 10 menit.")}
              </p>
              <label htmlFor="code">{tr("Sign-in code", "Kode masuk")}</label>
              <input className={styles.code} key="code" ref={field} id="code" name="code" value={code}
                type="text" inputMode="numeric" autoComplete="one-time-code" required readOnly={busy}
                aria-describedby="sign-in-help" aria-invalid={!!error} aria-errormessage={error ? "sign-in-error" : undefined}
                placeholder="––––––––" onChange={e => { setCode(codeDigits(e.target.value)); setError(""); }} />
            </> : <>
              <label htmlFor="email">{committee ? tr("University email", "Email universitas")
                : tr("University email or registration number", "Email universitas atau nomor pendaftaran")}</label>
              <div className={styles.inputWrap}>
                <Mail size={19} aria-hidden="true" />
                <input key="email" ref={field} value={identifier} onChange={e => { setIdentifier(e.target.value); setError(""); }}
                  type={committee ? "email" : "text"} name={committee ? "email" : "identifier"} id="email"
                  placeholder={committee ? "name@nusaputra.ac.id" : design
                    ? tr("Email or AWS-UNP ID", "Email atau ID AWS-UNP")
                    : tr("Email or AWS-UNP number", "Email atau nomor AWS-UNP")}
                  autoComplete={committee ? "email" : "username"} autoCapitalize="none" spellCheck={false} required maxLength={104}
                  readOnly={busy} aria-describedby="sign-in-help" aria-invalid={!!error} aria-errormessage={error ? "sign-in-error" : undefined} />
              </div>
              <p className={styles.hint} id="sign-in-help">{tr("We’ll send a code to your university inbox.", "Kode akan dikirim ke email universitas Anda.")}</p>
            </>}
            {error && <p className={styles.error} id="sign-in-error" role="alert">
              <CircleAlert size={17} aria-hidden="true" />{localizedError(error, language === "id")}
            </p>}
            <button type="submit" className={styles.primary} disabled={busy}>
              {busy ? tr("Please wait…", "Mohon tunggu…") : sent ? tr("Verify and sign in", "Verifikasi dan masuk") : tr("Send sign-in code", "Kirim kode masuk")}
              {busy ? <LoaderCircle className={styles.spin} size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
            </button>
            {sent && <div className={styles.recovery}>
              <button type="button" disabled={busy} className={styles.textButton} onClick={changeAccount}>
                <ArrowLeft size={15} aria-hidden="true" />{registrationNumber ? tr("Change number or use email", "Ubah nomor atau gunakan email") : tr("Change email", "Ubah email")}
              </button>
              <button type="button" disabled={busy || cooldown > 0} className={styles.textButton} onClick={() => void authenticate(false)}>
                {tr("Resend code", "Kirim ulang")}{cooldown > 0 && " (" + cooldown + "s)"}
              </button>
            </div>}
          </form>}
          {problem ? <p className={styles.notice} role="alert">
            {tr("We couldn’t open your session.", "Sesi Anda tidak dapat dibuka.")}{" "}
            <button type="button" onClick={() => location.reload()}>{tr("Retry", "Coba lagi")}</button>
          </p> : !session?.direct && <p role="status" className={styles.notice}>
            {tr("University sign-in is temporarily unavailable. Please try again shortly.", "Layanan masuk sedang tidak tersedia. Silakan coba lagi nanti.")}
          </p>}
          {!sent && <p className={styles.register}>
            {committee ? tr("Waiting for access?", "Menunggu akses?") : tr("New to the club?", "Belum bergabung?")}{" "}
            <a href={committee ? "mailto:" + CLUB_EMAIL : REGISTRATION_URL} target={committee ? undefined : "_blank"} rel="noreferrer">
              {committee ? tr("Contact the club", "Hubungi klub") : tr("Register here", "Daftar di sini")} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </p>}
        </>
      )}
    </section>
  );
}
