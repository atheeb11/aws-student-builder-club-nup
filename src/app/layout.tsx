import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ClubDataProvider } from "@/context/ClubDataContext";

export const metadata: Metadata = {
  title: "AWS Student Builder Club | Nusa Putra University",
  description:
    "Join the AWS Student Builder Club at Nusa Putra University in Sukabumi. Find cloud workshops, student projects, membership registration and the Builder Kit form.",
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
      "Explore AWS workshops and student projects at Nusa Putra University in Sukabumi. Register for the club or open your Builder Kit invitation.",
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    siteName: "AWS Student Builder Club — Nusa Putra University",
  },
  twitter: {
    card: "summary_large_image",
    title: "AWS Student Builder Club | Nusa Putra University",
    description:
      "Find AWS workshops, student projects and membership information at Nusa Putra University in Sukabumi.",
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
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-[#030B17] text-white selection:bg-[#FF9900] selection:text-[#030B17]">
        <LanguageProvider>
          <ClubDataProvider>
            {children}
          </ClubDataProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
