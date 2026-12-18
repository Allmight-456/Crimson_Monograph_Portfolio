import { NextResponse } from "next/server";
import { LIVE_DEPLOYMENTS } from "@/content/facts";

export const revalidate = 900;

export async function GET() {
  const checkedAt = new Date().toISOString();

  const results = await Promise.all(
    LIVE_DEPLOYMENTS.map(async (site) => {
      const start = Date.now();
      try {
        const res = await fetch(site.liveUrl, {
          method: "GET",
          redirect: "follow",
          signal: AbortSignal.timeout(4500),
        });
        await res.body?.cancel();
        return {
          id: site.id,
          liveUrl: site.liveUrl,
          ok: res.ok,
          status: res.status,
          latencyMs: Date.now() - start,
        };
      } catch {
        return {
          id: site.id,
          liveUrl: site.liveUrl,
          ok: false,
          status: 0,
          latencyMs: Date.now() - start,
        };
      }
    }),
  );

  return NextResponse.json(
    { checkedAt, deployments: results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      },
    },
  );
}
