import type { TeamPosition } from "@/types/club";
import type { OperationalTeamId } from "@/types/enterprise";

// The public directory and the officer cards use the same identity and photo.
// The numeric asset IDs follow the club's image collection, not the ZIP filenames.
const groups = {
  project_innovation: {
    prefix: "PI",
    teamName: "Project & Innovation Team",
    position: "Technical Division",
    accessLabel: "Project & Innovation",
  },
  events_workshop: {
    prefix: "EW",
    teamName: "Events & Workshop Team",
    position: "Event Management Division",
    accessLabel: "Events & Workshop",
  },
  public_relations: {
    prefix: "PR",
    teamName: "Public Relation & Communication Team",
    position: "Public Relations Division",
    accessLabel: "Public Relations & Communication",
  },
} as const satisfies Partial<Record<OperationalTeamId, {
  prefix: string; teamName: string; position: TeamPosition; accessLabel: string;
}>>;

function profile(teamId: keyof typeof groups, number: number, fullName: string,
                 photo: number, en: string, id: string) {
  const { prefix, ...division } = groups[teamId];
  return {
    ...division, teamId, fullName,
    id: `AWS-NPU-${prefix}-${String(number).padStart(3, "0")}`,
    portraitUrl: `/images/portraits/${photo}.jpg`,
    posterUrl: `/images/team/${photo}.jpg`,
    bio: { en, id },
  };
}

export const DIVISION_MEMBERS = [
  profile("project_innovation", 3, "Syifa Nurul Afifah", 16,
    "Works with the team on student projects and prototypes.",
    "Berkolaborasi dengan tim dalam proyek mahasiswa dan pembuatan prototipe."),
  profile("project_innovation", 4, "Mohammad Rifki Indriawan", 17,
    "Helps student teams turn ideas into working demos.",
    "Membantu tim mahasiswa mengembangkan ide menjadi demo yang bisa dicoba."),
  profile("events_workshop", 2, "Pahmi", 18,
    "Helps organize club events and hands-on workshops.",
    "Membantu menyiapkan acara klub dan lokakarya praktik."),
  profile("public_relations", 2, "Putra Agustian", 19,
    "Helps share club news with students across campus.",
    "Membantu menyampaikan kabar klub kepada mahasiswa di kampus."),
  profile("public_relations", 3, "Januar Raya Abimanyu", 20,
    "Supports outreach to campus groups and community partners.",
    "Membantu menjalin komunikasi dengan organisasi kampus dan mitra komunitas."),
];
