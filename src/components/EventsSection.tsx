"use client";

import { publicLink } from "@/lib/publicRoutes";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CalendarPlus,
  Bell,
  Clock,
  List,
  MapPin,
  User,
  ArrowUpRight,
  X,
} from "lucide-react";
import { SiteDialog } from "./SiteDialog";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { WHATSAPP } from "./ClubSocialLinks";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { ClubEvent, EventCategory } from "@/types/club";

type PublishedEvent = {
  id: string; title: string; mode: "In-Person" | "Online" | "Hybrid"; venue: string;
  startDate: string; speaker: string; description: string; registrationUrl: string; feeIDR: number;
};
type EmailAction = {action: "confirm" | "unsubscribe"; token: string};

export function WorkshopUpdates() {
  const { language } = useLanguage();
  const id = language === "id";
  const tr = (en: string, indonesia: string) => id ? indonesia : en;
  const [events, setEvents] = useState<PublishedEvent[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const [manage, setManage] = useState<EmailAction | null>(null);
  const [status, setStatus] = useState<"idle" | "busy" | "pending" | "subscribed" | "removed" | "expired" | "limited" | "failed">("idle");
  const busy = status === "busy";
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/events", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw Error();
        const result = await response.json();
        if (!Array.isArray(result.events)) throw Error();
        setEvents(result.events);
        setUnavailable(false);
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      }
    }
    function readLink() {
      const match = location.hash.match(/^#events\/(confirm|unsubscribe)\/([a-f0-9]{64})$/);
      if (!match) return;
      setManage({ action: match[1] === "confirm" ? "confirm" : "unsubscribe", token: match[2] });
      setStatus("idle");
      requestAnimationFrame(() => document.getElementById("event-alerts")?.scrollIntoView({ block: "center" }));
    }
    readLink();
    void refresh();
    const timer = window.setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("hashchange", readLink);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("hashchange", readLink);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const email = new FormData(e.currentTarget).get("email");
    setStatus("busy");
    try {
      const response = await fetch(manage ? "/api/events/manage" : "/api/events/subscribe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manage ?? { email, lang: language }),
      });
      if (response.status === 429) { setStatus("limited"); return; }
      if (!response.ok && response.status !== 410) throw Error();
      const result = await response.json();
      if (manage) {
        window.history.replaceState(null, "", "/#events");
        setManage(null);
      }
      setStatus(response.status === 410 ? "expired" : result.unsubscribed ? "removed" : result.subscribed ? "subscribed" : "pending");
    } catch { setStatus("failed"); }
  }
  const notices = {
    pending: tr("If you’re new, check your inbox and confirm within 24 hours. Existing subscriptions stay active.", "Jika baru mendaftar, periksa kotak masuk dan konfirmasi dalam 24 jam. Langganan yang sudah aktif tetap berlaku."),
    subscribed: tr("You’re subscribed. We’ll email you when the club publishes a new event.", "Langganan aktif. Kami akan mengirim email saat klub menerbitkan acara baru."),
    removed: tr("You’ve unsubscribed from event emails.", "Anda sudah berhenti menerima email acara."),
    expired: tr("This link has expired or was already used. You can request a new one below.", "Tautan kedaluwarsa atau sudah digunakan. Minta tautan baru di bawah ini."),
    limited: tr("Please wait before trying again. If you just signed up, check your inbox.", "Tunggu sebelum mencoba lagi. Jika baru mendaftar, periksa kotak masuk Anda."),
    failed: tr("We couldn’t save this request. Please try again later.", "Permintaan belum tersimpan. Silakan coba lagi nanti."),
    idle: "", busy: "",
  };
  const button = manage?.action === "confirm" ? tr("Confirm subscription", "Konfirmasi langganan")
    : manage ? tr("Unsubscribe", "Berhenti berlangganan") : tr("Notify me", "Beri tahu saya");
  const finished = ["pending", "subscribed", "removed"].includes(status);
  return (
    <div className="mt-4 space-y-5 text-left">
      {unavailable ? <p className="text-slate-700">{tr("We couldn’t load the current schedule. Check WhatsApp for updates.", "Jadwal belum dapat dimuat. Lihat info terbaru di WhatsApp.")}</p> :
        !events.length && <p className="max-w-lg leading-relaxed text-slate-700">
          {tr("No session is scheduled yet. Each listing will show the start time in Jakarta (WIB), the room or online platform and any attendance fee.",
            "Belum ada sesi terjadwal. Setiap acara akan mencantumkan waktu mulai (WIB), ruangan atau platform daring, serta biaya jika ada.")}
        </p>}
      {!unavailable && events.map(event => (
        <article key={event.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 text-slate-700 wrap-anywhere">
          <time className="text-sm font-semibold text-[#075da4]" dateTime={event.startDate}>
            {new Intl.DateTimeFormat(id ? "id-ID" : "en-GB", { timeZone: "Asia/Jakarta", dateStyle: "full", timeStyle: "short", hourCycle: "h23" }).format(new Date(event.startDate))} WIB
          </time>
          <h3 className="font-display text-xl font-bold text-aws-midnight">{event.title}</h3>
          <p className="text-sm">{id ? ({ Online: "Daring", Hybrid: "Hibrida", "In-Person": "Tatap muka" })[event.mode] : event.mode} · {event.venue} · {event.feeIDR ? "Rp" + event.feeIDR.toLocaleString("id-ID") : tr("Free", "Gratis")}</p>
          {event.speaker && <p className="text-sm">{tr("Speaker", "Pembicara")} — {event.speaker}</p>}
          <p className="whitespace-pre-line leading-relaxed">{event.description}</p>
          <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#075da4] hover:underline"
            aria-label={tr("Register for ", "Daftar untuk ") + event.title}>{tr("Register for this event", "Daftar acara ini")} <ArrowUpRight size={16} aria-hidden="true"/></a>
        </article>
      ))}
      <div id="event-alerts" className="border-t border-slate-300 pt-4 text-aws-midnight">
        <h3 className="flex items-center gap-2 font-bold"><Bell size={17} aria-hidden="true" className="text-[#075da4]" />
          {tr("Event emails", "Email acara")}
        </h3>
        {notices[status] && <p role="status" className="mt-2 text-sm font-medium leading-relaxed">{notices[status]}</p>}
        {!finished && <form onSubmit={submit} className="mt-2 space-y-3">
          <p className="text-sm leading-relaxed text-slate-700">
            {manage?.action === "unsubscribe" ? tr("Stop receiving announcements about new events? This won’t affect your membership.", "Berhenti menerima pengumuman acara baru? Keanggotaan Anda tidak akan berubah.") :
              tr("Get the date, venue and registration link for each new event. Unsubscribe from any announcement.", "Terima jadwal, lokasi, dan tautan pendaftaran setiap acara baru. Anda bisa berhenti melalui email acara.")}
          </p>
          <div className="flex flex-col items-stretch gap-2 sm:flex-row md:flex-col lg:flex-row">
            {!manage && <label className="min-w-0 flex-1">
              <span className="sr-only">{tr("Email address for event announcements", "Alamat email untuk pengumuman acara")}</span>
              <input name="email" type="email" autoComplete="email" maxLength={254} required placeholder={tr("Your email address", "Alamat email Anda")}
                className="min-h-12 w-full rounded-md border border-slate-400 bg-white px-3 text-base placeholder:text-slate-500" />
            </label>}
            <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-md bg-aws-midnight px-5 text-sm font-bold text-white hover:bg-[#173450] disabled:opacity-70">
              {busy ? tr("Saving…", "Menyimpan…") : button}
            </button>
          </div>
          {!manage && <p className="text-xs leading-relaxed text-slate-600">{tr("Confirm by email unless you’re signed in with this address.", "Konfirmasikan lewat email kecuali Anda sudah masuk dengan alamat ini.")} <a className="underline" href={publicLink("privacy")}>{tr("Privacy Policy", "Kebijakan Privasi")}</a></p>}
        </form>}
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#085FAE] hover:underline">
          {tr("Workshop updates on WhatsApp", "Info acara di WhatsApp")} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function CountdownTimer({ targetISO }: { targetISO: string }) {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(targetISO).getTime() - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetISO]);

  const boxes = [
    { label: t.events.countdownDays, value: timeLeft.days },
    { label: t.events.countdownHours, value: timeLeft.hours },
    { label: t.events.countdownMinutes, value: timeLeft.minutes },
    { label: t.events.countdownSeconds, value: timeLeft.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5">
      {boxes.map((b) => (
        <div
          key={b.label}
          className="px-3 py-2.5 rounded-xl bg-[#030B17] border border-white/10 text-center"
        >
          <div className="text-xl sm:text-2xl font-extrabold text-[#FF9900] tabular-nums">
            {String(b.value).padStart(2, "0")}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-[#B6C2D1]">
            {b.label}
          </div>
        </div>
      ))}
    </div>
  );
}

function downloadICS(event: ClubEvent, lang: "en" | "id") {
  const start = new Date(event.dateISO);
  const end = event.endDateISO
    ? new Date(event.endDateISO)
    : new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AWS Student Builder Club Nusa Putra//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@awssbc-nusaputra`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${event.title[lang]}`,
    `DESCRIPTION:${event.description[lang].replace(/\n/g, "\\n")}`,
    `LOCATION:${event.locationName}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export function EventsSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [category, setCategory] = useState<"All" | EventCategory>("All");
  const [selectedEvent, setSelectedEvent] = useState<ClubEvent | null>(null);

  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  const publishedEvents = useMemo(
    () => data.events.filter((e) => e.published),
    [data.events]
  );

  const filteredEvents = useMemo(() => {
    return publishedEvents
      .filter((e) => {
        const isPast = new Date(e.dateISO).getTime() < now;
        if (tab === "upcoming" && isPast) return false;
        if (tab === "past" && !isPast) return false;
        if (category !== "All" && e.category !== category) return false;
        return true;
      })
      .sort((a, b) =>
        tab === "upcoming"
          ? new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime()
          : new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
      );
  }, [publishedEvents, tab, category, now]);

  const featuredEvent = useMemo(
    () =>
      publishedEvents.find(
        (e) => e.featured && new Date(e.dateISO).getTime() >= now
      ) || null,
    [publishedEvents, now]
  );

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));

  return (
    <section
      id="events"
      className="relative py-24 sm:py-28 bg-[#F3F6F9] text-[#232F3E]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#0972D3]/10 text-[#0972D3] text-xs font-bold uppercase tracking-widest">
              {t.events.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#071426]">
              {t.events.heading}
            </h2>
            <p className="text-[#232F3E]/80 text-base sm:text-lg">
              {t.events.subheading}
            </p>
          </div>

          {/* View Mode & Tabs */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl bg-white border border-[#232F3E]/10 p-1">
              <button
                type="button"
                onClick={() => setTab("upcoming")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  tab === "upcoming"
                    ? "bg-[#071426] text-white"
                    : "text-[#232F3E]/70 hover:text-[#071426]"
                }`}
              >
                {t.events.upcomingTab}
              </button>
              <button
                type="button"
                onClick={() => setTab("past")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  tab === "past"
                    ? "bg-[#071426] text-white"
                    : "text-[#232F3E]/70 hover:text-[#071426]"
                }`}
              >
                {t.events.pastTab}
              </button>
            </div>

            <div className="inline-flex rounded-xl bg-white border border-[#232F3E]/10 p-1">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#0972D3] text-white"
                    : "text-[#232F3E]/70"
                }`}
                aria-label={t.events.listView}
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">{t.events.listView}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                  viewMode === "calendar"
                    ? "bg-[#0972D3] text-white"
                    : "text-[#232F3E]/70"
                }`}
                aria-label={t.events.calendarView}
              >
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {t.events.calendarView}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-10">
          <button
            type="button"
            onClick={() => setCategory("All")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              category === "All"
                ? "bg-[#FF9900] text-[#030B17]"
                : "bg-white text-[#232F3E]/75 border border-[#232F3E]/10 hover:border-[#0972D3]"
            }`}
          >
            {t.events.allCategories}
          </button>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                category === cat
                  ? "bg-[#FF9900] text-[#030B17]"
                  : "bg-white text-[#232F3E]/75 border border-[#232F3E]/10 hover:border-[#0972D3]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Event Banner (only when an actual featured event exists) */}
        {featuredEvent && tab === "upcoming" && (
          <div className="mb-10 rounded-2xl bg-[#071426] text-white p-6 sm:p-8 border border-[#0972D3]/30 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#FF9900] text-[#030B17] text-xs font-extrabold uppercase">
                  {t.events.featuredLabel}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 text-[#00CFFF] text-xs font-semibold">
                  {featuredEvent.category}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                {featuredEvent.title[language]}
              </h3>
              <p className="text-sm sm:text-base text-[#B6C2D1]">
                {featuredEvent.description[language]}
              </p>
              <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-[#B6C2D1] pt-1">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#FF9900]" />
                  {formatDate(featuredEvent.dateISO)}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#00CFFF]" />
                  {featuredEvent.locationType} • {featuredEvent.locationName}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#0972D3]" />
                  {featuredEvent.speakerName} ({featuredEvent.speakerRole})
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <CountdownTimer targetISO={featuredEvent.dateISO} />
              <div className="flex flex-wrap gap-3">
                <a
                  href={featuredEvent.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] font-bold text-sm"
                >
                  <span>{t.events.registerBtn}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => downloadICS(featuredEvent, language)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4 text-[#00CFFF]" />
                  <span>{t.events.addToCalendar}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Events List / Calendar / Honest Empty State */}
        {filteredEvents.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#232F3E]/10 p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-4 shadow-xs">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#071426] flex items-center justify-center">
              <Calendar className="w-7 h-7 text-[#FF9900]" />
            </div>
            <h3 className="text-xl font-bold text-[#071426]">
              {t.events.emptyTitle}
            </h3>
            {tab === "upcoming" && category === "All" ? <WorkshopUpdates /> : (
              <p className="text-sm sm:text-base text-[#232F3E]/75 leading-relaxed">{t.events.emptyDesc}</p>
            )}
          </div>
        ) : viewMode === "list" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl bg-white border border-[#232F3E]/10 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#0972D3]/10 text-[#0972D3] text-xs font-bold">
                      {ev.category}
                    </span>
                    <span className="text-xs font-semibold text-[#232F3E]/65">
                      {ev.locationType}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#071426]">
                    {ev.title[language]}
                  </h3>
                  <p className="text-sm text-[#232F3E]/75 line-clamp-3">
                    {ev.description[language]}
                  </p>
                  <div className="space-y-1.5 text-xs text-[#232F3E]/80 pt-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#FF9900]" />
                      {formatDate(ev.dateISO)}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0972D3]" />
                      {ev.locationName}
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-[#232F3E]" />
                      {ev.speakerName} — {ev.speakerRole}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#232F3E]/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#071426] text-white text-xs font-bold hover:bg-[#232F3E] cursor-pointer"
                  >
                    {t.events.detailsBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadICS(ev, language)}
                    className="p-2 rounded-lg border border-[#232F3E]/15 text-[#071426] hover:bg-[#F3F6F9] cursor-pointer"
                    aria-label={t.events.addToCalendar}
                  >
                    <CalendarPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-[#232F3E]/10 p-6 space-y-3">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F3F6F9]"
              >
                <div className="flex items-center gap-4">
                  <div className="px-3 py-2 rounded-lg bg-[#071426] text-white text-center min-w-[74px]">
                    <div className="text-xs uppercase text-[#FF9900] font-bold">
                      {new Date(ev.dateISO).toLocaleString("en-US", {
                        month: "short",
                      })}
                    </div>
                    <div className="text-xl font-extrabold">
                      {new Date(ev.dateISO).getDate()}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-[#071426]">
                      {ev.title[language]}
                    </div>
                    <div className="text-xs text-[#232F3E]/70">
                      {formatDate(ev.dateISO)} • {ev.locationName}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadICS(ev, language)}
                    className="px-3 py-2 rounded-lg border border-[#232F3E]/15 text-xs font-semibold cursor-pointer"
                  >
                    {t.events.addToCalendar}
                  </button>
                  <a
                    href={ev.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-[#FF9900] text-[#030B17] text-xs font-bold"
                  >
                    {t.events.registerBtn}
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <SiteDialog title={selectedEvent.title[language]} close={() => setSelectedEvent(null)}>
            <div
              className="w-full max-w-xl rounded-2xl bg-white text-[#232F3E] p-6 sm:p-8  space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="px-2.5 py-1 rounded-md bg-[#0972D3]/10 text-[#0972D3] text-xs font-bold">
                    {selectedEvent.category}
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#071426] mt-2">
                    {selectedEvent.title[language]}
                  </h3>
                </div>
                <button
                  aria-label={t.programs.closeBtn}
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="p-2 rounded-lg hover:bg-[#F3F6F9] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#232F3E]/85 leading-relaxed">
                {selectedEvent.description[language]}
              </p>
              <div className="p-4 rounded-xl bg-[#F3F6F9] space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#FF9900]" />
                  <span>{formatDate(selectedEvent.dateISO)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0972D3]" />
                  <span>
                    {selectedEvent.locationType} — {selectedEvent.locationName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#071426]" />
                  <span>
                    {selectedEvent.speakerName} ({selectedEvent.speakerRole})
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => downloadICS(selectedEvent, language)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#232F3E]/15 text-sm font-semibold cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>{t.events.addToCalendar}</span>
                </button>
                <a
                  href={selectedEvent.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF9900] text-[#030B17] text-sm font-bold"
                >
                  <span>{t.events.registerBtn}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
        </SiteDialog>
      )}
    </section>
  );
}
