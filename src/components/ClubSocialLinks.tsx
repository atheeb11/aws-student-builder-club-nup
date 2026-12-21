import { useLanguage } from "@/context/LanguageContext";
import { InstagramIcon } from "./BrandIcons";

export const WHATSAPP = "https://chat.whatsapp.com/Hh46Jiq6aev0Fxjg1B9nPW";
const INSTAGRAM = "https://www.instagram.com/awsbuilders_nusaputra?fqnt=aHg3bTJkN3JpY2I4";

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.1 17.4a9.6 9.6 0 1 1 3.4 3L2.4 22l1.7-4.6Z"
        stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8 6.9c-.9.5-1.5 1.6-1.3 3 .4 2.7 4.5 7 8.2 7.5 1.6.2 3.2-1 3.2-2.6 0-.3-.1-.5-.4-.6l-2.6-1.3c-.3-.1-.5 0-.7.2l-1.1 1.4a8 8 0 0 1-3.9-3.4l1-1.2c.2-.2.2-.5.1-.7l-1-2.2c-.2-.4-1-.4-1.5-.1Z" fill="currentColor"/>
    </svg>
  );
}

export function ClubSocialLinks() {
  const { language } = useLanguage();
  return (
    <>
      <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon />
        <span>{language === "id" ? "Grup WhatsApp" : "WhatsApp group"}</span>
      </a>
      <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
        <InstagramIcon className="size-[19px]" />
        <span>Instagram</span>
      </a>
    </>
  );
}
