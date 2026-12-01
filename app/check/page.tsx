import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { isCheckAuthorized } from "../../lib/check-auth";

export const dynamic = "force-dynamic";

type CountResponse = {
  data?: {
    pageviews?: number;
    visitors?: number;
  };
};

type AggregateRow = {
  timestamp?: string;
  route?: string;
  pageviews?: number;
  visitors?: number;
};

type AggregateResponse = {
  data?: AggregateRow[];
};

type AnalyticsData = {
  totalPageviews: number;
  totalVisitors: number;
  daily: AggregateRow[];
  routes: AggregateRow[];
  since: string;
  until: string;
};

function dateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function getAnalytics(): Promise<AnalyticsData> {
  const token = process.env.VERCEL_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!token || !projectId) {
    throw new Error("Missing Vercel analytics configuration.");
  }
  const apiToken: string = token;
  const apiProjectId: string = projectId;

  const today = new Date();
  const sinceDate = new Date(today);
  sinceDate.setUTCDate(sinceDate.getUTCDate() - 6);
  const since = dateString(sinceDate);
  const until = dateString(today);

  async function query<T>(endpoint: string, values: Record<string, string>) {
    const params = new URLSearchParams(values);
    params.set("projectId", apiProjectId);
    if (teamId) params.set("teamId", teamId);

    const response = await fetch(
      `https://api.vercel.com/v1/query/web-analytics/visits/${endpoint}?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${apiToken}` },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`Vercel Analytics API returned ${response.status}.`);
    }

    return (await response.json()) as T;
  }

  const [homeCount, dailyTraffic, topRoutes] = await Promise.all([
    query<CountResponse>("count", {}),
    query<AggregateResponse>("aggregate", {
      since,
      until,
      by: "day",
    }),
    query<AggregateResponse>("aggregate", {
      since,
      until,
      by: "route",
      limit: "8",
    }),
  ]);

  return {
    totalPageviews: homeCount.data?.pageviews ?? 0,
    totalVisitors: homeCount.data?.visitors ?? 0,
    daily: dailyTraffic.data ?? [],
    routes: topRoutes.data ?? [],
    since,
    until,
  };
}

function formatDay(value?: string): string {
  if (!value) return "Unknown day";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <p className="text-sm text-black/55">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-black">
        {value.toLocaleString("en-IN")}
      </p>
      <p className="mt-2 text-xs text-black/45">{detail}</p>
    </div>
  );
}

export default async function CheckPage() {
  const requestHeaders = await headers();
  if (!isCheckAuthorized(requestHeaders.get("authorization"))) {
    notFound();
  }

  const configured = Boolean(
    process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID,
  );

  let analytics: AnalyticsData | null = null;
  let hasError = false;

  if (configured) {
    try {
      analytics = await getAnalytics();
    } catch (error) {
      console.error("Unable to load Vercel Web Analytics:", error);
      hasError = true;
    }
  }

  const maxDailyViews = Math.max(
    1,
    ...(analytics?.daily.map((day) => day.pageviews ?? 0) ?? []),
  );

  return (
    <main className="min-h-screen bg-[#f6f6f3] px-5 py-10 text-[#171717] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="text-sm text-black/55 underline-offset-4 hover:text-black hover:underline"
        >
          ← Back to portfolio
        </Link>

        <header className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">
              Private dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Website visits
            </h1>
            <p className="mt-2 text-sm text-black/55">
              Page views and visitor trends for your portfolio.
            </p>
          </div>
          <Link
            href="/check"
            className="rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Refresh data
          </Link>
        </header>

        {!configured && (
          <section className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-50 p-5 text-sm text-amber-950">
            Add <code>VERCEL_TOKEN</code> and <code>VERCEL_PROJECT_ID</code> to
            the Vercel project environment variables. For a team-owned project,
            also add <code>VERCEL_TEAM_ID</code>. Then redeploy.
          </section>
        )}

        {hasError && (
          <section className="mt-8 rounded-2xl border border-red-500/25 bg-red-50 p-5 text-sm text-red-900">
            Analytics could not be loaded. Check that Web Analytics is enabled,
            the Vercel token can read this project, and the project and team IDs
            are correct.
          </section>
        )}

        {analytics && (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              <StatCard
                label="Site page views"
                value={analytics.totalPageviews}
                detail="All recorded page views"
              />
              <StatCard
                label="Site visitors"
                value={analytics.totalVisitors}
                detail="Recorded visitors across your site"
              />
              <StatCard
                label="Page views, last 7 days"
                value={analytics.daily.reduce(
                  (total, day) => total + (day.pageviews ?? 0),
                  0,
                )}
                detail={`${formatDate(analytics.since)} – ${formatDate(analytics.until)}`}
              />
            </section>

            <section className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-semibold">Site page views by day</h2>
                  <span className="text-xs text-black/45">Last 7 days · UTC data</span>
                </div>
                <div className="mt-6 space-y-4">
                  {analytics.daily.length === 0 ? (
                    <p className="text-sm text-black/50">No visit data yet.</p>
                  ) : (
                    analytics.daily.map((day) => {
                      const views = day.pageviews ?? 0;
                      const width = Math.max(
                        views === 0 ? 0 : 4,
                        Math.round((views / maxDailyViews) * 100),
                      );

                      return (
                        <div
                          key={day.timestamp}
                          className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 text-sm"
                        >
                          <span className="text-black/55">{formatDay(day.timestamp)}</span>
                          <div className="h-2 overflow-hidden rounded-full bg-black/5">
                            <div
                              className="h-full rounded-full bg-[#5E6AD2]"
                              style={{ width: `${width}%` }}
                            />
                          </div>
                          <span className="text-right tabular-nums">{views}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <h2 className="font-semibold">Most visited routes</h2>
                <p className="mt-1 text-xs text-black/45">Last 7 days</p>
                <ol className="mt-5 space-y-3">
                  {analytics.routes.length === 0 ? (
                    <li className="text-sm text-black/50">No visit data yet.</li>
                  ) : (
                    analytics.routes.map((route, index) => (
                      <li
                        key={route.route ?? index}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="min-w-0 truncate text-black/65">
                          {route.route ?? "Unknown route"}
                        </span>
                        <span className="shrink-0 font-medium tabular-nums">
                          {(route.pageviews ?? 0).toLocaleString("en-IN")}
                        </span>
                      </li>
                    ))
                  )}
                </ol>
              </div>
            </section>

            <p className="mt-5 text-xs leading-5 text-black/45">
              Vercel Web Analytics provides aggregated, privacy-friendly
              statistics. Daily buckets show the date of traffic, not the
              identity or exact timestamp of an individual visitor.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
