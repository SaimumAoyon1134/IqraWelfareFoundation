import type { Member, MemberRole } from "@/types/content";

const m = (id: string, role: MemberRole): Member => ({ id, role, name: null, bio: null, photo: null });

/**
 * PLACEHOLDER organizational body. No real names or positions are invented.
 * To fill in a member: set `name`, `bio` (both languages), `photo` ("/images/members/x.webp") and optional `socials`.
 * To add executive or advisory council (generalMember) members, add more entries with the matching role.
 */
export const MEMBERS: Member[] = [
  m("m1", "chairman"),
  m("m2", "president"),
  m("m3", "vicePresident"),
  m("m4", "generalSecretary"),
  m("m5", "jointSecretary"),
  m("m6", "treasurer"),
  m("e1", "executiveMember"), m("e2", "executiveMember"), m("e3", "executiveMember"), m("e4", "executiveMember"),
  m("g1", "generalMember"), m("g2", "generalMember"), m("g3", "generalMember"), m("g4", "generalMember"),
];
