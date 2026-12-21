"use client";

import {MyKit} from "@/components/dashboard/BuilderKits";
import {useEffect,useState} from "react";
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,Check,CodeXml,Copy,GraduationCap,Languages,Mail,LogOut,ShieldCheck} from "lucide-react";
import {useEnterprise} from "@/context/EnterpriseContext";
import {useLanguage} from "@/context/LanguageContext";
import {useClubData} from "@/context/ClubDataContext";
import {CLUB_EMAIL,REGISTRATION_URL} from "@/lib/constants";
import {ClubBrand,ThemeButton,LoadingPortal} from "@/components/dashboard/PortalUI";
import {CardWallet} from "@/components/dashboard/DigitalIdCard";
import {dashboardURL} from "@/lib/portalRoutes";
import {studentCard} from "@/lib/cards";

export default function MemberPage(){
  const {session,loading,logout,problem,darkMode}=useEnterprise();
  const {language,setLanguage}=useLanguage();
  const {data}=useClubData();
  const [copyState,setCopyState]=useState<"done"|"failed"|"">("");
  const id=language==="id";
  const t=(a:string,b:string)=>id?b:a;
  useEffect(()=>{
    if(!loading&&!problem&&!session?.role)location.replace("/login");
    if(session?.role)document.title=(language==="id"?"Keanggotaan saya":"My membership")+" | AWS Student Builder Club";
  },[session,loading,problem,language]);
  useEffect(()=>{
    if(!copyState)return;
    const timer=setTimeout(()=>setCopyState(""),3000);
    return ()=>clearTimeout(timer);
  },[copyState]);
  if(!session?.role)return <LoadingPortal message={problem||t("Checking your account…","Memeriksa akun…")}/>;
  const {member,officer}=session;
  const staff=session.role==="admin"||session.role==="committee";
  const date=(value?:string)=>value&&Number.isFinite(Date.parse(value))
    ?new Intl.DateTimeFormat(id?"id-ID":"en-GB",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(new Date(value)):null;
  const registered=date(member?.registeredAt);
  const activated=date(member?.activatedAt);
  const officerSince=date(officer?.activatedAt);
  const membership=member?.membershipStatus==="active"&&member.ktmVerification!=="approved"
    ?member.ktmVerification:member?.membershipStatus;
  const active=membership==="active";
  const labels:Record<string,string>={
    pending:t("Pending","Menunggu verifikasi"),active:t("Active","Aktif"),
    approved:t("Approved","Disetujui"),rejected:t("Rejected","Ditolak"),
    resubmit_required:t("Resubmission required","Perlu unggah ulang"),
    not_eligible:t("Not eligible","Belum memenuhi syarat"),eligible:t("Eligible","Memenuhi syarat"),
    invited:t("Invited","Diundang"),registered:t("Registered","Terdaftar"),collected:t("Collected","Sudah diambil")
  };
  const followUp:Record<string,string>={
    rejected:t("Your registration was rejected. To request another review, reply to your registration email with the number on this page.","Pendaftaran Anda ditolak. Untuk meminta peninjauan ulang, balas email pendaftaran dengan nomor di halaman ini."),
    resubmit_required:t("Please contact the committee to resubmit your KTM. Keep your existing registration number.","Hubungi pengurus untuk mengirim ulang KTM. Gunakan nomor pendaftaran yang sama."),
    pending:t("The committee is reviewing your student ID. Keep your registration number for any follow-up.","Pengurus sedang memeriksa KTM Anda. Simpan nomor pendaftaran untuk keperluan selanjutnya."),
  };
  const officerDetails=officer&&<section className="club-panel club-summary">
    <div className="club-section-title">
      <h2>{t("Committee access","Akses pengurus")}</h2>
      <span className="club-status" data-status={officer.status}>{staff?labels.active:t("Pending activation","Menunggu aktivasi")}</span>
    </div>
    <dl>
      {!member&&<div><dt>{t("Name","Nama")}</dt><dd>{officer.card.name}</dd></div>}
      <div><dt>{t("Committee ID","ID pengurus")}</dt><dd>{officer.card.number}</dd></div>
      <div><dt>{t("Position","Jabatan")}</dt><dd>{officer.card.title}</dd></div>
      <div><dt>{t("Division","Divisi")}</dt><dd>{officer.card.team}</dd></div>
      {staff&&officerSince&&<div><dt>{t("Activated on","Diaktifkan pada")}</dt><dd>{officerSince}</dd></div>}
    </dl>
    {!staff&&<p>{t("The president needs to activate your committee access. This does not affect your member registration.","Ketua perlu mengaktifkan akses pengurus Anda. Proses ini tidak memengaruhi pendaftaran anggota Anda.")}</p>}
  </section>;
  const links=[
    {label:t("Events & workshops","Acara dan lokakarya"),href:"/#events",Icon:CalendarDays},
    {label:t("Club projects","Proyek klub"),href:"/#projects",Icon:CodeXml},
    {label:t("Learning resources","Materi belajar"),href:"/#resources",Icon:BookOpen},
  ];
  const resourceLabels=[t("Student courses and labs","Kursus dan praktik untuk mahasiswa"),t("Training and certification","Pelatihan dan sertifikasi"),t("Step-by-step tutorials","Tutorial langkah demi langkah")];
  const resources=["res-educate","res-skillbuilder","res-handson"].map(code=>data.resources.find(r=>r.id===code));
  return <div className="club-ui club-member" data-mode={darkMode?"dark":"light"} lang={language}>
    <header><div className="club-wrap">
      <ClubBrand/>
      <div className="club-actions">
        <button className="club-language" onClick={()=>setLanguage(id?"en":"id")} aria-label={id?"English":"Bahasa Indonesia"} title={id?"English":"Bahasa Indonesia"}>
          <Languages size={17}/>{id?"EN":"ID"}
        </button>
        <ThemeButton id={id}/>
        <button className="club-btn sign-out" onClick={()=>void logout()} aria-label={t("Sign out","Keluar")}><LogOut size={16}/><span>{t("Sign out","Keluar")}</span></button>
      </div>
    </div></header>
    <main className="club-wrap">
      <div className="club-pagehead">
        <div><h1>{t("My membership","Keanggotaan saya")}</h1><p><ShieldCheck size={16}/>{session.email}</p></div>
        {(member||staff)&&<div className="club-actions">
          {member&&<button className="club-btn" onClick={async()=>{
            try{await navigator.clipboard.writeText(member.registrationNumber);setCopyState("done");}catch{setCopyState("failed");}
          }}>{copyState==="done"?<Check size={15}/>:<Copy size={15}/>}<span aria-live="polite">{copyState==="done"?t("Copied","Disalin"):t("Copy number","Salin nomor")}</span></button>}
          {staff&&<a href={dashboardURL(session.role)} className="club-btn dark">
            {session.role==="admin"?t("Admin dashboard","Dasbor admin"):t("Committee dashboard","Dasbor pengurus")}<ArrowRight size={16}/>
          </a>}
        </div>}
      </div>
      {copyState==="failed"&&<p className="club-note" role="alert">{t("Select the number on your card to copy it manually.","Pilih nomor pada kartu untuk menyalinnya secara manual.")}</p>}
      {member?<><section className="club-member-info" data-printable={active}>
        <CardWallet key={member.registrationNumber+active} id={id} card={studentCard(member.fullName,member.registrationNumber)}
          inactive={active?undefined:labels[membership||"pending"]||labels.pending}/>
        <div className="club-panel club-summary">
          <h2>{t("Registration details","Detail pendaftaran")}</h2>
          <dl>
            <div><dt>{t("Membership","Keanggotaan")}</dt><dd data-status={membership} className="club-status">{labels[membership||"pending"]||labels.pending}</dd></div>
            {active&&activated&&<div><dt>{t("Activated on","Diaktifkan pada")}</dt><dd>{activated}</dd></div>}
            <div><dt>{t("Student ID (KTM)","Kartu mahasiswa (KTM)")}</dt><dd>{labels[member.ktmVerification]}</dd></div>
            <div><dt>AWS Builder Kit</dt><dd>{labels[member.builderKitStatus]}</dd></div>
          </dl>
          <MyKit id={id}/>
          <p>{followUp[membership||"pending"]||t("For help with your membership, reply to your registration email and include your registration number.","Untuk bantuan keanggotaan, balas email pendaftaran dan sertakan nomor pendaftaran Anda.")}</p>
        </div>
      </section>
      <div className="club-member-records">
        <section className="club-panel club-summary">
          <h2>{t("Member profile","Profil anggota")}</h2>
          <dl>
            <div><dt>{t("Full name","Nama lengkap")}</dt><dd>{member.fullName}</dd></div>
            <div><dt>{t("Registration number","Nomor pendaftaran")}</dt><dd>{member.registrationNumber}</dd></div>
            {registered&&<div><dt>{t("Registered on","Terdaftar pada")}</dt><dd>{registered}</dd></div>}
            {member.faculty&&<div><dt>{t("Faculty","Fakultas")}</dt><dd>{member.faculty}</dd></div>}
            {member.studyProgram&&<div><dt>{t("Study program","Program studi")}</dt><dd>{member.studyProgram}</dd></div>}
          </dl>
        </section>
        {officerDetails}
      </div></>:<>
      {officer&&<div className="club-member-info" data-printable={staff}>
        <CardWallet key={officer.card.number+staff} id={id} card={officer.card}
          inactive={staff?undefined:t("Pending activation","Menunggu aktivasi")}/>
        {officerDetails}
      </div>}
      <section className="club-panel club-enrol">
        <div><h2>{t("Register with the club","Daftar sebagai anggota klub")}</h2>
          <p>{t("No member registration was found for this email. If you just registered, refresh in a few minutes. If you used another university email, sign out and use that address.","Pendaftaran anggota untuk email ini belum ditemukan. Jika baru mendaftar, muat ulang dalam beberapa menit. Jika memakai email universitas lain, keluar dan masuk dengan email tersebut.")}</p></div>
        <a className="club-btn primary" href={REGISTRATION_URL} target="_blank" rel="noreferrer">{t("New member registration","Pendaftaran anggota baru")}<ArrowUpRight size={16}/></a>
      </section></>}
      <div className="club-member-links">
        <section className="club-panel"><div className="club-section-title"><h2>{t("AWS learning","Belajar AWS")}</h2><GraduationCap size={20}/></div>
          {resources.map((r,i)=>r&&<a key={r.id} className="club-resource" href={r.url} target="_blank" rel="noreferrer"><strong>{r.title}</strong><span>{resourceLabels[i]}</span><ArrowUpRight size={16}/></a>)}
        </section>
        <section className="club-panel"><div className="club-section-title"><h2>{t("Explore the club","Jelajahi klub")}</h2></div>
          {links.map(({label,href,Icon})=><a key={href} href={href}><Icon size={17}/>{label}<ArrowRight size={16}/></a>)}
          <a href={`mailto:${CLUB_EMAIL}`}><Mail size={17}/><span className="min-w-0 [overflow-wrap:anywhere]">{CLUB_EMAIL}</span><ArrowUpRight size={16}/></a>
        </section>
      </div>
    </main>
  </div>;
}
