import Link from "next/link";
import { notFound } from "next/navigation";
import articles from "@/data/articles";
import allMatches from "@/data/all-matches";
import madrid2016_17Matches from "@/data/matches/2016-17.json";
import madrid2017_18Matches from "@/data/matches/2017-18.json";
import seasonMatches from "@/data/matches/2011-12.json";
import ronaldo2012_13Matches from "@/data/matches/2012-13.json";
import madridLaDecimaMatches from "@/data/matches/2013-14.json";
import madrid2015_16Matches from "@/data/matches/2015-16.json";
import unitedCupMatches from "@/data/matches/2003-04.json";
import unitedUclMatches from "@/data/matches/2007-08.json";
import portugalEuro2004Matches from "@/data/matches/2003-04.json";
import portugalEuro2008Matches from "@/data/matches/2007-08.json";
import portugalEuro2012Matches from "@/data/matches/2011-12.json";
import portugalEuro2016Matches from "@/data/matches/2015-16.json";
import portugalEuro2020Matches from "@/data/matches/2020-21.json";
import portugalEuro2024Matches from "@/data/matches/2023-24.json";
const portugalEuroMatches = [
  ...portugalEuro2004Matches,
  ...portugalEuro2008Matches,
  ...portugalEuro2012Matches,
  ...portugalEuro2016Matches,
  ...portugalEuro2020Matches,
  ...portugalEuro2024Matches
];
import portugal202425Matches from "@/data/matches/2024-25.json";
import alNassr202526Matches from "@/data/matches/2025-26.json";
import juventus201819Matches from "@/data/matches/2018-19.json";
import juventus201920Matches from "@/data/matches/2019-20.json";
import unitedPremierLeagueMatches from "@/data/matches/2006-07.json";
import unitedPremierLeague200708Matches from "@/data/matches/2007-08.json";
import unitedPremierLeague200809Matches from "@/data/matches/2008-09.json";
import { getArticleBySlug, estimateReadingTime } from "@/lib/articles";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = getArticleBySlug(articles, slug);
  if (!article) return { title: "Article not found — The Ronaldo Archive" };
  return { title: `${article.title} — The Ronaldo Archive` };
}

const MATCH_STAT_GROUPS = [
  {
    title: "Shooting",
    fields: [["shots", "Shots"], ["shotsOnTarget", "On target"], ["xG", "xG"], ["freeKickAttempts", "FK attempts"]]
  },
  {
    title: "Creation",
    fields: [["keyPasses", "Key passes"], ["bigChancesCreated", "Big chances created"], ["xA", "xA"], ["accurateThroughballs", "Throughballs"]]
  },
  {
    title: "Other",
    fields: [["successfulDribbles", "Dribbles"], ["aerialDuelsWon", "Aerial duels won"]]
  }
];

