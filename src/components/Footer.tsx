"use client";

import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowUp, ArrowUpRight, ChevronDown, Mail, MapPin, UserRound, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { CLUB_EMAIL, KIT_URL, REGISTRATION_URL } from "@/lib/constants";
import { publicLink } from "@/lib/publicRoutes";
import { ClubWordmark } from "./ClubWordmark";
import { SiteDialog } from "./SiteDialog";
import { ClubSocialLinks } from "./ClubSocialLinks";
import { GitHubIcon, LinkedInIcon, YouTubeIcon } from "./BrandIcons";
import styles from "./Footer.module.css";

const networks = [
  ["linkedin", "LinkedIn", LinkedInIcon],
  ["github", "GitHub", GitHubIcon],
  ["youtube", "YouTube", YouTubeIcon],
] as const;

const clubPages = ["about", "programs", "events", "projects", "team"] as const;

const compactFooter = "(max-width: 41.999rem)";
function subscribeFooter(update: () => void) {
  const media = matchMedia(compactFooter);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function FooterLinks({ title, children }: { title: string; children: ReactNode }) {
  const listId = useId();
  const compact = useSyncExternalStore(subscribeFooter, () => matchMedia(compactFooter).matches, () => false);
  const [expanded, setExpanded] = useState(false);
  return (
    <nav className={styles.group} aria-labelledby={listId + "-title"}>
      <h2 id={listId + "-title"}>
        {compact ? (
          <button type="button" aria-expanded={expanded} aria-controls={listId}
            onClick={() => setExpanded(value => !value)}>
            {title}
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        ) : title}
      </h2>
      <ul id={listId} hidden={compact && !expanded}>{children}</ul>
    </nav>
  );
}

export function Footer({ teamPage = false }: { teamPage?: boolean }) {
  const { t, language } = useLanguage();
  const { data } = useClubData();
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(null);
  const { socialLinks, campusAddress, contactEmail } = data.settings;
  const email = contactEmail || CLUB_EMAIL;
  const id = language === "id";
  const signIn = id ? "Masuk" : "Sign in";
  const social = networks.filter(([key]) => socialLinks[key]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0 });
    document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.columns}>
          <div className={styles.contact}>
            <a className={styles.brand} href={publicLink("home", teamPage)}
              aria-label={`AWS ${t.nav.brandTitle}, ${t.nav.university}`}>
              <ClubWordmark university={t.nav.university} masthead />
            </a>
            <address aria-label={t.footer.contactTitle}>
              <div>
                <MapPin size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>{id ? t.footer.campusLocation : campusAddress || t.footer.campusLocation}</span>
              </div>
              <a href={`mailto:${email}`}>
                <Mail size={17} strokeWidth={1.75} aria-hidden="true" />
                <span>{email}</span>
              </a>
            </address>
            <div className={styles.actions}>
              <a href={REGISTRATION_URL} className={styles.join} target="_blank" rel="noopener noreferrer"
                aria-label={t.nav.join + (id ? " — buka formulir anggota Nusa Putra" : " — open the Nusa Putra membership form")}>
                {t.nav.join} <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <a href="/login" className={styles.signIn}>
                <UserRound size={17} strokeWidth={1.85} aria-hidden="true" /> {signIn}
              </a>
            </div>
          </div>

          <FooterLinks title={t.footer.quickLinks}>
            {clubPages.map(page => (
              <li key={page}><a href={publicLink(page, teamPage)}>{t.nav[page]}</a></li>
            ))}
          </FooterLinks>
          <FooterLinks title={t.footer.learningLinks}>
            {data.resources.slice(0, 5).map(resource => (
              <li key={resource.id}>
                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                  {resource.title} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </FooterLinks>
          <FooterLinks title={id ? "Portal anggota" : "Member access"}>
            <li className={styles.member}><a href="/login">{id ? "Masuk sebagai anggota" : "Member sign-in"}</a></li>
            <li><a href={publicLink("register", teamPage)}>{id ? "Pendaftaran anggota" : "Member registration"}</a></li>
            <li><a href={KIT_URL}>AWS Builder Kit</a></li>
            <li><a href={publicLink("faq", teamPage)}>{t.nav.faq}</a></li>
          </FooterLinks>
        </div>

        <div className={styles.legal}>
          <p className={styles.copyright}>{t.footer.copyright}</p>
          <div className={styles.policies}>
            <button type="button" onClick={() => setLegalModal("privacy")}>{t.footer.privacy}</button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => setLegalModal("terms")}>{t.footer.terms}</button>
          </div>
          <button type="button" className={styles.top} onClick={scrollToTop}
            aria-label={t.footer.backToTop} title={t.footer.backToTop}>
            <ArrowUp size={19} aria-hidden="true" />
          </button>
          <div className={styles.social}>
            <ClubSocialLinks />
            {social.map(([key, name, Icon]) => (
              <a key={key} href={socialLinks[key]} target="_blank" rel="noopener noreferrer" aria-label={name}>
                <Icon className="size-5" />
              </a>
            ))}
          </div>
          <p className={styles.disclosure}>{t.footer.disclosure}</p>
        </div>
      </div>
      {legalModal && (
        <SiteDialog title={t.footer[legalModal]} close={() => setLegalModal(null)}>
          <div className={styles.dialog}>
            <div>
              <h2>{t.footer[legalModal]}</h2>
              <button type="button" aria-label={t.programs.closeBtn} onClick={() => setLegalModal(null)}>
                <X size={21} aria-hidden="true" />
              </button>
            </div>
            <p>{legalModal === "privacy" ? t.footer.privacyText : t.footer.termsText}</p>
            <a href={`mailto:${email}`}>{email}</a>
          </div>
        </SiteDialog>
      )}
    </footer>
  );
}
