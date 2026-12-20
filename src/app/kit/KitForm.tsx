"use client";

import {FormEvent,useLayoutEffect,useRef,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowLeft,ArrowRight,Check,CheckCircle2,Eye,EyeOff,LogOut,Maximize2,ShieldCheck,X} from "lucide-react";
import {useEnterprise,type PortalSession} from "@/context/EnterpriseContext";
import {useLanguage} from "@/context/LanguageContext";
import {codeDigits,universityEmail,localizedError} from "@/lib/signIn";
import {dashboardURL,hasKitAccess} from "@/lib/portalRoutes";
import {CLUB_EMAIL,REGISTRATION_URL,KIT_URL} from "@/lib/constants";
import {blankKit,fields,keys,invalidField,sizes,chest,areaLine,streetLine,cityLine,type ContactKey,type KitData} from "@/lib/kit";

type Profile=NonNullable<PortalSession["member"]>;
type Result={destination?:string;complete?:boolean;proof?:string;expires?:number;status?:string;saved?:Pick<KitData,"tshirt"|"hoodie">;error?:string};
type Translate=(en:string,indo:string)=>string;
const kitPhoto="/images/kit/student-builder-group.webp";

async function post(path:string,body:object):Promise<Result>{
 const r=await fetch("/api/"+path,{method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",body:JSON.stringify(body),signal:AbortSignal.timeout(28000)});
 const data=await r.json();
 if(!r.ok)throw Object.assign(Error(data.error||"Unable to save. Please try again."),{status:r.status});
 return data;
}
function Photo(){
 return <Image src={kitPhoto} width={800} height={504} alt="AWS Student Builder Group kit with purple T-shirt, black hoodie, notebook and accessories" className="kf-photo" loading="eager"/>;
}
// Garment measurements from the supplied charts, in inches, ordered XS to 2XL.
const measurements = {
 tshirt: {length:["27","28","29","30","31","32"],width:["16½","18","20","22","24","26"]},
 hoodie: {length:["25½","26⅜","27½","28⅝","29¾","30⅞"],width:["18","19½","21½","23½","25½","27½"]},
};
function Garment({kind,choice,onChange,t}:{kind:"tshirt"|"hoodie";choice:string;onChange:(s:string)=>void;t:Translate}){
 const shirt=kind==="tshirt",caption=shirt?t("T-shirt","Kaos"):"Hoodie";
 const src="/images/kit/"+(shirt?"t-shirt":"hoodie")+".webp";
 const dialog=useRef<HTMLDialogElement>(null);
 const chart=<Image src={src} width={shirt?625:645} height={shirt?581:522} alt={caption+t(" size chart in inches"," tabel ukuran dalam inci")}/>;
 return <section className="kf-garment">
  <button type="button" className="kf-chart" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>{chart}<span><Maximize2 size={14}/>{t("View size chart","Lihat tabel ukuran")}</span></button>
  <dialog ref={dialog} className="kf-dialog" aria-labelledby={kind+"-title"} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
   <header className="kf-row">
    <h2 id={kind+"-title"}>{caption}</h2>
    <button type="button" onClick={()=>dialog.current?.close()}>{t("Close","Tutup")}<X size={17}/></button>
   </header>
   <table>
    <caption>{t("Measurements in inches","Ukuran dalam inci")}</caption>
    <thead><tr>
     <th scope="col">{t("Size","Ukuran")}</th><th scope="col">{t("Chest","Lingkar dada")}</th>
     <th scope="col">{t("Width","Lebar")}</th><th scope="col">{t("Length","Panjang")}</th>
    </tr></thead>
    <tbody>{sizes.map((s,i)=><tr key={s} className={choice===s?"chosen":undefined}>
     <th scope="row">{s}</th><td>{chest[i]}</td>
     <td>{measurements[kind].width[i]}</td><td>{measurements[kind].length[i]}</td>
    </tr>)}</tbody>
   </table>
   <p>{t("Measure around the fullest part of your chest.","Ukur lingkar dada pada bagian terlebar.")}</p>
   <p>{t("Lay the garment flat. Measure width one inch below the armholes and length from the top of the shoulder to the back hem.","Bentangkan pakaian. Ukur lebar satu inci di bawah ketiak dan panjang dari titik tertinggi bahu hingga ujung bawah bagian belakang.")}</p>
  </dialog>
  <fieldset><legend>{caption}</legend><p>{t("Chest circumference in inches","Lingkar dada dalam inci")}</p>
   <div className="kf-options">{sizes.map((s,i)=><label key={s} className={choice===s?"chosen":""}>
    <input type="radio" name={kind} value={s} checked={choice===s} onChange={()=>onChange(s)} required/>
    <strong>{s}</strong><span>{chest[i]} {t("in","inci")}</span>
   </label>)}</div>
   <div className="kf-row kf-selected">{t("Selected size","Ukuran pilihan")}<b>{choice||"—"}</b></div>
  </fieldset>
 </section>;
}
const placeholders:Partial<Record<ContactKey,string>>={personalEmail:"name@example.com",phone:"+62 812 3456 7890",street:"Jl. Contoh",buildingNumber:"12A",unit:"Gedung A, Unit 2",rt:"003",rw:"005",postalCode:"43155",village:"Cibolang Kaler",district:"Cisaat",city:"Kabupaten Sukabumi",province:"Jawa Barat"};

export default function KitForm(){
 const {session,loading,problem,logout}=useEnterprise();
 const {language,setLanguage}=useLanguage();
 const id=language==="id";
 const t:Translate=(en,indo)=>id?indo:en;
 const [email,setEmail]=useState(""),[code,setCode]=useState(""),[sent,setSent]=useState(false);
 const [number,setNumber]=useState(""),[visible,reveal]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const [step,setStep]=useState(0);
 const [data,setData]=useState<KitData>(blankKit);
 const [verified,setVerified]=useState<Result>({});
 const [confirmed,setConfirmed]=useState(false);
 const [receipt,setReceipt]=useState<Result|null>(null);
 const [invalid,setInvalid]=useState("");
 const [expired,setExpired]=useState(false);
 const submission=useRef(false);
 const body=useRef<HTMLDivElement>(null);
 const progress=useRef<HTMLOListElement>(null);
 const previousStep=useRef(step);
 const member=session?.member;
 const account=session?.email||"";
 const dashboard=dashboardURL(session?.role||"member");
 const authorized=hasKitAccess(member);
 const steps=[t("Verify account","Verifikasi"),t("Contact & address","Kontak & alamat"),t("Kit sizes","Ukuran"),t("Review & submit","Konfirmasi")];
 const wait=t("Please wait…","Mohon tunggu…");
 // Position the new step before paint, even when the previous step was much taller.
 useLayoutEffect(()=>{
  if(previousStep.current===step)return;
  previousStep.current=step;
  body.current?.focus({preventScroll:true});
  progress.current?.scrollIntoView({block:"start",behavior:"instant"});
 },[step]);
 function move(n:number){
  setError("");setInvalid("");setConfirmed(false);setStep(n);
 }
 function change(k:keyof KitData,v:string){setData(d=>({...d,[k]:v}));setInvalid("");setError("");setConfirmed(false)}
 function field(k:ContactKey){
  const numeric=["rt","rw","postalCode"].includes(k);
  return <label className={"kf-field kf-"+k}>
   {fields[k][id?1:0]}
   <input id={"kit-"+k} type={k==="personalEmail"?"email":k==="phone"?"tel":"text"} autoComplete="off" name={k} placeholder={placeholders[k]} value={data[k]}
    required={k!=="unit"} inputMode={numeric?"numeric":undefined} maxLength={fields[k][2]} aria-invalid={invalid===k} aria-describedby={invalid===k?"kit-error":undefined}
    onChange={e=>change(k,numeric?e.target.value.replace(/\D/g,""):e.target.value)}/>
   {invalid===k && <span role="alert" id="kit-error" className="kf-error kf-field-error">{error}</span>}
  </label>;
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(submission.current)return;
  setError("");setInvalid("");
  if(step===1){
   const d={...data};
   for(const k of keys){
    d[k]=d[k].trim();
    const issue=invalidField(k,d[k],account,id);
    if(issue){setInvalid(k);setError(issue);document.getElementById("kit-"+k)?.focus();return}
   }
   d.rt=d.rt.padStart(3,"0");d.rw=d.rw.padStart(3,"0");setData(d);move(2);return;
  }
  if(step===2){
   if(!data.tshirt||!data.hoodie){setError(t("Select both sizes.","Pilih kedua ukuran."));return}
   move(3);return;
  }
  submission.current=true;setBusy(true);
  try{
   if(!session?.role){
    if(!sent){
     if(!universityEmail(email.trim())){setError("Use your @nusaputra.ac.id university email.");return}
     await post("auth/send",{email:email.trim()});setSent(true);
    }else{
     const legacy=new URLSearchParams(window.location.search).get("from")==="member";
     const {destination}=await post("auth/verify",{code,intent:legacy?"legacy-member":"kit"});
     window.location.replace(legacy&&destination?destination:KIT_URL);
    }
    return;
   }
   if(!member)return;
   if(step===0){
    const result=await post("kit/verify",{registrationNumber:number.trim()});
    if(result.complete){setData(blankKit());setVerified({});setReceipt(result);move(4);return}
    if(!result.proof)throw Error();
    setVerified(result);reveal(false);move(1);return;
   }
   if(!confirmed)return;
   await post("kit/register",{...data,proof:verified.proof,expires:verified.expires,registrationNumber:number.trim(),confirmed,formUrl:member.kitFormUrl});
   setReceipt({status:"registered",saved:{tshirt:data.tshirt,hoodie:data.hoodie}});
   setData(blankKit());setVerified({});move(4);
  }catch(ex){
   const status=(ex as {status?:number}).status;
   if(session?.role&&status===401)setExpired(true);
   if(step===3&&(status===409||status===403)){setVerified({});setNumber("");move(0)}
   setError(status&&ex instanceof Error?ex.message:t("Connection interrupted. Check your connection and try again.","Koneksi terputus. Periksa koneksi Anda dan coba lagi."));
  }finally{submission.current=false;setBusy(false)}
 }
 const failure=error&&!invalid&&<p role="alert" id="kit-error" className="kf-error">{localizedError(error,id)}</p>;
 const next=(label:string)=><button type="submit" className="kf-primary" disabled={busy}>{busy?wait:label}<ArrowRight size={17}/></button>;
 const controls=(label:string)=><>{failure}<div className="kf-controls"><button type="button" className="kf-secondary" disabled={busy} onClick={()=>move(step-1)}><ArrowLeft size={16}/>{t("Back","Kembali")}</button>{next(label)}</div></>;
 const identity=(m:Profile)=><section className="kf-id"><div><strong>{m.fullName}</strong><span>{account}</span></div><div><span className="kf-verified"><ShieldCheck size={16}/>{t("Membership verified","Keanggotaan terverifikasi")}</span><code>{m.registrationNumber}</code></div></section>;
 const edit=(title:string,n:number)=><div className="kf-row"><h2>{title}</h2><button type="button" className="kf-link" disabled={busy} onClick={()=>move(n)}>{t("Edit","Ubah")}</button></div>;
 const support=<a href={"mailto:"+CLUB_EMAIL}>{CLUB_EMAIL}</a>;
 const personal=t("Personal contact","Kontak pribadi"),address=t("Full address in Indonesia","Alamat lengkap di Indonesia");
 return <main className="kf" lang={language}>
  <div className="kf-shell">
   <nav className="kf-tools">
    {session?.role?<a href={dashboard}><ArrowLeft size={16}/> {t("My dashboard","Dasbor saya")}</a>:<Link href="/" prefetch={false}><ArrowLeft size={16}/> {t("Club home","Beranda klub")}</Link>}
    <div><button type="button" onClick={()=>setLanguage(id?"en":"id")}>{id?"English":"Bahasa Indonesia"}</button>
    {session?.role&&<button type="button" onClick={logout}><LogOut size={15}/>{t("Sign out","Keluar")}</button>}</div>
   </nav>
   <article className={step===0?"kf-entry":undefined}>
    <Image className="kf-header" src="/images/kit/header.png" width={1600} height={400} alt="AWS Student Builder Club • Nusa Putra University • Member Registration & Kit Distribution Form" loading="eager"/>
    <ol ref={progress} className="kf-tabs">{steps.map((label,i)=><li key={i} aria-current={step===i?"step":undefined} className={step>i?"done":""}><b>{step>i?<Check size={15}/>:("0"+(i+1))}</b>{label}</li>)}</ol>
    <div className="kf-content" tabIndex={-1} ref={body}>
     {step===0&&<div className="kf-hero"><div><h1>AWS Student Builder Kit</h1>{!session?.role&&<p>{t("Use the university email you registered with, then verify your club registration number.","Gunakan email universitas yang terdaftar, lalu verifikasi nomor pendaftaran klub Anda.")}</p>}</div><Photo/></div>}
     {loading?<p role="status">{t("Checking your account…","Memeriksa akun…")}</p>:problem||expired?<div role="alert"><p>{localizedError(problem||error,id)}</p><button className="kf-link" onClick={()=>location.reload()}>{t("Reload form","Muat ulang")}</button></div>:
     !session?.role?<form onSubmit={submit}>
      <h2>{t("University sign-in","Masuk dengan email kampus")}</h2>
      {sent?<><p>{t("Enter the eight-digit code sent to","Masukkan delapan digit kode yang dikirim ke")} <b>{email}</b>. {t("It expires in 10 minutes.","Kode berlaku 10 menit.")}</p>
       <div className="kf-inline"><label className="kf-field">{t("Sign-in code","Kode masuk")}<input required autoFocus name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{8}" value={code} readOnly={busy} onChange={e=>setCode(codeDigits(e.target.value))}/></label>{next(t("Sign in","Masuk"))}</div>
       <button type="button" className="kf-link" disabled={busy} onClick={()=>{setSent(false);setCode("");setError("")}}>{t("Change email or request another code","Ubah email atau minta kode baru")}</button></>:
       session?.direct?<><div className="kf-inline"><label className="kf-field">{t("University email","Email universitas")}<input type="email" name="email" required maxLength={104} autoComplete="email" placeholder="name@nusaputra.ac.id" value={email} readOnly={busy} onChange={e=>setEmail(e.target.value)}/></label>{next(t("Send sign-in code","Kirim kode masuk"))}</div>
       <p className="kf-hint">{t("Use your @nusaputra.ac.id address. Your code is valid for 10 minutes.","Gunakan alamat @nusaputra.ac.id. Kode berlaku selama 10 menit.")}</p></>:<p>{t("Sign-in is temporarily unavailable.","Layanan masuk sedang tidak tersedia.")}</p>}
      {failure}
      <div className="kf-note"><ShieldCheck size={20}/><div><strong>{t("Member verification","Verifikasi anggota")}</strong><p>{t("After sign-in, enter your club registration number. Only approved members with a kit invitation can continue.","Setelah masuk, masukkan nomor pendaftaran klub. Hanya anggota yang disetujui dan diundang yang dapat melanjutkan.")}</p></div></div>
     </form>:
     !member?<><h2>{t("Registration not found","Pendaftaran belum ditemukan")}</h2><p>{t("We couldn’t find a club registration for","Kami belum menemukan pendaftaran untuk")} {account}. {t("If you just registered, allow a few minutes for syncing.","Jika baru mendaftar, tunggu beberapa menit.")}</p><a className="kf-link" href={REGISTRATION_URL}>{t("Join the club","Daftar anggota klub")}</a></>:
     !authorized?<><h2>{t("Kit registration is locked","Pendaftaran kit terkunci")}</h2><p>{member.membershipStatus==="active"?t("You need a kit invitation. Contact the club if you expected one.","Anda memerlukan undangan kit. Hubungi klub jika belum menerimanya."):t("Your membership must be approved first. Check your student ID review in the dashboard.","Keanggotaan harus disetujui terlebih dahulu. Periksa status KTM di dasbor.")}</p><a className="kf-link" href={dashboard}>{t("View my membership","Lihat keanggotaan")}</a></>:
     step===4?<section className="kf-receipt"><CheckCircle2 size={42}/><h1>{receipt?.status==="collected"?t("Kit collected","Kit sudah diambil"):t("Kit registration received","Pendaftaran kit diterima")}</h1>
      <p>{receipt?.status==="collected"?t("The club has already recorded your pickup. If this is incorrect, contact the club with your registration number.","Klub telah mencatat pengambilan kit Anda. Jika tidak sesuai, hubungi klub dengan nomor pendaftaran Anda."):receipt?.complete?t("This registration is already on file. No second submission is needed.","Pendaftaran Anda sudah tercatat. Anda tidak perlu mendaftar ulang."):t("We’ll send a confirmation to your university email.","Konfirmasi akan dikirim ke email universitas Anda.")}</p>
      {identity(member)}
      {receipt?.saved&&<p><b>{t("T-shirt","Kaos")} · {receipt.saved.tshirt} &nbsp; / &nbsp; Hoodie · {receipt.saved.hoodie}</b></p>}
      <a className="kf-primary" href={dashboard}>{t("Return to dashboard","Kembali ke dasbor")}<ArrowRight size={17}/></a></section>:
     <form key={step} onSubmit={submit}>
      {step===0&&<>
       <div className="kf-row"><h2>{t("Verify your membership","Verifikasi keanggotaan")}</h2><button type="button" className="kf-link" disabled={busy} aria-pressed={visible} onClick={()=>reveal(!visible)}>{visible?<EyeOff size={16}/>:<Eye size={16}/>}{visible?t("Hide my number","Sembunyikan nomor"):t("Show my number","Lihat nomor saya")}</button></div>
       <p>{t("Signed in as","Masuk sebagai")} <b>{account}</b>. {t("Enter the club number from your registration email. Your student ID (NIM) won’t work here.","Gunakan nomor klub dari email pendaftaran. NIM tidak dapat digunakan.")}</p>
       {visible&&<code className="kf-number">{member.registrationNumber}</code>}
       <div className="kf-inline"><label className="kf-field">{t("Member registration number","Nomor pendaftaran anggota")}<input required maxLength={128} spellCheck={false} autoComplete="off" placeholder="AWS-UNP-…" name="registrationNumber" value={number} readOnly={busy} onChange={e=>{setNumber(e.target.value);setError("")}}/></label>{next(t("Verify & continue","Verifikasi & lanjut"))}</div>{failure}
       <p className="kf-hint">{member.builderKitStatus==="collected"?t("Your kit is marked as collected. Verify your number to check the record.","Kit Anda sudah tercatat diambil. Verifikasi nomor Anda untuk melihat catatan."):member.builderKitStatus==="registered"?t("Your kit is already registered. Verify your number to view your confirmation.","Kit Anda sudah terdaftar. Verifikasi nomor untuk melihat konfirmasi."):t("After verification you can enter your address and choose both sizes.","Setelah verifikasi, lengkapi alamat dan pilih kedua ukuran.")}</p>
      </>}
      {step===1&&<>
       <h1>{t("Contact and address","Kontak dan alamat")}</h1><p>{t("The club uses these details for kit distribution. Fields are required unless marked optional.","Klub menggunakan data ini untuk distribusi kit. Semua kolom wajib diisi kecuali yang bertanda opsional.")}</p>
       {identity(member)}
       <h2>{personal}</h2><div className="kf-grid">{field("personalEmail")}{field("phone")}</div>
       <p className="kf-hint">{t("Use a different address from your university email. Start your phone number with + and the country code.","Gunakan email selain email universitas. Awali nomor telepon dengan + dan kode negara.")}</p>
       <h2 className="kf-rule">{address}</h2>
       <div className="kf-grid">{keys.slice(2).map(k=><div key={k} className={"kf-box-"+k}>{field(k)}</div>)}</div>
       <p className="kf-hint">{t("Keep leading zeros in RT and RW. Use a five-digit postal code.","Pertahankan angka nol di awal RT dan RW. Masukkan kode pos lima digit.")}</p>
       {controls(t("Choose kit sizes","Pilih ukuran"))}
      </>}
      {step===2&&<>
       <h1>{t("Choose your sizes","Pilih ukuran Anda")}</h1><p>{t("Select one size for each item. The two sizes can be different. All measurements are in inches.","Pilih satu ukuran untuk setiap item. Ukuran dapat berbeda. Semua ukuran dalam inci.")}</p>
       <Garment kind="tshirt" t={t} choice={data.tshirt} onChange={v=>change("tshirt",v)}/>
       <Garment kind="hoodie" t={t} choice={data.hoodie} onChange={v=>change("hoodie",v)}/>
       <div className="kf-note"><div><strong>{t("How to read the charts","Cara membaca tabel")}</strong><p>{t("Measure around the fullest part of your chest. Between sizes? Lay a similar item flat and compare its width and length with the size chart.","Ukur lingkar dada pada bagian terlebar. Jika ragu, bentangkan pakaian serupa dan bandingkan lebar serta panjangnya dengan tabel ukuran.")}</p></div></div>
       {controls(t("Review details","Periksa data"))}
      </>}
      {step===3&&<>
       <h1>{t("Review your kit registration","Periksa pendaftaran kit")}</h1>{identity(member)}
       {edit(personal,1)}<dl><div><dt>{fields.personalEmail[id?1:0]}</dt><dd>{data.personalEmail}</dd></div><div><dt>{t("Phone number","Nomor telepon")}</dt><dd>{data.phone}</dd></div></dl>
       {edit(address,1)}<p className="kf-address">{streetLine(data)}<br/>{areaLine(data)}<br/>{cityLine(data)}</p>
       {edit(steps[2],2)}<div className="kf-summary"><Photo/><dl><div><dt>{t("T-shirt","Kaos")}</dt><dd>{data.tshirt}</dd></div><div><dt>Hoodie</dt><dd>{data.hoodie}</dd></div></dl></div>
       {member.kitFormUrl&&<a className="kf-link" href={member.kitFormUrl} target="_blank" rel="noreferrer">{t("Additional club form","Formulir tambahan klub")}</a>}
       <label className="kf-accept"><input type="checkbox" checked={confirmed} disabled={busy} required onChange={e=>setConfirmed(e.target.checked)}/>{t("I confirm that this membership is mine and that my personal email, phone number, address and both sizes are correct.","Saya mengonfirmasi bahwa keanggotaan ini milik saya dan email pribadi, nomor telepon, alamat, serta kedua ukuran sudah benar.")}</label>
       {controls(t("Submit kit registration","Kirim pendaftaran"))}
      </>}
     </form>}
    </div>
    <footer>{t("Club support","Bantuan klub")} {support}</footer>
   </article>
  </div>
 </main>
}
