import { Check } from "lucide-react";
import { StarMedallion } from "@/components/quran/StarMedallion";
import { useLanguage } from "@/hooks/useLanguage";
import type { PublicMember } from "@/types/membership";
import { formatDhakaDate } from "@/utils/format";

export function PublicMemberCard({ member }: { member: PublicMember }) {
  const { t, language } = useLanguage();
  const m = t.members;
  return (
    <article className="flex h-full w-full items-start gap-4 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 transition-shadow duration-200 hover:shadow-lift sm:p-6">
      <StarMedallion><Check aria-hidden strokeWidth={3} className="h-5 w-5 text-gold" /></StarMedallion>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-xl font-semibold leading-snug text-forest wrap-anywhere">{member.name}</h3>
        <p className="mt-1 font-semibold tabular-nums text-gold-deep">{member.membershipId}</p>
        <p className="mt-3 text-sm text-ink/75">{m.type}</p>
        <p className="text-sm text-ink/75">{m.since.replace("{date}", formatDhakaDate(member.memberSince, language))}</p>
      </div>
    </article>
  );
}
