"use client";
import {useSearchParams} from "next/navigation";
import {Suspense, useEffect, useState, FormEvent} from "react";
import {ClubWordmark} from "@/components/ClubWordmark";
import Link from "next/link";
import {ArrowLeft,ArrowRight,ShieldCheck,LogOut} from "lucide-react";
import {useEnterprise} from "@/context/EnterpriseContext";
import {useLanguage} from "@/context/LanguageContext";
import {clubNumber,codeDigits,localizedError,universityEmail} from "@/lib/signIn";
import {committeeSignIn,dashboardURL} from "@/lib/portalRoutes";
import {CLUB_EMAIL,REGISTRATION_URL} from "@/lib/constants";

const primary="flex w-full justify-center items-center gap-2 rounded-xl bg-[#ff9900] px-4 py-3 font-bold text-[#071426] transition hover:bg-[#ffb446] cursor-pointer disabled:opacity-60";
const secondary="flex w-full justify-center items-center gap-2 rounded-xl border border-white/25 px-4 py-3 font-semibold text-white hover:bg-white/10";
const field="w-full rounded-xl border border-white/25 bg-[#031020] px-4 py-3 text-base text-white outline-none focus:border-[#00cfff]";
export default function Login() {
 return <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#030b17] text-white"><ClubWordmark/></main>}><SignIn/></Suspense>;
}

