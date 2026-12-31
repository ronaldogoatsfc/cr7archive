// Shared helpers for deriving filter options and aggregate stats from matches.json.
import { getGameStateCategories } from "@/lib/game-state";
// Pure functions only — safe to import in both server and client components.

const DETAILED_STAT_KEYS = [
  "shots",
  "shotsOnTarget",
  "keyPasses",
  "bigChancesCreated",
  "successfulDribbles",
  "aerialDuelsWon",
  "accurateThroughballs",
  "freeKickAttempts",
  "xG",
  "xA",
  "rating",
];

export function hasRecordedDetailedStats(match) {
  return DETAILED_STAT_KEYS.some(
    (key) => match.stats?.[key] !== undefined && match.stats?.[key] !== null
  );
}

export function getUniqueValues(matches, key) {
  return Array.from(new Set(matches.map((m) => m[key]))).sort();
}

export function getSeasonsSorted(matches) {
  // Seasons like "2024/25" or single years like "2016" — sort descending (most recent first).
  return Array.from(new Set(matches.map((m) => m.season))).sort((a, b) =>
    b.localeCompare(a)
  );
}

export function careerTotals(matches) {
  return matches.reduce(
    (acc, m) => {
      acc.matches += 1;
      acc.goals += m.goals;
      acc.assists += m.assists;
      acc.minutes += m.minutesPlayed;
      acc.wins += m.result === "W" ? 1 : 0;
      acc.draws += m.result === "D" ? 1 : 0;
      acc.losses += m.result === "L" ? 1 : 0;
      acc.yellowCards += m.yellowCard ? 1 : 0;
      acc.redCards += m.redCard ? 1 : 0;
      return acc;
    },
    {
      matches: 0,
      goals: 0,
      assists: 0,
      minutes: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      yellowCards: 0,
      redCards: 0,
    }
  );
}

export function goalsAndAssistsBySeason(matches) {
  const bySeason = {};
  for (const m of matches) {
    if (!bySeason[m.season]) {
      bySeason[m.season] = { season: m.season, goals: 0, assists: 0, matches: 0 };
    }
    bySeason[m.season].goals += m.goals;
    bySeason[m.season].assists += m.assists;
    bySeason[m.season].matches += 1;
  }
  return Object.values(bySeason).sort((a, b) => a.season.localeCompare(b.season));
}

export function goalsByCompetition(matches) {
  const byComp = {};
  for (const m of matches) {
    if (!byComp[m.competition]) {
      byComp[m.competition] = { name: m.competition, goals: 0 };
    }
    byComp[m.competition].goals += m.goals;
  }
  return Object.values(byComp)
    .filter((c) => c.goals > 0)
    .sort((a, b) => b.goals - a.goals);
}

export function goalsByClub(matches) {
  const byClub = {};
  for (const m of matches) {
    if (!byClub[m.team]) {
      byClub[m.team] = { name: m.team, goals: 0, matches: 0 };
    }
    byClub[m.team].goals += m.goals;
    byClub[m.team].matches += 1;
  }
  return Object.values(byClub).sort((a, b) => b.goals - a.goals);
}

export function getYearsSorted(trophies) {
  return Array.from(new Set(trophies.map((t) => t.year))).sort((a, b) => b - a);
}

export function filterTrophies(trophies, filters) {
  const { year, season, club, competition, domestic, includeFriendlies } = filters;
  return trophies.filter((t) => {
    if (!includeFriendlies && t.isFriendly) return false;
    if (year && year !== "All" && String(t.year) !== String(year)) return false;
    if (season && season !== "All" && t.season !== season) return false;
    if (club && club !== "All" && t.club !== club) return false;
    if (competition && competition !== "All" && t.name !== competition) return false;
    if (domestic && domestic !== "All") {
      const wantDomestic = domestic === "Domestic";
      if (t.domestic !== wantDomestic) return false;
    }
    return true;
  });
}

