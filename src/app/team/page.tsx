import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TeamDirectory } from "./TeamDirectory";

const title = "Our Team | AWS Student Builder Club | Nusa Putra University";
const description = "Meet the student leaders and division members who run AWS workshops, projects and membership activities at Nusa Putra University.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary", title, description },
};

export default function TeamPage() {
  return (
    <>
      <Navbar teamPage />
      <TeamDirectory />
      <Footer teamPage />
    </>
  );
}
