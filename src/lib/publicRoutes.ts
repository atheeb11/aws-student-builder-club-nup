// Public pages are exported independently. Keep the same section links in both menus.
export function publicLink(section: string, teamPage = false) {
  if (["team", "login", "privacy", "terms", "join"].includes(section)) return "/" + section;
  if (section === "home") return teamPage ? "/" : "#home";
  return (teamPage ? "/#" : "#") + section;
}
