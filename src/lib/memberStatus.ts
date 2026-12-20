import type { MemberVerificationStatus, MembershipStatus } from "@/types/enterprise";

// One source of truth for the review status returned to staff and students.
// Suspension is controlled separately and always takes priority.
export const membershipForReview: Record<MemberVerificationStatus, Exclude<MembershipStatus, "suspended">> = {
  pending: "pending",
  approved: "active",
  rejected: "rejected",
  resubmit_required: "resubmit_required",
};

export const reviewLabels: Record<MemberVerificationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  resubmit_required: "Resubmission required",
};