export function filterHonors(honors, filters) {
  const { year, season, club, award, domestic } = filters;
  return honors.filter((h) => {
    if (year && year !== "All" && String(h.year) !== String(year)) return false;
    if (season && season !== "All" && h.season !== season) return false;
    if (club && club !== "All" && h.club !== club) return false;
    if (award && award !== "All" && h.name !== award) return false;
    if (domestic && domestic !== "All") {
      const wantDomestic = domestic === "Domestic";
      if (h.domestic !== wantDomestic) return false;
    }
    return true;
  });
}

export function trophyTotal(trophies) {
  return trophies.filter((t) => !t.isFriendly).length;
}

export function minutesPerGoalTrend(matches) {
  // Minutes played per goal scored, grouped by season — lower is more efficient.
  return goalsAndAssistsBySeason(matches).map((s) => {
    const seasonMatches = matches.filter((m) => m.season === s.season);
    const minutes = seasonMatches.reduce((sum, m) => sum + m.minutesPlayed, 0);
    return {
      season: s.season,
      minutesPerGoal: s.goals > 0 ? Math.round(minutes / s.goals) : 0,
    };
  });
}

export function ratingDistribution(matches) {
  const buckets = {
    "< 6.0": 0,
    "6.0–6.9": 0,
    "7.0–7.9": 0,
    "8.0–8.9": 0,
    "9.0–9.9": 0,
    "10.0": 0,
  };
  for (const m of matches) {
    const rating = m.stats?.rating;
    if (rating === undefined || rating === null) continue;
    if (rating >= 10) buckets["10.0"] += 1;
    else if (rating >= 9) buckets["9.0–9.9"] += 1;
    else if (rating >= 8) buckets["8.0–8.9"] += 1;
    else if (rating >= 7) buckets["7.0–7.9"] += 1;
    else if (rating >= 6) buckets["6.0–6.9"] += 1;
    else buckets["< 6.0"] += 1;
  }
  return Object.entries(buckets).map(([label, count]) => ({ label, count }));
}

export function resultsBreakdown(matches) {
  const totals = careerTotals(matches);
  return [
    { name: "Wins", value: totals.wins },
    { name: "Draws", value: totals.draws },
    { name: "Losses", value: totals.losses },
  ];
}

const KNOCKOUT_PHASE_ORDER = [
  "Play-off",
  "Round of 64",
  "Round of 32",
  "Round of 16",
  "Quarter-final",
  "Semi-final",
  "Final",
];

function normalizePhase(stage) {
  if (!stage) return null;
  const s = stage.toLowerCase();
  if (s.includes("play-off") || s.includes("playoff")) return "Play-off";
  if (s.includes("64")) return "Round of 64";
  if (s.includes("32")) return "Round of 32";
  if (s.includes("16")) return "Round of 16";
  if (s.includes("quarter")) return "Quarter-final";
  if (s.includes("semi")) return "Semi-final";
  if (s.includes("final")) return "Final";
  return null;
}

export function goalsByKnockoutPhase(matches) {
  const byPhase = {};
  for (const m of matches) {
    const phase = normalizePhase(m.stage);
    if (!phase) continue;
    if (!byPhase[phase]) byPhase[phase] = { name: phase, goals: 0, matches: 0 };
    byPhase[phase].goals += m.goals;
    byPhase[phase].matches += 1;
  }
  return KNOCKOUT_PHASE_ORDER.map((p) => byPhase[p]).filter(Boolean);
}

export function getStageOptions(matches) {
  return Array.from(
    new Set(matches.map((m) => m.stage).filter((s) => s !== null && s !== undefined))
  ).sort();
}
 
