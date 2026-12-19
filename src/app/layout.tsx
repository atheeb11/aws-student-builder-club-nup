import type { Metadata } from "next";
import { Inter, DM_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ClubDataProvider } from "@/context/ClubDataContext";
import { EnterpriseProvider } from "@/context/EnterpriseContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AWS Student Builder Club | Nusa Putra University",
  description:
    "Official community platform for the AWS Student Builder Club at Nusa Putra University, Sukabumi, Indonesia. Learn cloud computing, artificial intelligence, build real-world projects, and connect with student innovators.",
  keywords: [
    "AWS Student Builder Club",
    "Nusa Putra University",
    "Cloud Computing Indonesia",
    "AWS Sukabumi",
    "AWS Skill Builder",
    "Student Tech Community",
  ],
  openGraph: {
    title: "AWS Student Builder Club | Nusa Putra University",
    description:
      "Learn Cloud. Build Together. Shape the Future. Student-led AWS technology community at Nusa Putra University, Sukabumi.",
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    siteName: "AWS Student Builder Club — Nusa Putra University",
  },
  twitter: {
    card: "summary_large_image",
    title: "AWS Student Builder Club | Nusa Putra University",
    description:
      "Learn Cloud. Build Together. Shape the Future. Student-led AWS technology community at Nusa Putra University.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#030B17] text-white selection:bg-[#FF9900] selection:text-[#030B17]">
        <LanguageProvider>
          <ClubDataProvider>
            <EnterpriseProvider>{children}</EnterpriseProvider>
          </ClubDataProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
