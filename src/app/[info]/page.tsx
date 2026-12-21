import { ClubInformation } from "@/components/ClubInformation";

const pages = { join: "Member registration", privacy: "Privacy policy", terms: "Terms and conditions" };
type Props = { params: Promise<{ info: keyof typeof pages }> };

export function generateStaticParams() {
  return Object.keys(pages).map(info => ({ info }));
}

export async function generateMetadata({ params }: Props) {
  return { title: pages[(await params).info] + " | AWS Student Builder Club, Nusa Putra University" };
}

export default async function Page({ params }: Props) {
  return <ClubInformation info={(await params).info} />;
}
