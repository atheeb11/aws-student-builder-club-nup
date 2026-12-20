"use client";
import {useState, FormEvent} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowLeft,ArrowRight,ShieldCheck,LogOut} from "lucide-react";
import {useEnterprise} from "@/context/EnterpriseContext";
import {useLanguage} from "@/context/LanguageContext";
import {codeDigits,localizedError,universityEmail} from "@/lib/signIn";
import {dashboardURL} from "@/lib/portalRoutes";
import {CLUB_EMAIL,REGISTRATION_URL} from "@/lib/constants";

const primary="flex w-full justify-center items-center gap-2 rounded-xl bg-[#ff9900] px-4 py-3 font-bold text-[#071426] transition hover:bg-[#ffb446] cursor-pointer disabled:opacity-60";
const field="w-full rounded-xl border border-white/25 bg-[#031020] px-4 py-3 text-base text-white outline-none focus:border-[#00cfff]";
export default function Login() {
 const {session,loading,logout,problem}=useEnterprise();
 const {language,setLanguage}=useLanguage();
 const en=language==="en";
 const t=(a:string,b:string)=>en?a:b;
 const [email,setEmail]=useState("");
 const [code,setCode]=useState("");
 const [sent,setSent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const direct=session?.direct;
 async function submit(event:FormEvent){
   event.preventDefault();
   if(busy)return;
   if(!sent&&!universityEmail(email.trim())){
     setError(t("Please use your @nusaputra.ac.id university email.","Gunakan email universitas @nusaputra.ac.id."));return;
   }
   setError("");setBusy(true);
   try {
     const res=await fetch(sent?"/api/auth/verify":"/api/auth/send",{method:"POST",signal:AbortSignal.timeout(28000),headers:{"Content-Type":"application/json"},body:JSON.stringify(sent?{code}:{email:email.trim()})});
     const data=await res.json();
     if(!res.ok&&typeof data.error==="string"){setError(data.error);return}
     if(!res.ok || (sent ? typeof data.destination!=="string" : data.sent!==true))throw Error();
     if(sent){window.location.replace(data.destination);return}
     setSent(true);
   }catch{setError(t("Couldn’t confirm sign-in. Check your connection and try again.","Gagal mengonfirmasi proses masuk. Periksa koneksi dan coba lagi."))}
   finally{setBusy(false)}
 }
 return <main lang={language} className="relative isolate flex min-h-screen flex-col bg-[#030b17] text-white">
  <div className="absolute inset-0 -z-10 bg-aws-grid opacity-70" />
  <div className="absolute inset-0 -z-10" style={{background:"radial-gradient(ellipse at 50% 30%, #064a804d, transparent 68%)"}}/>
  <header className="mx-auto flex w-full max-w-6xl justify-between px-6 py-7 text-sm text-slate-300">
   <Link prefetch={false} href="/" className="flex gap-2 items-center hover:text-white"><ArrowLeft size={16}/>{t("Club home","Beranda klub")}</Link>
   <button className="cursor-pointer font-semibold" onClick={()=>setLanguage(en?"id":"en")}>{en?"Bahasa Indonesia":"English"}</button>
  </header>
  <div className="flex flex-1 items-center justify-center px-4 pb-16">
   <div className="w-full max-w-[465px] rounded-3xl border border-white/15 bg-[#08182d] p-6 shadow-2xl sm:p-9">
    <div className="flex items-center gap-3 border-b border-white/10 pb-6">
     <Image src="/images/aws-sbc-logo.png" width={54} height={54} alt="" className="h-14 w-14 rounded-xl bg-white object-contain"/>
     <div><div className="font-bold">AWS Student Builder Club</div><div className="text-sm text-slate-300">Nusa Putra University</div></div>
    </div>
    <h1 className="mt-7 text-[30px] font-extrabold tracking-tight">{session?.role?t("Welcome back","Selamat datang"):sent?t("Check your inbox","Periksa email Anda"):t("Member sign-in","Masuk sebagai anggota")}</h1>
    <div className="mt-3 space-y-5">
    {loading?<p className="text-sm text-slate-300">{t("Checking your session…","Memeriksa sesi…")}</p>:session?.role?
    <><p className="break-words text-slate-300">{session.email}</p>
     <a href={dashboardURL(session.role)} className={primary}>{t("Open my dashboard","Buka dasbor saya")}<ArrowRight size={17}/></a>
     <button onClick={logout} className="flex cursor-pointer items-center gap-2 text-sm"><LogOut size={15}/>{t("Sign out","Keluar")}</button></>:
    <>
    {session?.blocked?<p role="alert" className="text-orange-300">{t("This account is suspended. Please contact the club president.","Akun ini ditangguhkan. Hubungi ketua klub.")}</p>:null}
    {direct && <form onSubmit={submit} className="space-y-4">
      {sent?<><p className="text-sm leading-6 text-slate-300">{t("Enter the eight-digit code sent to","Masukkan delapan digit kode yang dikirim ke")} <strong className="break-all text-white">{email}</strong>. {t("It expires in 10 minutes.","Kode berlaku selama 10 menit.")}</p>
      <label className="block text-sm font-semibold">{t("Sign-in code","Kode masuk")}<input autoFocus value={code} readOnly={busy} onChange={e=>setCode(codeDigits(e.target.value))} className={field+" mt-2 tracking-[.32em]"} type="text" name="code" id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" required/></label></>:<>
      <label className="block text-sm font-semibold">{t("University email","Email universitas")}<input className={field+" mt-2"} value={email} readOnly={busy} onChange={e=>setEmail(e.target.value)} type="email" name="email" id="email" placeholder="name@nusaputra.ac.id" autoComplete="email" required maxLength={104}/></label>
      <p className="text-sm leading-5 text-slate-300">{t("We’ll email you a one-time sign-in code.","Kami akan mengirimkan kode masuk sekali pakai.")}</p></>}
      <button type="submit" className={primary} disabled={busy}>{busy?t("Please wait…","Mohon tunggu…"):sent?t("Verify and sign in","Verifikasi dan masuk"):t("Send sign-in code","Kirim kode masuk")}<ArrowRight size={17}/></button>
      {sent&&<button type="button" disabled={busy} className="text-sm text-sky-300 cursor-pointer" onClick={()=>{setSent(false);setCode("");setError("")}}>{t("Change email or request another code","Ubah email atau minta kode baru")}</button>}
     </form>}
    {(error||problem)&&<p className="text-sm text-orange-200" role="alert">{localizedError(error||problem,!en)}{problem&&<button type="button" onClick={()=>location.reload()} className="ml-2 underline">{t("Retry","Coba lagi")}</button>}</p>}
    {!direct && !problem && <p role="status" className="text-orange-200 text-sm">{t("University sign-in is temporarily unavailable. Please try again shortly.","Layanan masuk sedang tidak tersedia. Silakan coba lagi nanti.")}</p>}
    <p className="flex items-start gap-2 text-xs leading-5 text-slate-400"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#00cfff]"/>{t("Members and officers sign in here. Your verified email determines which dashboard opens.","Anggota dan pengurus masuk di sini. Dasbor ditentukan oleh email terverifikasi Anda.")}</p>
    </>}
    </div>
    <p className="mt-6 border-t border-white/10 pt-5 text-sm text-slate-300">{t("New to the club?","Belum bergabung?")} <a className="font-semibold text-[#ffad32]" href={REGISTRATION_URL} target="_blank" rel="noreferrer">{t("Register here","Daftar di sini")}</a></p>
    <p className="mt-3 text-xs leading-5 text-slate-300">{t("Sign-in help","Bantuan masuk")} · <a className="text-sky-300 hover:underline [overflow-wrap:anywhere]" href={`mailto:${CLUB_EMAIL}`}>{CLUB_EMAIL}</a></p>
   </div>
  </div>
 </main>
}
