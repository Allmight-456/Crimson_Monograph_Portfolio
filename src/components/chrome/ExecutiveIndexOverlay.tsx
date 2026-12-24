"use client";

import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { ArchButton } from "@/components/ui/ArchButton";
import { ARCHIVE_VOLUMES, type CoverFace } from "@/content/archive";
import { CAREER_LEDGER, CERTIFICATIONS, LIVE_DEPLOYMENTS, SITE_META, TECH_STACK_GROUPS } from "@/content/facts";
import { Sheet } from "./Sheet";

type ExecutiveIndexOverlayProps = {
  open: boolean;
  onClose: () => void;
  onPanelEnter?: () => void;
  onPanelLeave?: () => void;
};

const SPINE_FACE: Record<CoverFace, string> = {
  poster: "var(--font-poster)",
  didone: "var(--font-didone)",
  garamond: "var(--font-cormorant)",
  blackletter: "var(--font-blackletter)",
  mincho: "var(--font-shippori)",
};
// Uneven heights, so the row reads as books and not as a chart
const HEIGHTS = [92, 100, 86, 96, 90, 98, 84, 94, 100, 88, 96, 90, 98];

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-t border-crimson/30 py-8 lg:grid-cols-[10rem_minmax(0,1fr)]">
      <h3 className="font-serif text-[1.7rem] leading-none font-semibold text-crimson italic">{title}</h3>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Everything on the site, on one sheet. */
export function ExecutiveIndexOverlay(props: ExecutiveIndexOverlayProps) {
  const jobs = CAREER_LEDGER.filter((r) => !r.timelineOnly);
  return (
    <Sheet {...props} label="The short version" from="bottom">
      <div className="grid min-h-full lg:grid-cols-[minmax(320px,34%)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-10 bg-scarlet px-5 pt-10 pb-8 text-ivory sm:px-10 lg:sticky lg:top-0 lg:h-[calc(100svh-3.5rem)]">
          <h2 className="film-title text-[clamp(4.6rem,9.4vw,10.5rem)] max-sm:text-[26vw]">
            In
            <br />
            <em>brief.</em>
          </h2>
          <div>
            <p className="max-w-[34ch] font-serif text-[1.45rem] leading-[1.25] font-semibold">{SITE_META.thesis}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <ArchButton href={SITE_META.links.email} variant="cream" size="md">
                <span>Write to me</span>
              </ArchButton>
              {(["github", "linkedin"] as const).map((key) => (
                <ArchButton key={key} href={SITE_META.links[key]} target="_blank" rel="noreferrer" variant="ghost" size="md">
                  <span>{key === "github" ? "GitHub" : "LinkedIn"}</span>
                  <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
                </ArchButton>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 pt-10 pb-12 sm:px-10 lg:pr-24">
          <ul aria-label="Repositories" className="flex h-[190px] items-end gap-[3px] border-b-[6px] border-crimson sm:h-[230px]">
            {ARCHIVE_VOLUMES.map((v, i) => (
              <li key={v.id} className={`min-w-0 flex-1 ${i < 4 ? "max-sm:hidden" : ""}`} style={{ height: `${HEIGHTS[i % HEIGHTS.length]}%` }}>
                <a
                  href={v.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  title={`${v.title}: ${v.headline}`}
                  className="flex h-full items-center justify-center overflow-hidden transition-transform duration-300 hover:-translate-y-3 focus-visible:-translate-y-3"
                  style={{
                    backgroundColor: v.cover.paper,
                    color: v.cover.ink,
                    backgroundImage: "linear-gradient(90deg, rgba(20,8,6,.34), rgba(255,240,220,.12) 24%, transparent 60%, rgba(20,8,6,.3))",
                  }}
                >
                  <span
                    className="text-[clamp(0.95rem,1.35vw,1.5rem)] leading-none whitespace-nowrap [writing-mode:vertical-rl]"
                    style={{ fontFamily: SPINE_FACE[v.cover.face], fontWeight: v.cover.face === "poster" ? 400 : 700 }}
                  >
                    {v.cover.spine}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 mb-10 text-sm text-ink/75">
            {ARCHIVE_VOLUMES.length} repositories. Each spine opens its source.
          </p>

          <Part title="Roles">
            <ul className="space-y-6">
              {jobs.map((job) => (
                <li key={job.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <p className="font-serif text-[1.6rem] leading-tight font-bold">{job.employer}</p>
                  <p className="text-sm text-crimson sm:pt-2">{job.period}</p>
                  <p className="text-[15px] leading-relaxed text-ink/80 sm:col-span-2">
                    {job.title}
                    {job.hook ? `. ${job.hook}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </Part>

          <Part title="Live">
            <ul className="divide-y divide-ink/15">
              {LIVE_DEPLOYMENTS.map((d) => (
                <li key={d.id}>
                  <a href={d.liveUrl} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between gap-6 py-3 first:pt-0">
                    <span className="min-w-0">
                      <span className="font-serif text-[1.45rem] leading-tight font-bold transition-colors group-hover:text-vermilion">{d.name}</span>
                      <span className="block text-sm text-ink/75">{d.tagline}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-crimson transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" strokeWidth={1.5} />
                  </a>
                </li>
              ))}
            </ul>
          </Part>

          <Part title="Tools">
            <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
              {TECH_STACK_GROUPS.map((group) => (
                <div key={group.id}>
                  <dt className="font-serif text-lg font-bold">{group.shortLabel}</dt>
                  <dd className="text-sm leading-relaxed text-ink/80">{group.items.map((i) => i.name).join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part title="Certified">
            <ul className="space-y-3">
              {CERTIFICATIONS.map((c) => (
                <li key={c.id}>
                  <a href={c.verifyUrl} target="_blank" rel="noreferrer" className="group">
                    <span className="font-serif text-xl font-bold transition-colors group-hover:text-vermilion">{c.name}</span>
                    <span className="block text-sm text-ink/75">
                      {c.issuer}, {c.date}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Part>
        </div>
      </div>
    </Sheet>
  );
}