export function filterMatches(matches, filters) {
  const {
    // basic
    season,
    year,
    dateFrom,
    dateTo,
    competition,
    team,
    manager,
    result,
    venue,
    search,
    // match details
    stage,
    leg,
    // goal involvement
    minGoals,
    minAssists,
    minGoalContributions,
    scoredBy,
    assistedBy,
    scoredAgainst,
    goalType,
    finish,
    shotLocation,
    gameState,
    // performance stats
    detailedStats,
    minShots,
    minShotsOnTarget,
    minKeyPasses,
    minBigChancesCreated,
    minDribbles,
    minAerialDuelsWon,
    minThroughballs,
    minFreeKickAttempts,
    minXG,
    minRating,
    motm,
    // footage
    hasMatchComp,
    hasFullMatch,
  } = filters;
 
  const minVal = (v) => (v && v !== "Any" ? parseFloat(v) : null);
 
  return matches.filter((m) => {
    // --- basic ---
    if (season && season !== "All" && m.season !== season) return false;
    if (year && year !== "All" && m.date?.slice(0, 4) !== year) return false;
    if (dateFrom && (!m.date || m.date < dateFrom)) return false;
    if (dateTo && (!m.date || m.date > dateTo)) return false;
    if (competition && competition !== "All" && m.competition !== competition)
      return false;
    if (team && team !== "All" && m.team !== team) return false;
    if (manager && manager !== "All" && m.manager !== manager) return false;
    if (result && result !== "All" && m.result !== result) return false;
    if (venue && venue !== "All" && m.venue !== venue) return false;
    if (search) {
      const q = search.toLowerCase();
      const haystack = `${m.opponent} ${m.competition} ${
        m.stage ?? ""
      } ${m.team ?? ""} ${m.season ?? ""} ${m.date ?? ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
 
    // --- match details ---
    if (stage && stage !== "All" && m.stage !== stage) return false;
    if (leg && leg !== "All" && m.leg !== leg) return false;
 
    // --- goal involvement ---
    const g = minVal(minGoals);
    if (g !== null && m.goals < g) return false;
    const a = minVal(minAssists);
    if (a !== null && m.assists < a) return false;
    const gc = minVal(minGoalContributions);
    if (gc !== null && m.goals + m.assists < gc) return false;

    const normalizeName = (value) =>
      String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

    const goalEvents = Array.isArray(m.goalEvents) ? m.goalEvents : [];
    const assistEvents = Array.isArray(m.assistEvents) ? m.assistEvents : [];

    if (gameState && gameState !== "All" && !goalEvents.some((event) => getGameStateCategories(event).includes(gameState))) return false;

    if (scoredBy?.trim()) {
      const query = normalizeName(scoredBy);
      const goalScorers = goalEvents.map((event) =>
        event.scoredBy || event.scorer || "Cristiano Ronaldo"
      );
      const assistedScorers = assistEvents.map((event) => event.assistedPlayer);
      const scorerNames = [...goalScorers, ...assistedScorers].filter(Boolean);
      if (!scorerNames.some((name) => normalizeName(name).includes(query))) return false;
    }

    if (assistedBy?.trim()) {
      const query = normalizeName(assistedBy);
      const assistProviders = goalEvents.map((event) => event.assistedBy).filter(Boolean);
      if (!assistProviders.some((name) => normalizeName(name).includes(query))) return false;
    }

    if (scoredAgainst?.trim()) {
      const query = normalizeName(scoredAgainst);
      const goalkeepers = goalEvents.map((event) => event.goalkeeper).filter(Boolean);
      if (!goalkeepers.some((name) => normalizeName(name).includes(query))) return false;
    }

    const goalEventFilters = [
      [goalType, filters.goalTypeMin, "goalType"],
      [finish, filters.finishMin, "bodyPart"],
      [shotLocation, filters.shotLocationMin, "shotLocation"],
    ];
    for (const [selectedValue, minimumCount, eventKey] of goalEventFilters) {
      if (!selectedValue || selectedValue === "All") continue;
      const requiredCount = minimumCount && minimumCount !== "Any"
        ? Number(minimumCount)
        : 1;
      const matchingCount = goalEvents.filter((event) => {
        const eventValue =
          eventKey === "shotLocation" && event.goalType === "Penalty"
            ? "Inside Box"
            : event[eventKey];
        return eventValue === selectedValue;
      }).length;
      if (matchingCount < requiredCount) return false;
    }
 
    // --- performance stats (all read from the nested `stats` object) ---
    if (detailedStats && detailedStats !== "All") {
      const hasStats = hasRecordedDetailedStats(m);
      if (detailedStats === "Yes" && !hasStats) return false;
      if (detailedStats === "No" && hasStats) return false;
    }

    const statChecks = [
      [minShots, "shots"],
      [minShotsOnTarget, "shotsOnTarget"],
      [minKeyPasses, "keyPasses"],
      [minBigChancesCreated, "bigChancesCreated"],
      [minDribbles, "successfulDribbles"],
      [minAerialDuelsWon, "aerialDuelsWon"],
      [minThroughballs, "accurateThroughballs"],
      [minFreeKickAttempts, "freeKickAttempts"],
      [minXG, "xG"],
    ];
    for (const [filterVal, key] of statChecks) {
      if (!filterVal || filterVal === "Any") continue;
      const statValue = m.stats?.[key];
      // A match with no recorded value for this stat can't be confirmed to
      // meet an exact-value or minimum-threshold filter.
      if (statValue === undefined || statValue === null) return false;
      if (String(filterVal).startsWith("=")) {
        if (statValue !== Number(String(filterVal).slice(1))) return false;
      } else {
        const threshold = minVal(filterVal);
        if (threshold !== null && statValue < threshold) return false;
      }
    }

    if (minRating && minRating !== "Any") {
      const rating = m.stats?.rating;
      if (rating === undefined || rating === null) return false;
      if (minRating === "Below 6/10" && rating >= 6) return false;
      if (minRating === "10/10" && rating !== 10) return false;
      if (minRating !== "Below 6/10" && minRating !== "10/10") {
        const threshold = Number.parseFloat(minRating);
        if (!Number.isFinite(threshold) || rating < threshold) return false;
      }
    }
 
    if (motm && motm !== "All") {
      const isMotm = Boolean(m.stats?.motm);
      if (motm === "Yes" && !isMotm) return false;
      if (motm === "No" && isMotm) return false;
    }
 
    // --- footage ---
    if (hasMatchComp && hasMatchComp !== "All") {
      if (hasMatchComp === "Yes" && !m.hasMatchComp) return false;
      if (hasMatchComp === "No" && m.hasMatchComp) return false;
    }
    if (hasFullMatch && hasFullMatch !== "All") {
      if (hasFullMatch === "Yes" && !m.hasFullMatch) return false;
      if (hasFullMatch === "No" && m.hasFullMatch) return false;
    }
 
    return true;
  });
}

export function goalsByOpponent(matches) {
  const totals = {};

  matches.forEach((match) => {
    if (!match.opponent) return;

    totals[match.opponent] =
      (totals[match.opponent] || 0) + (match.goals || 0);
  });

  return Object.entries(totals)
    .map(([name, goals]) => ({
      name,
      goals,
    }))
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 15);
}

export function goalsByVenue(matches) {
  const venues = ["Home", "Away", "Neutral"];

  return venues.map((venue) => ({
    name: venue,
    goals: matches
      .filter((match) => match.venue === venue)
      .reduce((sum, match) => sum + (match.goals || 0), 0),
  }));
}

export function goalsByMonth(matches) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const totals = Array(12).fill(0);

  matches.forEach((match) => {
    if (!match.date) return;

    const month = Number(match.date.slice(5, 7));

    if (month >= 1 && month <= 12) {
      totals[month - 1] += match.goals || 0;
    }
  });

  return months.map((name, index) => ({
    name,
    goals: totals[index],
  }));
}

export function goalsByAge(matches) {
  const birthDate = new Date("1985-02-05");
  const totals = {};

  matches.forEach((match) => {
    if (!match.date) return;

    const matchDate = new Date(match.date);

    let age = matchDate.getFullYear() - birthDate.getFullYear();

    const birthdayThisYear = new Date(
      matchDate.getFullYear(),
      birthDate.getMonth(),
      birthDate.getDate()
    );

    if (matchDate < birthdayThisYear) {
      age--;
    }

    if (age >= 17 && age <= 45) {
      totals[age] = (totals[age] || 0) + (match.goals || 0);
    }
  });

  return Object.entries(totals)
    .map(([age, goals]) => ({
      age: Number(age),
      goals,
    }))
    .sort((a, b) => a.age - b.age);
}

export function goalsPer90BySeason(matches) {
  const seasons = {};

  matches.forEach((match) => {
    if (!match.season) return;

    if (!seasons[match.season]) {
      seasons[match.season] = {
        goals: 0,
        minutes: 0,
      };
    }

    seasons[match.season].goals += match.goals || 0;
    seasons[match.season].minutes += match.minutesPlayed || 0;
  });

  return Object.entries(seasons)
    .map(([season, data]) => ({
      season,
      goals: data.goals,
      minutes: data.minutes,
      goalsPer90:
        data.minutes > 0
          ? Number(((data.goals / data.minutes) * 90).toFixed(2))
          : 0,
    }))
    .sort((a, b) => a.season.localeCompare(b.season));
}

export function winPercentageByCompetition(matches) {
  const competitions = {};

  matches.forEach((match) => {
    if (!match.competition || !match.result) return;

    if (!competitions[match.competition]) {
      competitions[match.competition] = {
        wins: 0,
        matches: 0,
      };
    }

    competitions[match.competition].matches += 1;

    if (match.result === "W") {
      competitions[match.competition].wins += 1;
    }
  });

  return Object.entries(competitions)
    .map(([name, data]) => ({
      name,
      wins: data.wins,
      matches: data.matches,
      winPercentage:
        data.matches > 0
          ? Number(((data.wins / data.matches) * 100).toFixed(1))
          : 0,
    }))
    .filter((competition) => competition.matches >= 5)
    .sort((a, b) => b.winPercentage - a.winPercentage)
    .slice(0, 10);
;
}

export function appearancesByClub(matches) {
  const totals = {};

  matches.forEach((match) => {
    if (!match.team) return;

    totals[match.team] = (totals[match.team] || 0) + 1;
  });

  return Object.entries(totals)
    .map(([name, appearances]) => ({
      name,
      appearances,
    }))
    .sort((a, b) => b.appearances - a.appearances);
}

export function appearancesByCompetition(matches) {
  const totals = {};

  matches.forEach((match) => {
    if (!match.competition) return;
    totals[match.competition] = (totals[match.competition] || 0) + 1;
  });

  return Object.entries(totals)
    .map(([name, appearances]) => ({ name, appearances }))
    .sort((a, b) => b.appearances - a.appearances || a.name.localeCompare(b.name));
}

export function goalsAndAssistsByClub(matches) {
  const totals = {};

  matches.forEach((match) => {
    if (!match.team) return;

    if (!totals[match.team]) {
      totals[match.team] = {
        goals: 0,
        assists: 0,
      };
    }

    totals[match.team].goals += match.goals || 0;
    totals[match.team].assists += match.assists || 0;
  });

  return Object.entries(totals)
    .map(([name, data]) => ({
      name,
      goals: data.goals,
      assists: data.assists,
    }))
    .sort((a, b) => b.goals + b.assists - (a.goals + a.assists));
}

export function filterRecords(records, filters) {
  const { category, club, status, search } = filters;
  return records.filter((r) => {
    if (category && category !== "All" && r.category !== category)
      return false;
    if (club && club !== "All" && r.club !== club) return false;
    if (status && status !== "All" && r.status !== status) return false;
    if (search) {
      const q = search.toLowerCase();
      const haystack = `${r.name} ${r.notes ?? ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}