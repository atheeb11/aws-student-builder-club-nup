export type Language = "en" | "id";

export type ProgramDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface ProgramItem {
  id: string;
  slug: string;
  title: { en: string; id: string };
  shortDescription: { en: string; id: string };
  fullDescription: { en: string; id: string };
  difficulty: ProgramDifficulty | "All Levels";
  accentColor: string;
  serviceTag: string;
  awsServices: string[];
  outcomes: { en: string[]; id: string[] };
  duration: { en: string; id: string };
}

export interface CommunityMetric {
  id: string;
  key: "members" | "workshops" | "events" | "projects" | "achievements";
  label: { en: string; id: string };
  value: number;
  suffix?: string;
  verified: boolean;
}

export type EventCategory = "Workshop" | "Tech Talk" | "Hackathon" | "Study Jam" | "Community";

export interface ClubEvent {
  id: string;
  title: { en: string; id: string };
  description: { en: string; id: string };
  category: EventCategory;
  dateISO: string; // e.g., 2026-05-15T09:00:00+07:00
  endDateISO?: string;
  locationType: "Online" | "In-Person" | "Hybrid";
  locationName: string;
  speakerName: string;
  speakerRole: string;
  registrationUrl: string;
  featured: boolean;
  published: boolean;
}

export type ProjectCategory =
  | "Cloud Computing"
  | "Data Science"
  | "Web Applications"
  | "Mobile Applications"
  | "Internet of Things"
  | "Social Impact";

export interface StudentProject {
  id: string;
  title: string;
  description: { en: string; id: string };
  category: ProjectCategory;
  thumbnailUrl?: string;
  teamMembers: string[];
  awsServices: string[];
  techStack: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  published: boolean;
}

export type TeamPosition =
  | "President"
  | "Vice President"
  | "Secretary"
  | "Treasurer"
  | "Technical Division"
  | "Event Management Division"
  | "Creative and Media Division"
  | "Public Relations Division"
  | "Community Development Division";

export interface TeamMember {
  id: string;
  fullName: string;
  position: TeamPosition;
  roleLabel?: string;
  studyProgram: string;
  photoUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  bio: { en: string; id: string };
  featured?: boolean;
  order: number;
}

export interface LearningResource {
  id: string;
  title: string;
  description: { en: string; id: string };
  url: string;
  level: ProgramDifficulty | "All Levels";
  category: string;
  official: boolean;
}

export interface GalleryItem {
  id: string;
  title: { en: string; id: string };
  category:
    | "Club Activities"
    | "Workshops"
    | "Hackathons"
    | "Team Meetings"
    | "Community Events"
    | "Student Achievements";
  mediaType: "image" | "video";
  mediaUrl: string;
  dateLabel?: string;
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: { en: string; id: string };
  answer: { en: string; id: string };
  order: number;
}

export interface Announcement {
  id: string;
  title: { en: string; id: string };
  message: { en: string; id: string };
  active: boolean;
  createdAt: string;
}

export interface SiteSettings {
  aboutPhotoUrl?: string;
  vision: { en: string; id: string };
  mission: { en: string[]; id: string[] };
  contactEmail?: string;
  campusAddress: string;
  socialLinks: {
    instagram?: string;
    linkedin?: string;
    github?: string;
    youtube?: string;
  };
}

export interface CommitteeTask {
  id: string;
  title: string;
  division: TeamPosition;
  assignedTo: string;
  dueDate?: string;
  status: "todo" | "in_progress" | "done";
  createdBy: string;
}

export interface ClubDataState {
  metrics: CommunityMetric[];
  programs: ProgramItem[];
  events: ClubEvent[];
  projects: StudentProject[];
  team: TeamMember[];
  resources: LearningResource[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  announcements: Announcement[];
  committeeTasks: CommitteeTask[];
  settings: SiteSettings;
}
