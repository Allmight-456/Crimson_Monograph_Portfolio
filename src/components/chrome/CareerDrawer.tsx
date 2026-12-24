"use client";

import { ArrowUpRight } from "lucide-react";
import { ArchButton } from "@/components/ui/ArchButton";
import { CAREER_LEDGER, CERTIFICATIONS, SITE_META } from "@/content/facts";
import { Sheet } from "./Sheet";

type CareerDrawerProps = {
  open: boolean;
  onClose: () => void;
  onPanelEnter?: () => void;
  onPanelLeave?: () => void;
};

const ACRONYMS = new Set(["MCP", "RCA", "AI"]);

/** "MCP RCA HARNESS — Built…" is stored as a rubric; set it as a phrase instead of shouting it. */
function splitRubric(bullet: string) {
  const at = bullet.indexOf(" — ");
  if (at === -1) return { lead: "", body: bullet };
  const words = bullet.slice(0, at).split(" ").map((w) => (ACRONYMS.has(w) ? w : w.toLowerCase()));
  const lead = words.join(" ");
  return { lead: lead[0].toUpperCase() + lead.slice(1), body: bullet.slice(at + 3) };
}

export function CareerDrawer(props: CareerDrawerProps) {
  const jobs = CAREER_LEDGER.filter((r) => !r.timelineOnly);
  const earlier = CAREER_LEDGER.filter((r) => r.timelineOnly);
  return (
    <Sheet {...props} label="Roles and credentials" from="right">
      <header className="bg-scarlet px-5 pt-12 pb-7 text-ivory sm:px-10">
        <h2 className="film-title text-[clamp(4.2rem,8.6vw,8.5rem)] max-sm:text-[18vw]">
          Work, <em>so far.</em>
        </h2>
        <p className="mt-6 text-[15px] text-ivory/90">
          {SITE_META.positioning}. {SITE_META.location.split(" · ")[0]}.
        </p>
      </header>

      <div className="px-5 sm:px-10">
        {jobs.map((job) => (
          <article key={job.id} className="border-b border-crimson/30 py-9">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
              <h3 className="font-serif text-[2.4rem] leading-none font-bold sm:text-5xl">{job.employer}</h3>
              <p className="text-sm text-crimson">{job.period}</p>
            </div>
            <p className="mt-2 text-[15px] text-ink/75">
              {job.title}, {job.location}
            </p>
            {job.hook && (
              <p className="mt-5 max-w-[46ch] font-serif text-[1.55rem] leading-[1.2] font-semibold text-crimson italic">{job.hook}</p>
            )}
            <ul className="mt-6 divide-y divide-ink/15 border-t border-ink/15">
              {job.bullets.map((bullet) => {
                const { lead, body } = splitRubric(bullet);
                return (
                  <li key={bullet} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <span className="font-serif text-[1.3rem] leading-tight font-bold">{lead}</span>
                    <span className="text-[15px] leading-relaxed text-ink/85">{body}</span>
                  </li>
                );
              })}
            </ul>
            {job.domains && <p className="mt-2 text-sm text-ink/70">{job.domains.join(" · ")}</p>}
          </article>
        ))}

        <section className="grid gap-10 py-9 sm:grid-cols-2">
          <div>
            <h3 className="font-serif text-[1.9rem] leading-none font-semibold text-crimson italic">Before that</h3>
            <ul className="mt-5 space-y-5">
              {earlier.map((row) => (
                <li key={row.id}>
                  <p className="font-serif text-xl leading-tight font-bold">{row.employer}</p>
                  <p className="mt-1 text-sm text-ink/75">
                    {row.title}, {row.period}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-serif text-[1.9rem] leading-none font-semibold text-crimson italic">Certified</h3>
            <ul className="mt-5 space-y-5">
              {CERTIFICATIONS.map((c) => (
                <li key={c.id}>
                  <a href={c.verifyUrl} target="_blank" rel="noreferrer" className="group block">
                    <span className="font-serif text-xl leading-tight font-bold transition-colors group-hover:text-vermilion">
                      {c.name}
                      <ArrowUpRight className="ml-1 inline h-4 w-4 text-crimson" strokeWidth={1.5} />
                    </span>
                    <span className="mt-1 block text-sm text-ink/75">
                      {c.issuer}, {c.date}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <footer className="flex flex-wrap gap-2.5 bg-ink px-5 py-6 sm:px-10">
        <ArchButton href={SITE_META.links.email} variant="crimson" size="md">
          <span>Write to me</span>
        </ArchButton>
        {([["GitHub", "github"], ["LinkedIn", "linkedin"], ["X", "x"]] as const).map(([name, key]) => (
          <ArchButton key={key} href={SITE_META.links[key]} target="_blank" rel="noreferrer" variant="ghost" size="md">
            <span>{name}</span>
            <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
          </ArchButton>
        ))}
      </footer>
    </Sheet>
  );
}
