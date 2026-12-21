export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "assign"
  | "approve"
  | "reject"
  | "export"
  | "publish"
  | "manage";

export type DashboardModule =
  | "overview"
  | "analytics"
  | "approvals"
  | "calendar"
  | "members"
  | "ktm_verification"
  | "committee"
  | "teams"
  | "attendance"
  | "builder_kit"
  | "tasks"
  | "projects"
  | "events"
  | "meetings"
  | "learning"
  | "proposals"
  | "finances"
  | "sponsorships"
  | "documents"
  | "certificates"
  | "reports"
  | "announcements"
  | "messages"
  | "emails"
  | "notifications"
  | "feedback"
  | "accounts"
  | "roles"
  | "audit_logs"
  | "security"
  | "settings";

export type RoleAccessLevel =
  | "super_admin"
  | "executive_management"
  | "administration_documentation"
  | "financial_management"
  | "project_innovation"
  | "technical_learning"
  | "membership_community"
  | "events_workshop"
  | "public_relations"
  | "media";

export type OperationalTeamId =
  | "executive"
  | "project_innovation"
  | "technical_learning"
  | "membership_community"
  | "events_workshop"
  | "public_relations"
  | "media";

export type AccountStatus = "pending_activation" | "active" | "suspended" | "archived";

export interface CommitteeAccount {
  id: string; // e.g., AWS-NPU-EXE-001
  fullName: string;
  position: string;
  teamId: OperationalTeamId;
  teamName: string;
  accessLevel: RoleAccessLevel;
  accessLabel: string;
  portraitUrl: string;
  posterUrl: string;
  email?: string; // Populated upon invitation/activation
  studyProgram?: string;
  nim?: string;
  phone?: string;
  status: AccountStatus;
  mfaEnabled: boolean;
  isCoordinator?: boolean;
  responsibilities: string[];
  permissions: Partial<Record<DashboardModule, PermissionAction[]>>;
  lastLoginAt?: string;
  createdAt: string;
}

export type MemberVerificationStatus = "pending" | "approved" | "rejected" | "resubmit_required";
export type MembershipStatus = "pending" | "active" | "rejected" | "resubmit_required" | "suspended";
export type BuilderKitStatus = "not_eligible" | "eligible" | "invited" | "registered" | "collected";

