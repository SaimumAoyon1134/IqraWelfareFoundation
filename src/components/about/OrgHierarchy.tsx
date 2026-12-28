import { Badge, ErrorState, Reveal, RevealItem, RevealList, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { useOrganization } from "@/context/OrganizationContext";
import { MemberCard } from "./MemberCard";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import type { Member, MemberRole } from "@/types/content";

/** Officer tiers, top to bottom. */
const TIERS: MemberRole[][] = [
  ["chairman"],
  ["president", "vicePresident"],
  ["generalSecretary", "jointSecretary", "treasurer"],
];

const byRole = (members: Member[], role: MemberRole) => members.filter((m) => m.role === role);
const Connector = () => <div aria-hidden className="mx-auto h-12 w-px bg-gold" />;

export function OrgHierarchy() {
  const { t } = useLanguage();
  const o = t.org;
  const { members, loading, error, reload } = useOrganization();
  // Tiers nobody holds yet are skipped, so no connector leads to an empty row.
  const tiers = TIERS.filter((roles) => roles.some((r) => byRole(members, r).length > 0));
  const executive = byRole(members, "executiveMember");
  // The codes predate the labels: "generalMember" is the Advisory Council, "regularMember" is a General Member.
  const general = byRole(members, "generalMember");
  const honourable = byRole(members, "honourableMember");
  const regular = byRole(members, "regularMember");

  if (error) return <Section><ErrorState message={error} onRetry={reload} /></Section>;
  if (loading) return <Section><div role="status" aria-busy="true"><span className="sr-only">{t.common.loading}</span><SkeletonGrid count={4} columns="sm:grid-cols-2 lg:grid-cols-4" /></div></Section>;

  return (
    <>
      <Section labelledBy="leadership-title">
        <div className="flex flex-col items-center text-center">
          <SectionHeading id="leadership-title" align="center" title={o.leadershipTitle} />
          {o.note && <Badge tone="gold" className="mt-6">{o.note}</Badge>}
        </div>

        <div className="mt-12">
          {tiers.map((roles, i) => (
            <div key={roles.join()}>
              {i > 0 && <Connector />}
              <Reveal>
                <ul className="flex flex-wrap justify-center gap-6">
                  {roles.flatMap((r) => byRole(members, r)).map((m) => (
                    <li key={m.id} className={cn("w-full", roles[0] === "chairman" ? "max-w-3xl" : "max-w-xs")}>
                      <MemberCard member={m} wide={m.role === "chairman"} />
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="mist" labelledBy="executive-title">
        <SectionHeading id="executive-title" title={o.executiveTitle} />
        <RevealList className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {executive.map((m) => <RevealItem key={m.id}><MemberCard member={m} /></RevealItem>)}
        </RevealList>
      </Section>

      <Section tone="white" labelledBy="general-title">
        <SectionHeading id="general-title" title={o.generalTitle} />
        <RevealList className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {general.map((m) => <RevealItem key={m.id}><MemberCard member={m} /></RevealItem>)}
        </RevealList>
      </Section>

      {honourable.length > 0 && (
        <Section tone="mist" labelledBy="honourable-title">
          <SectionHeading id="honourable-title" title={o.honourableTitle} />
          <RevealList className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {honourable.map((m) => <RevealItem key={m.id}><MemberCard member={m} /></RevealItem>)}
          </RevealList>
        </Section>
      )}

      {regular.length > 0 && (
        <Section tone={honourable.length > 0 ? "white" : "mist"} labelledBy="regular-title">
          <SectionHeading id="regular-title" title={o.regularTitle} />
          <RevealList className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {regular.map((m) => <RevealItem key={m.id}><MemberCard member={m} /></RevealItem>)}
          </RevealList>
        </Section>
      )}
    </>
  );
}