function SignIn(){
 const committee=useSearchParams().get("portal")==="committee";
 const {session,loading,logout,problem}=useEnterprise();
 const {language,setLanguage}=useLanguage();
 const en=language==="en";
 const t=(a:string,b:string)=>en?a:b;
 const [identifier,setIdentifier]=useState("");
 const email=identifier.trim();
 const registrationNumber=committee||email.includes("@")?"":clubNumber(email);
 const [code,setCode]=useState("");
 const [sent,setSent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const direct=session?.direct;
 const officer=session?.role==="committee"||session?.role==="admin";
 const portal=committee?t("Committee sign-in","Masuk sebagai pengurus"):t("Member sign-in","Masuk sebagai anggota");
 useEffect(()=>{document.title=portal+" | AWS Student Builder Club"},[portal]);
 const dashboard=session?.role==="admin"?t("Admin dashboard","Dasbor admin"):t("Committee dashboard","Dasbor pengurus");
 const tab="flex min-h-11 items-center justify-center rounded-lg px-2 text-sm font-semibold text-slate-300 hover:text-white aria-[current=page]:bg-[#203854] aria-[current=page]:text-white";
 async function submit(event:FormEvent){
   event.preventDefault();
   if(busy)return;
   if(!sent&&!registrationNumber&&!universityEmail(email)){
     setError(committee||email.includes("@")
       ?t("Please use your @nusaputra.ac.id university email.","Gunakan email universitas @nusaputra.ac.id.")
       :t("Enter your full club registration number or university email.","Masukkan nomor pendaftaran klub lengkap atau email universitas Anda."));return;
   }
   setError("");setBusy(true);
   try {
     const account=registrationNumber?{registrationNumber}:{email};
     const payload=sent?{code,intent:committee?"committee":"member",registrationNumber:registrationNumber||undefined}:account;
     const res=await fetch(sent?"/api/auth/verify":"/api/auth/send",{method:"POST",signal:AbortSignal.timeout(28000),headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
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
     <ClubWordmark university={t("Nusa Putra University","Universitas Nusa Putra")}/>
    </div>
    {!session?.role&&!sent&&<nav aria-label={t("Sign-in portal","Portal masuk")} className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#031020] p-1">
     <Link prefetch={false} href="/login" onClick={()=>setError("")} aria-current={!committee?"page":undefined} className={tab}>{t("Member","Anggota")}</Link>
     <Link prefetch={false} href={committeeSignIn} onClick={()=>{setError("");if(registrationNumber)setIdentifier("")}} aria-current={committee?"page":undefined} className={tab}>{t("Committee","Pengurus")}</Link>
    </nav>}
    {sent&&!session?.role&&<p className="mt-6 text-sm font-semibold text-sky-300">{portal}</p>}
    <h1 className="mt-5 text-[27px] font-extrabold leading-tight tracking-tight">{session?.role?t("Welcome back","Selamat datang"):sent?t("Check your inbox","Periksa email Anda"):portal}</h1>
    <div className="mt-3 space-y-5">
    {loading?<p className="text-sm text-slate-300">{t("Checking your session…","Memeriksa sesi…")}</p>:session?.role?
    <><p className="break-words text-slate-300">{session.email}</p>
     {committee&&!officer&&<p role="status" className="text-sm leading-6 text-orange-200">{session.officer?.status==="pending_activation"
      ?t("Your committee account is awaiting activation. You can still view your membership.","Akun pengurus Anda menunggu aktivasi. Anda tetap dapat melihat keanggotaan Anda.")
      :t("This email has no active committee access. Open your membership or sign out to use the address assigned by the president.","Email ini tidak memiliki akses pengurus aktif. Buka keanggotaan Anda atau keluar untuk menggunakan email yang ditetapkan oleh ketua.")}</p>}
     <div className="flex flex-col gap-3">
      <a href={dashboardURL("member")} className={committee&&officer?secondary:primary}>{t("Member portal","Portal anggota")}<ArrowRight size={17}/></a>
      {officer&&<a href={dashboardURL(session.role)} className={committee?primary+" order-first":secondary}>{dashboard}<ArrowRight size={17}/></a>}
     </div>
     <button onClick={logout} className="flex cursor-pointer items-center gap-2 text-sm"><LogOut size={15}/>{t("Sign out","Keluar")}</button></>:
    <>
    {session?.blocked?<p role="alert" className="text-orange-300">{t("This account is suspended. Please contact the club president.","Akun ini ditangguhkan. Hubungi ketua klub.")}</p>:null}
    {direct && <form onSubmit={submit} className="space-y-4">
      {sent?<><p className="text-sm leading-6 text-slate-300">
       {registrationNumber?t("If this number matches your registration, an eight-digit code will arrive in your university inbox.","Jika nomor ini sesuai dengan pendaftaran Anda, kode delapan digit akan dikirim ke email universitas Anda.")
        :<>{t("Enter the eight-digit code sent to","Masukkan delapan digit kode yang dikirim ke")} <strong className="break-all text-white">{email}</strong>.</>} {t("It expires in 10 minutes.","Kode berlaku selama 10 menit.")}
      </p>
      {registrationNumber&&<p className="text-sm text-slate-300">{t("No code? Check the full number or try your university email after a minute.","Belum menerima kode? Periksa nomor lengkap atau coba email universitas Anda setelah satu menit.")}</p>}
      <label className="block text-sm font-semibold">{t("Sign-in code","Kode masuk")}<input autoFocus value={code} readOnly={busy} onChange={e=>setCode(codeDigits(e.target.value))} className={field+" mt-2 tracking-[.32em]"} type="text" name="code" id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" required/></label></>:<>
      <label className="block text-sm font-semibold">
        {committee?t("University email","Email universitas"):t("University email or registration number","Email universitas atau nomor pendaftaran")}
        <input className={field+" mt-2"} value={identifier} readOnly={busy} onChange={e=>setIdentifier(e.target.value)}
          type={committee?"email":"text"} name={committee?"email":"identifier"} id="email" placeholder={committee?"name@nusaputra.ac.id":t("Email or AWS-UNP number","Email atau nomor AWS-UNP")}
          autoComplete={committee?"email":"username"} autoCapitalize="none" spellCheck={false} aria-describedby="sign-in-help" required maxLength={104}/>
      </label>
      <p id="sign-in-help" className="text-sm leading-5 text-slate-300">{committee
        ?t("We’ll email you a one-time sign-in code.","Kami akan mengirimkan kode masuk sekali pakai.")
        :t("We’ll send a one-time code to your university email. If you use a number, enter the full code from your registration confirmation.","Kode sekali pakai akan dikirim ke email universitas Anda. Jika memakai nomor, masukkan nomor lengkap dari email konfirmasi pendaftaran.")}</p></>}
      <button type="submit" className={primary} disabled={busy}>{busy?t("Please wait…","Mohon tunggu…"):sent?t("Verify and sign in","Verifikasi dan masuk"):t("Send sign-in code","Kirim kode masuk")}<ArrowRight size={17}/></button>
      {sent&&<button type="button" disabled={busy} className="text-sm text-sky-300 cursor-pointer" onClick={()=>{setSent(false);setCode("");setError("")}}>{registrationNumber?t("Change number or use email","Ubah nomor atau gunakan email"):t("Change email or request another code","Ubah email atau minta kode baru")}</button>}
     </form>}
    {(error||problem)&&<p className="text-sm text-orange-200" role="alert">{localizedError(error||problem,!en)}{problem&&<button type="button" onClick={()=>location.reload()} className="ml-2 underline">{t("Retry","Coba lagi")}</button>}</p>}
    {!direct && !problem && <p role="status" className="text-orange-200 text-sm">{t("University sign-in is temporarily unavailable. Please try again shortly.","Layanan masuk sedang tidak tersedia. Silakan coba lagi nanti.")}</p>}
    {!sent&&<p className="flex items-start gap-2 text-xs leading-5 text-slate-300"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#00cfff]"/>{committee
      ?t("Use the university email activated by the club president for committee access.","Gunakan email universitas yang diaktifkan oleh ketua klub untuk akses pengurus.")
      :t("View your membership, ID card and kit status here. Committee members can also use this portal.","Lihat keanggotaan, kartu anggota, dan status kit di sini. Pengurus juga dapat menggunakan portal ini.")}</p>}
    </>}
    </div>
    {!committee&&!session?.role&&!sent&&<p className="mt-6 border-t border-white/10 pt-5 text-sm text-slate-300">{t("New to the club?","Belum bergabung?")} <a className="font-semibold text-[#ffad32]" href={REGISTRATION_URL} target="_blank" rel="noreferrer">{t("Register here","Daftar di sini")}</a></p>}
    <p className="mt-3 text-xs leading-5 text-slate-300">{t("Sign-in help","Bantuan masuk")} · <a className="text-sky-300 hover:underline [overflow-wrap:anywhere]" href={`mailto:${CLUB_EMAIL}`}>{CLUB_EMAIL}</a></p>
   </div>
  </div>
 </main>
}
