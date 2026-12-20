import Image from "next/image";
import type { TeamMember } from "@/types/club";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";

export function Portrait({ member }: { member: TeamMember }) {
  if (!member.photoUrl) {
    return (
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[#071426] text-3xl font-bold text-[#ff9900]">
        {member.fullName.split(" ").map(word => word[0]).slice(0, 2).join("")}
      </span>
    );
  }

  // The original team posters include text. Use the club's matching portrait crops.
  return (
    <Image
      src={member.photoUrl.replace("/images/team/", "/images/portraits/")}
      alt={member.fullName}
      fill
      unoptimized
      className="object-cover object-top"
    />
  );
}

export function ProfileLinks({ member }: { member: TeamMember }) {
  if (!member.linkedinUrl && !member.githubUrl) return null;
  return (
    <div className="mt-3 flex gap-2">
      {member.linkedinUrl && (
        <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer"
          aria-label={member.fullName + " LinkedIn"} className="rounded border border-current p-2">
          <LinkedInIcon className="size-4" />
        </a>
      )}
      {member.githubUrl && (
        <a href={member.githubUrl} target="_blank" rel="noopener noreferrer"
          aria-label={member.fullName + " GitHub"} className="rounded border border-current p-2">
          <GitHubIcon className="size-4" />
        </a>
      )}
    </div>
  );
}
