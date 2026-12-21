"use client";

import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { publicLink } from "@/lib/publicRoutes";
import { KIT_URL } from "@/lib/constants";

export default function NotFound() {
  const {language,t} = useLanguage();
  const id = language === "id";
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-6 py-12">
      <p className="font-semibold text-[#ffad34]">AWS Student Builder Club · 404</p>
      <h1 className="font-display text-4xl font-bold">{id ? "Halaman tidak ditemukan" : "Page not found"}</h1>
      <p className="leading-relaxed text-slate-300">{id ? "Periksa tautan atau pilih halaman di bawah ini." : "Check the link or choose one of the pages below."}</p>
      <div className="flex flex-wrap items-center gap-5 font-semibold">
        <a href={publicLink("home",true)} className="inline-flex items-center gap-2 rounded-lg bg-[#ff9900] px-4 py-3 text-[#071426]"><ArrowLeft size={17}/>{t.nav.home}</a>
        <a href={publicLink("login")} className="underline underline-offset-4">{id ? "Masuk" : "Sign in"}</a>
        <a href={KIT_URL} className="underline underline-offset-4">{id ? "Formulir kit" : "Kit registration"}</a>
      </div>
    </main>
  );
}
