import { PublicMemberCard } from "@/components/membership/PublicMemberCard";
import { Button, RevealItem, RevealList, Section, SectionHeading, Skeleton } from "@/components/common";
import { useAsync } from "@/hooks/useAsync";
import { useLanguage } from "@/hooks/useLanguage";
import { membershipService } from "@/services/membershipService";

/** People who joined and agreed to be named. Until there are some (or if they cannot be loaded) it is simply an invitation. */
export function MembersPreview() {
  const { t } = useLanguage();
  const m = t.home.members;
  const { data, loading } = useAsync(() => membershipService.members({ limit: 6 }), []);
  const members = data?.items ?? [];
  return (
    <Section tone="mist" labelledBy="members-title">
      <SectionHeading
        id="members-title" title={m.title} description={m.text}
        action={<div className="flex flex-wrap gap-3"><Button to="/membership">{t.membership.cta}</Button>{members.length > 0 && <Button to="/members" variant="outline">{m.viewAll}</Button>}</div>}
      />
      {loading ? (
        <ul aria-hidden className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">{[0, 1, 2].map((i) => <li key={i}><Skeleton className="h-36 w-full rounded-2xl" /></li>)}</ul>
      ) : members.length > 0 ? (
        <RevealList className={"mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3"}>
          {members.map((x) => <RevealItem key={x.membershipId} className="flex"><PublicMemberCard member={x} /></RevealItem>)}
        </RevealList>
      ) : null}
    </Section>
  );
}
