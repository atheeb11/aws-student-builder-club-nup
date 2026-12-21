import { KIT_URL } from "./constants";

// Early emails shared the same /member link for kit invitations and membership
// notices. Explicit dashboard links must always remain reachable from the kit.
export const legacyMemberURL = "/member";
export const legacySignIn = KIT_URL + "?from=member";
export const committeeSignIn = "/login?portal=committee";
export function dashboardURL(role: "admin" | "committee" | "member") {
  return role === "member" ? "/member?view=dashboard" : "/" + role;
}

type Membership = {
  membershipStatus: string;
  ktmVerification: string;
  builderKitStatus: string;
};
export function hasKitAccess(member?: Membership) {
  return member?.membershipStatus === "active" &&
    member.ktmVerification === "approved" &&
    ["invited", "registered", "collected"].includes(member.builderKitStatus);
}

// Never accept a redirect URL from a request. Only allow known portal destinations.
export function signInDestination(person: {role: "admin" | "committee" | "member"; member?: Membership}, intent?: string) {
  if (intent === "kit" || (intent === "legacy-member" && hasKitAccess(person.member))) return KIT_URL;
  if (intent === "member" || intent === "legacy-member") return dashboardURL("member");
  if (intent === "committee" && person.role === "member") return committeeSignIn;
  return dashboardURL(person.role);
}
