import type {CommitteeAccount} from "../types/enterprise";

export type Card = {
  kind: "committee" | "member";
  name: string;
  number: string;
  title: string;
  team: string;
  portrait?: string;
};

export function officerCard(account:CommitteeAccount):Card {
  const {fullName, id, position, teamName, isCoordinator, portraitUrl} = account;
  return {
    kind:"committee", name:fullName, number:id,
    title:position!==teamName ? position : isCoordinator ? "Team Coordinator" : "Committee Member",
    team:teamName,
    portrait:/^\/images\/portraits\/(?:[1-9]|1\d|20)\.jpg$/.test(portraitUrl) ? portraitUrl : undefined
  };
}

export function studentCard(name:string, number:string):Card {
  return {kind:"member", name, number, title:"Club Member", team:"Student Membership"};
}