function ArticleMatchLog({ date, team = "Real Madrid", competition = "La Liga" }) {
  const isRealMadridUclMatch = team === "Real Madrid" && competition === "UEFA Champions League";
  const is201516MadridUclMatch = isRealMadridUclMatch && date >= "2015-09-01" && date <= "2016-05-31";
  const is201617MadridUclMatch = isRealMadridUclMatch && date >= "2016-09-01" && date <= "2017-06-30";
  const is201718MadridUclMatch = isRealMadridUclMatch && date >= "2017-09-01" && date <= "2018-05-31";
  const is2017MadridMatch = team === "Real Madrid" && competition !== "UEFA Champions League" && date >= "2017-01-01" && date <= "2017-12-31";
  const is200708PremierLeague = team === "Manchester United" && competition === "Premier League" && date >= "2007-08-01" && date <= "2008-07-31";
  const is200809PremierLeague = team === "Manchester United" && competition === "Premier League" && date >= "2008-08-01" && date <= "2009-07-31";
  const isJuventus201819SerieA = team === "Juventus" && competition === "Serie A" && date >= "2018-08-01" && date <= "2019-07-31";
  const isJuventus201920SerieA = team === "Juventus" && competition === "Serie A" && date >= "2019-08-01" && date <= "2020-07-31";
  const matchSource = is201718MadridUclMatch
    ? madrid2017_18Matches
    : is201617MadridUclMatch
      ? madrid2016_17Matches
      : is201516MadridUclMatch
        ? madrid2015_16Matches
        : is2017MadridMatch
          ? date <= "2017-06-30" ? madrid2016_17Matches : madrid2017_18Matches
          : isRealMadridUclMatch
            ? (date < "2013-07-01" ? ronaldo2012_13Matches : madridLaDecimaMatches)
            : team === "Manchester United" && competition === "FA Cup"
              ? unitedCupMatches
              : team === "Manchester United" && competition === "UEFA Champions League"
                ? unitedUclMatches
                : is200809PremierLeague
                  ? unitedPremierLeague200809Matches
                  : is200708PremierLeague
                    ? unitedPremierLeague200708Matches
                    : team === "Manchester United" && competition === "Premier League"
                      ? unitedPremierLeagueMatches
                      : isJuventus201920SerieA
                        ? juventus201920Matches
                        : isJuventus201819SerieA
                        ? juventus201819Matches
                        : team === "Al Nassr" && competition === "Saudi Pro League"
                        ? alNassr202526Matches
                        : team === "Portugal" && competition === "UEFA Nations League"
                          ? portugal202425Matches
                        : team === "Portugal" && competition === "UEFA European Championship"
                          ? portugalEuroMatches
                          : date >= "2013-01-01" && date <= "2013-06-30"
                            ? ronaldo2012_13Matches
                            : date >= "2013-08-01" && date <= "2013-11-29"
                              ? madridLaDecimaMatches
                              : seasonMatches;
  const match = matchSource.find(
    (item) => item.date === date && item.team === team && item.competition === competition
  );

  if (!match) {
    return <p className="my-4 text-sm text-paper-dim">Match data is not available for this entry.</p>;
  }

  const hasRating = match.stats?.rating !== undefined && match.stats?.rating !== null;
  const opponentScore = match.scoreAgainst;
  const events = [
    ...(match.goalEvents || []).map((event) => ({ ...event, eventType: "Goal" })),
    ...(match.assistEvents || []).map((event) => ({ ...event, eventType: event.optaAssist === false ? "Non-Opta contribution" : "Assist" }))
  ].sort((a, b) => Number(a.minute) - Number(b.minute));

  return (
    <details className="my-4 overflow-hidden rounded-xl border border-line bg-pitch-raised/70 open:border-gold/50">
      <summary className="cursor-pointer list-none px-4 py-4 marker:hidden [&::-webkit-details-marker]:hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-widest text-paper-dim">{match.date} · {match.venue}</p>
            <div className="mt-2 flex min-w-0 items-center justify-start gap-3">
              <span className="max-w-[42%] truncate text-left font-display text-sm font-semibold text-paper">{match.team}</span>
              <span className="data-mono shrink-0 text-xl font-bold text-paper">{match.scoreFor}–{opponentScore}</span>
              <span className="max-w-[42%] truncate text-left font-display text-sm font-semibold text-paper">{match.opponent}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-paper-dim">{match.minutesPlayed}&apos;</span>
            <span className="text-gold">{match.goals} G</span>
            <span className="text-turf-bright">{match.assists} A</span>
            {hasRating && <span className="rounded-sm bg-pitch px-2 py-1 font-bold text-paper">{Number(match.stats.rating).toFixed(1)}{match.stats.motm ? " ★" : ""}</span>}
            <span className="text-gold">+</span>
          </div>
        </div>
      </summary>
      <div className="border-t border-line/70 px-4 py-5">
        <div className="grid gap-5 sm:grid-cols-3">
          {MATCH_STAT_GROUPS.map((group) => {
            const fields = group.fields.filter(([key]) => match.stats?.[key] !== undefined && match.stats?.[key] !== null);
            if (!fields.length && !(group.title === "Other" && match.stats?.motm)) return null;
            return (
              <section key={group.title} className="min-w-0">
                <h3 className="mb-2 border-b border-gold/60 pb-2 font-mono text-[10px] uppercase tracking-widest text-gold">{group.title}</h3>
                <dl className="space-y-2">
                  {fields.map(([key, label]) => (
                    <div key={key} className="flex items-start justify-between gap-2">
                      <dt className="text-xs text-paper-dim">{label}</dt>
                      <dd className="data-mono text-sm font-medium text-paper">{typeof match.stats[key] === "number" && ["xG", "xA"].includes(key) ? match.stats[key].toFixed(2) : match.stats[key]}</dd>
                    </div>
                  ))}
                </dl>
                {group.title === "Other" && match.stats?.motm && <p className="mt-3 border-t border-line pt-2 font-mono text-[10px] uppercase tracking-wider text-gold">★ Man of the Match</p>}
              </section>
            );
          })}
        </div>
        {(match.goals > 0 || match.assists > 0 || (match.assistEvents || []).length > 0) && (
          <div className="mt-5 border-t border-line/70 pt-4">
            <h3 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-gold">Goal involvements</h3>
            {events.length > 0 ? (
              <ul className="space-y-2">
                {events.map((event) => (
                  <li key={event.id} className="flex flex-wrap gap-x-3 text-xs">
                    <span className="data-mono w-8 text-paper-dim">{event.minute}&apos;</span>
                    <span className={event.eventType === "Goal" ? "font-semibold text-gold" : "font-semibold text-turf-bright"}>{event.eventType}</span>
                    <span className="text-paper">{event.eventType === "Goal" ? [event.goalType, event.bodyPart].filter(Boolean).join(" · ") : `For ${event.assistedPlayer}`}{event.assistClarification ? ` · ${event.assistClarification}` : ""}</span>
                    {event.assistedBy && <span className="text-paper-dim">Assist: {event.assistedBy}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-paper-dim">Event-by-event details have not been added; the recorded totals above remain the source for goals and assists.</p>
            )}
          </div>
        )}
        {(match.hasMatchComp && match.matchCompUrl) || (match.hasFullMatch && match.fullMatchUrl) ? (
          <div className="mt-4 flex flex-wrap gap-4 border-t border-line/70 pt-4 font-mono text-[10px] uppercase tracking-wider">
            {match.hasMatchComp && match.matchCompUrl && <a className="text-gold hover:underline" href={match.matchCompUrl} target="_blank" rel="noreferrer">Match compilation ↗</a>}
            {match.hasFullMatch && match.fullMatchUrl && <a className="text-gold hover:underline" href={match.fullMatchUrl} target="_blank" rel="noreferrer">Full match ↗</a>}
          </div>
        ) : null}
      </div>
    </details>
  );
}

function ArticleCompetitionStats({ team, competition, season }) {
  const isRealMadridUclSeason = team === "Real Madrid" && competition === "UEFA Champions League";
  const is201516UclSeason = isRealMadridUclSeason && season === "2015/16";
  const is201617UclSeason = isRealMadridUclSeason && season === "2016/17";
  const is201718UclSeason = isRealMadridUclSeason && season === "2017/18";
  const isLaDecimaSeason = isRealMadridUclSeason && season === "2013/14";
  const isPremierLeagueSeason = team === "Manchester United" && competition === "Premier League";
  const isSaudiProLeagueSeason = team === "Al Nassr" && competition === "Saudi Pro League" && season === "2025/26";
  const isJuventus201819SerieA = team === "Juventus" && competition === "Serie A" && season === "2018/19";
  const isJuventus201920SerieA = team === "Juventus" && competition === "Serie A" && season === "2019/20";
  const is200708PremierLeague = isPremierLeagueSeason && season === "2007/08";
  const is200809PremierLeague = isPremierLeagueSeason && season === "2008/09";
  const matchSource = is201718UclSeason
    ? madrid2017_18Matches
    : is201617UclSeason
      ? madrid2016_17Matches
      : is201516UclSeason
        ? madrid2015_16Matches
        : isLaDecimaSeason
          ? madridLaDecimaMatches
          : is200809PremierLeague
            ? unitedPremierLeague200809Matches
            : is200708PremierLeague
              ? unitedPremierLeague200708Matches
              : isPremierLeagueSeason
                ? unitedPremierLeagueMatches
                : isJuventus201920SerieA
                  ? juventus201920Matches
                  : isJuventus201819SerieA
                  ? juventus201819Matches
                  : isSaudiProLeagueSeason
                  ? alNassr202526Matches
                  : team === "Portugal" && competition === "UEFA Nations League"
                    ? portugal202425Matches
                  : team === "Portugal" && competition === "UEFA European Championship"
                    ? portugalEuroMatches
                    : unitedUclMatches;
  const matches = matchSource.filter(
    (match) => match.team === team && match.competition === competition
  );

  if (!matches.length) {
    return <p className="my-4 text-sm text-paper-dim">Competition statistics are not available for this entry.</p>;
  }

  const sum = (key) => matches.reduce(
    (total, match) => total + (typeof match.stats?.[key] === "number" ? match.stats[key] : 0),
    0
  );
  const ratedMatches = matches.filter((match) => typeof match.stats?.rating === "number");
  const averageRating = ratedMatches.length
    ? ratedMatches.reduce((total, match) => total + match.stats.rating, 0) / ratedMatches.length
    : null;
  const optaAssists = matches.reduce(
    (total, match) => total + (match.assistEvents || []).filter((event) => event.optaAssist !== false).length,
    0
  );
  const nonOptaContributions = matches.reduce(
    (total, match) => total + (match.assistEvents || []).filter((event) => event.optaAssist === false).length,
    0
  );
  const totalArchiveContributions = optaAssists + nonOptaContributions;

  const groups = isPremierLeagueSeason
    ? [
        {
          title: "Overall",
          fields: [
            ["Appearances", matches.length],
            ["Minutes played", matches.reduce((total, match) => total + match.minutesPlayed, 0)],
            ["Goals", matches.reduce((total, match) => total + match.goals, 0)],
            ["Opta assists", optaAssists],
            ["Non-Opta contributions", nonOptaContributions],
            ["Total archive goal contributions", totalArchiveContributions]
          ]
        }
      ]
    : [
        {
          title: "Overall",
          fields: [
            ["Appearances", matches.length],
            ["Minutes played", matches.reduce((total, match) => total + match.minutesPlayed, 0)],
            ["Goals", matches.reduce((total, match) => total + match.goals, 0)],
            ["Assists", matches.reduce((total, match) => total + match.assists, 0)],
            [is201516UclSeason ? "Rating-app MOTM tags" : "Man of the Match awards", matches.filter((match) => match.stats?.motm).length]
          ]
        },
        {
          title: "Shooting",
          fields: [["Shots", sum("shots")], ["On target", sum("shotsOnTarget")], ["Free-kick attempts", sum("freeKickAttempts")]]
        },
        {
          title: "Creation",
          fields: [["Key passes", sum("keyPasses")], ["Big chances created", sum("bigChancesCreated")], ["Accurate throughballs", sum("accurateThroughballs")]]
        },
        {
          title: "Other",
          fields: [
            ["Successful dribbles", sum("successfulDribbles")],
            ["Aerial duels won", sum("aerialDuelsWon")],
            ...(averageRating !== null ? [["Average rating", averageRating.toFixed(1)]] : [])
          ]
        }
      ];

  return (
    <section className="my-4 overflow-hidden rounded-xl border border-line bg-pitch-raised/70">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-paper-dim">{is201718UclSeason ? "2017/18 UEFA Champions League" : is201617UclSeason ? "2016/17 UEFA Champions League" : is201516UclSeason ? "2015/16 UEFA Champions League" : isLaDecimaSeason ? "2013/14 UEFA Champions League" : is200809PremierLeague ? "2008/09 Premier League" : is200708PremierLeague ? "2007/08 Premier League" : isPremierLeagueSeason ? "2006/07 Premier League" : isSaudiProLeagueSeason || team === "Portugal" ? `${season} ${competition}` : "2007/08 UEFA Champions League"}</p>
          <p className="mt-1 font-display text-base font-semibold text-paper">Cristiano Ronaldo · Competition totals</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="text-gold">{matches.reduce((total, match) => total + match.goals, 0)} G</span>
          <span className="text-turf-bright">{isPremierLeagueSeason ? `${totalArchiveContributions} contributions` : `${matches.reduce((total, match) => total + match.assists, 0)} A`}</span>
        </div>
      </div>
      <div className="border-t border-line/70 px-4 py-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {groups.map((group) => (
            <section key={group.title} className="min-w-0">
              <h3 className="mb-2 border-b border-gold/60 pb-2 font-mono text-[10px] uppercase tracking-widest text-gold">{group.title}</h3>
              <dl className="space-y-2">
                {group.fields.map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-2">
                    <dt className="text-xs text-paper-dim">{label}</dt>
                    <dd className="data-mono text-sm font-medium text-paper">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <p className="mt-4 border-t border-line/70 pt-3 text-[11px] leading-relaxed text-paper-dim">
          Totals are calculated from {matches.length} recorded appearances. Metrics unavailable in the match data are omitted.
        </p>
      </div>
    </section>
  );
}


function ArticleAssistBarChart({ title, description, rows, orientation = "horizontal", stacked = false, tooltipLabelOnly = false }) {
  const maxValue = Math.max(...rows.map((row) => stacked ? row.opta + row.nonOpta : row.value), 1);

  if (orientation === "vertical") {
    return (
      <section className="my-6 rounded-xl border border-line bg-pitch-raised/60 p-4 sm:p-5">
        <div className="mb-5">
          <h3 className="font-display text-base font-semibold text-paper">{title}</h3>
          {description && <p className="mt-1 text-xs leading-relaxed text-paper-dim">{description}</p>}
        </div>
        <div className="flex h-64 items-end gap-2 overflow-x-auto border-b border-line pb-2">
          {rows.map((row) => {
            const total = stacked ? row.opta + row.nonOpta : row.value;
            const optaHeight = (row.opta / maxValue) * 100;
            const nonOptaHeight = (row.nonOpta / maxValue) * 100;
            return (
              <div key={row.label} className="flex h-full min-w-[42px] flex-1 flex-col items-center justify-end gap-2">
                <span className="data-mono text-[10px] text-paper">{total}</span>
                <div
                  className="group relative flex h-[78%] w-full max-w-12 flex-col justify-end overflow-visible rounded-t-sm bg-pitch focus:outline-none focus-visible:ring-1 focus-visible:ring-gold"
                  tabIndex={0}
                  role="img"
                  aria-label={stacked
                    ? `${row.label}: ${row.opta} Opta assists, ${row.nonOpta} non-Opta contributions, ${total} total`
                    : `${row.label}: ${total} assists`}
                >
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-pitch-raised px-3 py-2 font-mono text-[11px] text-paper opacity-0 shadow-xl transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                    <p className="mb-1 font-semibold text-paper">{row.label}</p>
                    {tooltipLabelOnly ? (
                      <p>{row.label}</p>
                    ) : stacked ? (
                      <>
                        <p className="text-turf-bright">Opta assists: {row.opta}</p>
                        <p className="text-gold-bright">Non-Opta: {row.nonOpta}</p>
                        <p className="mt-1 border-t border-line pt-1">Total: {total}</p>
                      </>
                    ) : (
                      <p>Assists: {total}</p>
                    )}
                  </div>
                  {stacked ? (
                    <>
                      {row.nonOpta > 0 && <div className="w-full bg-gold-bright" style={{ height: `${nonOptaHeight}%` }} />}
                      {row.opta > 0 && <div className="w-full bg-turf-bright" style={{ height: `${optaHeight}%` }} />}
                    </>
                  ) : (
                    <div className="w-full rounded-t-sm bg-gold" style={{ height: `${(total / maxValue) * 100}%` }} />
                  )}
                </div>
                <span className="max-w-full truncate text-[10px] text-paper-dim">{row.label}</span>
              </div>
            );
          })}
        </div>
        {stacked && (
          <div className="mt-3 flex flex-wrap gap-4 text-[10px] text-paper-dim">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-turf-bright" /> Opta assists</span>
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-gold-bright" /> Non-Opta contributions</span>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="my-6 rounded-xl border border-line bg-pitch-raised/60 p-4 sm:p-5">
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-paper">{title}</h3>
        {description && <p className="mt-1 text-xs leading-relaxed text-paper-dim">{description}</p>}
      </div>
      {rows.length ? (
        <div className="space-y-3">
          {rows.map((row) => {
            const total = stacked ? row.opta + row.nonOpta : row.value;
            return (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                  <span className="min-w-0 truncate text-paper-dim">{row.label}</span>
                  <span className="data-mono shrink-0 font-medium text-paper">{total}</span>
                </div>
                <div
                  className="group relative flex h-3 overflow-visible rounded-full bg-pitch focus:outline-none focus-visible:ring-1 focus-visible:ring-gold"
                  tabIndex={0}
                  role="img"
                  aria-label={stacked
                    ? `${row.label}: ${row.opta} Opta assists, ${row.nonOpta} non-Opta contributions, ${total} total`
                    : `${row.label}: ${total} assists`}
                >
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-pitch-raised px-3 py-2 font-mono text-[11px] text-paper opacity-0 shadow-xl transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                    <p className="mb-1 font-semibold text-paper">{row.label}</p>
                    {tooltipLabelOnly ? (
                      <p>{row.label}</p>
                    ) : stacked ? (
                      <>
                        <p className="text-turf-bright">Opta assists: {row.opta}</p>
                        <p className="text-gold-bright">Non-Opta: {row.nonOpta}</p>
                        <p className="mt-1 border-t border-line pt-1">Total: {total}</p>
                      </>
                    ) : (
                      <p>Assists: {total}</p>
                    )}
                  </div>
                  {stacked ? (
                    <>
                      <div className="h-full bg-turf-bright" style={{ width: `${(row.opta / maxValue) * 100}%` }} />
                      <div className="h-full bg-gold-bright" style={{ width: `${(row.nonOpta / maxValue) * 100}%` }} />
                    </>
                  ) : (
                    <div className="h-full rounded-full bg-gold" style={{ width: `${(total / maxValue) * 100}%` }} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : <p className="text-xs text-paper-dim">No recorded assists in the current match data.</p>}
      {stacked && (
        <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-paper-dim">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-turf-bright" /> Opta assists</span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-gold-bright" /> Non-Opta contributions</span>
        </div>
      )}
    </section>
  );
}

function ArticleAssistVisualizations({ mode = "opta", chart = "team" }) {
  const matches = allMatches.filter((match) => match.team && match.date);
  const sumAssists = (items) => items.reduce((total, match) => total + (Number.isFinite(match.assists) ? match.assists : 0), 0);
  const groupedRows = (key, includeNonOpta = false) => {
    const grouped = new Map();
    matches.forEach((match) => {
      const label = match[key];
      if (!label) return;
      const current = grouped.get(label) || { label, opta: 0, nonOpta: 0, value: 0 };
      current.opta += Number.isFinite(match.assists) ? match.assists : 0;
      current.nonOpta += (match.assistEvents || []).filter((event) => event.optaAssist === false).length;
      current.value += Number.isFinite(match.assists) ? match.assists : 0;
      grouped.set(label, current);
    });
    return [...grouped.values()]
      .filter((row) => includeNonOpta ? row.opta + row.nonOpta > 0 : row.value > 0)
      .sort((a, b) => (includeNonOpta ? b.opta + b.nonOpta - (a.opta + a.nonOpta) : b.value - a.value));
  };
  const optaTotal = sumAssists(matches);
  const nonOptaTotal = matches.reduce((total, match) => total + (match.assistEvents || []).filter((event) => event.optaAssist === false).length, 0);
  const sortSeasonsChronologically = (rows) => [...rows].sort((a, b) => {
    const yearA = Number(String(a.label).match(/\d{4}/)?.[0] || Number.MAX_SAFE_INTEGER);
    const yearB = Number(String(b.label).match(/\d{4}/)?.[0] || Number.MAX_SAFE_INTEGER);
    return yearA - yearB || String(a.label).localeCompare(String(b.label));
  });

  if (mode === "discrepancy") {
    if (chart === "distribution") {
      const distribution = new Map();
      matches.forEach((match) => {
        const total = (Number.isFinite(match.assists) ? match.assists : 0)
          + (match.assistEvents || []).filter((event) => event.optaAssist === false).length;
        if (total > 0) {
          const label = total >= 3 ? "3+ assists" : `${total} assist${total === 1 ? "" : "s"}`;
          distribution.set(label, (distribution.get(label) || 0) + 1);
        }
      });
      const rows = ["1 assist", "2 assists", "3+ assists"]
        .filter((label) => distribution.has(label))
        .map((label) => ({ label, value: distribution.get(label) }));
      return (
        <ArticleAssistBarChart
          title="Assist distribution"
          description="Appearances grouped by the total number of Opta assists and documented non-Opta contributions."
          rows={rows}
          orientation="horizontal"
        />
      );
    }

    const rows = groupedRows(chart === "season" ? "season" : "team", true);
    const chronologicalRows = chart === "season" ? sortSeasonsChronologically(rows) : rows;
    return (
      <ArticleAssistBarChart
        title={chart === "season" ? "Total assists by season" : "Total assists by team"}
        description={chart === "season"
          ? "Each season combines Opta-defined assists with separately documented non-Opta contributions."
          : "Each team combines Opta-defined assists with separately documented non-Opta contributions."}
        rows={chronologicalRows}
        orientation={chart === "season" ? "vertical" : "horizontal"}
        stacked
      />
    );
  }

  const distribution = new Map();
  matches.forEach((match) => {
    const count = Number.isFinite(match.assists) ? match.assists : 0;
    if (count > 0) {
      const label = count >= 3 ? "3+ assists" : `${count} assist${count === 1 ? "" : "s"}`;
      distribution.set(label, (distribution.get(label) || 0) + 1);
    }
  });
  const distributionOrder = ["1 assist", "2 assists", "3+ assists"];
  const distributionRows = distributionOrder
    .filter((label) => distribution.has(label))
    .map((label) => ({ label, value: distribution.get(label) }));

  const config = {
    team: { title: "Assists by team", description: "Opta-defined assists recorded across Ronaldo's clubs and Portugal.", rows: groupedRows("team"), orientation: "horizontal" },
    season: { title: "Assists by season", description: "Season-by-season distribution of Opta-defined assists.", rows: sortSeasonsChronologically(groupedRows("season")), orientation: "vertical" },
    competition: { title: "Assists by competition", description: "Competitions with at least one recorded Opta-defined assist.", rows: groupedRows("competition"), orientation: "vertical" },
    distribution: { title: "Assists per match", description: "Appearances in which Ronaldo recorded one, two, or three or more Opta-defined assists.", rows: distributionRows, orientation: "horizontal" }
  }[chart] || { title: "Assists by team", rows: groupedRows("team"), orientation: "horizontal" };

  return (
    <ArticleAssistBarChart
      title={config.title}
      description={config.description}
      rows={config.rows}
      orientation={config.orientation}
      tooltipLabelOnly={chart === "season" || chart === "competition"}
    />
  );
}

function ArticleBlock({ block }) {
  if (block.type === "scoreline") {
    return (
      <div className="my-5 flex min-w-0 items-center justify-start gap-3 rounded-xl border border-line bg-pitch-raised/70 px-4 py-3">
        <span className="max-w-[42%] truncate text-left font-display text-sm font-semibold text-paper">{block.home}</span>
        <span className="data-mono shrink-0 text-xl font-bold text-gold">{block.homeScore}–{block.awayScore}</span>
        <span className="max-w-[42%] truncate text-left font-display text-sm font-semibold text-paper">{block.away}</span>
      </div>
    );
  }

  if (block.type === "matchLog") {
    return <ArticleMatchLog date={block.date} team={block.team} competition={block.competition} />;
  }

  if (block.type === "competitionStats") {
    return <ArticleCompetitionStats team={block.team} competition={block.competition} season={block.season} />;
  }

  if (block.type === "assistVisualizations") {
    return <ArticleAssistVisualizations mode={block.mode} chart={block.chart} />;
  }

  if (block.type === "table") {
    return (
      <div className="my-8 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <thead className="bg-pitch-raised font-mono text-[10px] uppercase tracking-wider text-paper-dim">
            <tr>{block.headers.map((header) => <th key={header} className="px-3 py-3 text-right first:text-left">{header}</th>)}</tr>
          </thead>
          <tbody>
            {block.rows.map((row, index) => (
              <tr key={row[0]} className={block.highlightRows === false ? "border-t border-line/70 text-paper-dim" : index < 2 ? "border-t border-line bg-gold/5 text-paper" : "border-t border-line/70 text-paper-dim"}>
                {row.map((cell, cellIndex) => <td key={cellIndex} className={`px-3 py-2.5 text-right tabular-nums ${cellIndex === 1 ? "text-left font-medium" : ""} ${index === 0 && cellIndex === 1 ? "font-semibold text-gold" : ""}`}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === "heading") {
    return (
      <h2 className="mt-8 font-display text-2xl font-semibold text-paper">
        {block.text}
      </h2>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className={`my-6 border-l-2 border-gold pl-4 font-display text-xl ${block.color === "paper" ? "text-paper" : "text-gold"}`}>
        {block.text}
      </blockquote>
    );
  }

  if (block.type === "stats") {
    return (
      <div className="my-8 rounded-2xl border border-line bg-pitch-raised p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {block.items.map((item) => (
            <div key={item.label} className="rounded-xl border border-line bg-pitch p-3">
              <p className="font-display text-2xl font-semibold tabular-nums text-paper">
                {item.value}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-paper-dim">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (block.type === "sources") {
    return (
      <section className="my-8 rounded-xl border border-line bg-pitch-raised/60 p-5">
        <h2 className="font-display text-lg font-semibold text-paper">Sources</h2>
        <ul className="mt-3 space-y-2">
          {block.items.map((item) => (
            <li key={item.url}>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-paper-dim transition hover:text-gold hover:underline"
              >
                {item.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (block.type === "image") {
    return (
      <figure className="my-8">
        <img
          src={block.src}
          alt={block.alt || ""}
          className="h-auto w-full rounded-xl border border-line"
          loading="lazy"
        />
        {block.caption && (
          <figcaption className="mt-3 text-center text-sm text-paper-dim">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <p className="mt-4 leading-relaxed text-paper-dim">
      {block.text}
    </p>
  );
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = getArticleBySlug(articles, slug);
  if (!article) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/articles"
        className="font-mono text-xs uppercase tracking-widest text-paper-dim hover:text-gold"
      >
        ← Back to articles
      </Link>

      {article.tags && article.tags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-pitch-raised px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <h1 className="mt-4 font-display text-4xl font-semibold text-paper">
        {article.title}
      </h1>
      {article.subtitle && (
        <p className="mt-3 text-lg leading-relaxed text-paper-dim">{article.subtitle}</p>
      )}

      <div className="mt-3 font-mono text-xs text-paper-dim">
        {article.author} · {article.datePublished} ·{" "}
        {estimateReadingTime(article)}
      </div>

      <div className="mt-8">
        {article.content.map((block, i) => (
          <div key={i} id={`article-section-${i}`} className="scroll-mt-28 target:rounded-lg target:bg-gold/5">
            <ArticleBlock block={block} />
          </div>
        ))}
      </div>
    </div>
  );
}