export interface ClubMemberRecord {
  id: string;
  registrationNumber: string;
  fullName: string;
  nim: string;
  email: string; // @nusaputra.ac.id
  country: string;
  phone: string;
  faculty: string;
  studyProgram: string;
  ktmUrl?: string;
  ktmVerification: MemberVerificationStatus;
  ktmNotes?: string;
  membershipStatus: MembershipStatus;
  builderKitStatus: BuilderKitStatus;
  registeredAt: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export type TaskStatus =
  | "assigned"
  | "in_progress"
  | "under_review"
  | "revision_required"
  | "completed"
  | "cancelled";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface TaskChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface EnterpriseTask {
  id: string;
  title: string;
  description: string;
  assignedMemberIds: string[];
  assignedTeamId: OperationalTeamId;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
  startDate: string;
  deadline: string;
  requiresApproval: boolean;
  attachmentUrl?: string;
  checklist: TaskChecklistItem[];
  comments: TaskComment[];
  createdBy: string;
  createdAt: string;
}

export type ApprovalType =
  | "registration"
  | "ktm_verification"
  | "task_submission"
  | "event_proposal"
  | "project_proposal"
  | "budget_request"
  | "reimbursement"
  | "meeting_minutes"
  | "official_letter"
  | "social_design"
  | "announcement"
  | "certificate"
  | "sponsorship"
  | "deadline_extension";

export type ApprovalDecision = "pending" | "approved" | "rejected" | "revision_required";

export interface ApprovalItem {
  eventId?: string;
  taskId?: string;
  id: string;
  type: ApprovalType;
  title: string;
  description: string;
  submittedById: string;
  submittedByName: string;
  teamId: OperationalTeamId;
  decision: ApprovalDecision;
  reviewerId?: string;
  reviewerComment?: string;
  attachmentUrl?: string;
  history: Array<{ action: string; actor: string; timestamp: string; note?: string }>;
  createdAt: string;
  updatedAt: string;
}

export type EventLifecycleStatus =
  | "draft"
  | "submitted"
  | "rejected"
  | "revision_required"
  | "reviewed"
  | "approved"
  | "published"
  | "completed"
  | "archived";

export interface EnterpriseEvent {
  registrationUrl?: string;
  publicVenue?: string;
  feeIDR?: number;
  publishedAt?: string;
  id: string;
  title: string;
  description: string;
  category: "Workshop" | "Tech Talk" | "Hackathon" | "Study Jam" | "Community";
  mode: "Online" | "In-Person" | "Hybrid";
  venue: string;
  startDate: string;
  endDate: string;
  speakerName: string;
  budgetIDR: number;
  organizingTeamId: OperationalTeamId;
  status: EventLifecycleStatus;
  attendeeCount: number;
  createdBy: string;
}

export interface MeetingRecord {
  id: string;
  title: string;
  teamId: OperationalTeamId | "all";
  dateISO: string;
  mode: "Online" | "In-Person" | "Hybrid";
  locationOrLink: string;
  agenda: string;
  minutes?: string;
  minutesApproved?: boolean;
  attendeeIds: string[];
  createdBy: string;
}

export type FinanceType = "income" | "expense";
export type FinanceWorkflowStatus =
  | "submitted"
  | "treasurer_reviewed"
  | "president_approved"
  | "completed"
  | "rejected";

export interface FinanceRecord {
  id: string;
  title: string;
  type: FinanceType;
  category: "Event Budget" | "Division Budget" | "Sponsorship" | "Reimbursement" | "Operations";
  amountIDR: number;
  teamId: OperationalTeamId;
  requestedById: string;
  requestedByName: string;
  reviewedByTreasurerId?: string;
  approvedByPresidentId?: string;
  status: FinanceWorkflowStatus;
  receiptUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  folder:
    | "Official Letters"
    | "Event Proposals"
    | "Meeting Minutes"
    | "Financial Documents"
    | "Project Reports"
    | "Appointment Letters"
    | "Creative Assets";
  fileType: string;
  fileUrl: string;
  uploadedById: string;
  uploadedByName: string;
  version: string;
  createdAt: string;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  recipientName: string;
  recipientEmail?: string;
  title: string;
  eventOrTrack: string;
  issuedAt: string;
  revoked: boolean;
}

export interface BuilderKitDistribution {
  id: string;
  memberId: string;
  memberName: string;
  registrationNumber: string;
  status: BuilderKitStatus;
  invitedAt?: string;
  registeredAt?: string;
  adjustedStock?: boolean;
  collectedAt?: string;
  verifiedBy?: string;
}

export interface InternalMessage {
  id: string;
  channelId: string; // "executive" | teamId | "dm:<id1>:<id2>"
  senderId: string;
  senderName: string;
  senderPortrait: string;
  text: string;
  attachmentUrl?: string;
  readBy: string[];
  createdAt: string;
}

export interface EnterpriseAnnouncement {
  id: string;
  title: string;
  body: string;
  audience: "all_committee" | OperationalTeamId;
  authorName: string;
  pinned: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string; // "all" or committee id
  title: string;
  message: string;
  category: "task" | "approval" | "event" | "finance" | "announcement" | "security";
  read: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  target: string;
  details?: string;
  timestamp: string;
}

export interface EnterpriseState {
  committee: CommitteeAccount[];
  members: ClubMemberRecord[];
  tasks: EnterpriseTask[];
  approvals: ApprovalItem[];
  events: EnterpriseEvent[];
  meetings: MeetingRecord[];
  finances: FinanceRecord[];
  documents: DocumentRecord[];
  certificates: CertificateRecord[];
  builderKitInventory: number;
  kitDistributions: BuilderKitDistribution[];
  kitRoster?: (Pick<ClubMemberRecord,"id"|"fullName"|"registrationNumber"|"builderKitStatus">&{own?:boolean})[];
  kitFormUrl?: string;
  messages: InternalMessage[];
  announcements: EnterpriseAnnouncement[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  googleAppsScriptUrl: string;
  googleSheetsConnected: boolean;
}
