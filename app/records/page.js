"use client";

import { useMemo, useState } from "react";
import records from "@/data/records.json";
import matches from "@/data/all-matches";
import { filterRecords, getUniqueValues } from "@/lib/stats";

function goalsAfterAge(matches, minimumAge) {
  const birthYear = 1985;
  return matches.reduce((total, match) => {
    if (!match.date) return total;
    const [year, month, day] = match.date.split("-").map(Number);
    let age = year - birthYear;
    if (month < 2 || (month === 2 && day < 5)) age -= 1;
    return age >= minimumAge ? total + (match.goals || 0) : total;
  }, 0);
}

function countGoals(matches, predicate = () => true) {
  return matches.reduce(
    (total, match) => total + (predicate(match) ? match.goals || 0 : 0),
    0
  );
}

function countGoalEvents(matches, predicate) {
  return matches.reduce(
    (total, match) =>
      total + (match.goalEvents || []).filter(predicate).length,
    0
  );
}

function getDynamicRecordNotes(record) {
  switch (record.id) {
    case "most-goals-official":
      return `${countGoals(matches).toLocaleString("en-US")} goals scored in official senior matches`;
    case "most-goals-after-turning-30":
      return `${goalsAfterAge(matches, 30).toLocaleString("en-US")} goals scored after turning 30 years old`;
    case "most-mens-international-goals-scored":
      return `${countGoals(matches, (match) => match.team === "Portugal").toLocaleString("en-US")} international goals`;
    case "al-nassr-most-saudi-pro-league-goals":
      return `${countGoals(matches, (match) => match.team === "Al Nassr" && match.competition === "Saudi Pro League").toLocaleString("en-US")} Saudi Pro League goals`;
    case "real-madrid-all-time-top-goalscorer":
      return `${countGoals(matches, (match) => match.team === "Real Madrid").toLocaleString("en-US")} goals`;
    case "most-goals-uefa-champions-league":
      return `${countGoals(
        matches,
        (match) => /^(UEFA Champions League|European Cup)$/i.test(match.competition || "")
      ).toLocaleString("en-US")} goals in the UEFA Champions League (excluding qualifying)`;
    case "most-penalty-kick-goals":
      return `${countGoalEvents(matches, (event) => event.goalType === "Penalty").toLocaleString("en-US")} penalty goals (excluding shoot-outs)`;
    case "most-headed-goals":
      return `${countGoalEvents(matches, (event) => /^(header|head)$/i.test(event.bodyPart || "")).toLocaleString("en-US")} headed goals`;
    case "most-matches-won-by-a-player":
      return `${matches.filter((match) => match.result === "W").length.toLocaleString("en-US")} wins`;
    case "most-matches-unbeaten-by-a-player":
      return `${matches.filter((match) => match.result === "W" || match.result === "D").length.toLocaleString("en-US")} matches unbeaten`;
    case "first-player-to-score-100-goals-for-four-clubs":
      return ["Real Madrid", "Manchester United", "Al Nassr", "Juventus"]
        .map((club) => `${club} (${countGoals(matches, (match) => match.team === club).toLocaleString("en-US")})`)
        .join(", ");
    default:
      return record.notes;
  }
}

const DEFAULT_FILTERS = {
  category: "All",
  club: "All",
  status: "All",
  search: "",
};

const CATEGORY_ORDER = [
  "World Record",
  "European Record",
  "English Record",
  "Spanish Record",
  "Italian Record",
  "Saudi Record",
  "Portugal National Team Record",
  "Club Record",
  "Former Record",
];

function Select({ label, value, onChange, options }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-mono text-[10px] uppercase tracking-widest text-paper-dim">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-line bg-pitch px-3 py-2 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
      >
        <option value="All">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

function RecordRow({ record }) {
  return (
    <div id={`record-${record.id}`} className="scroll-mt-28 target:bg-gold/5 px-5 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-paper">{record.name}</span>
        <span className="rounded-full bg-pitch px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold">
          {record.category}
        </span>
      </div>
      <p className="mt-1 text-sm text-paper-dim">
        {[record.club, record.period].filter(Boolean).join(" · ")}
      </p>
      {record.notes && (
        <p className="mt-1 text-xs text-paper-dim/80">{record.notes}</p>
      )}
      {record.status === "Former" && record.brokenBy && (
        <p className="mt-2 font-mono text-xs text-goal-red">
          Broken by: {record.brokenBy}
        </p>
      )}
    </div>
  );
}

function RecordGroup({ title, items, emptyLabel }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-xl font-semibold text-paper">{title}</h3>
        <span className="font-mono text-xs uppercase tracking-wider text-paper-dim">
          {items.length} {items.length === 1 ? "record" : "records"}
        </span>
      </div>
      <div className="divide-y divide-line rounded-2xl border border-line bg-pitch-raised">
        {items.length > 0 ? (
          items.map((r) => <RecordRow key={r.id} record={r} />)
        ) : (
          <p className="px-5 py-8 text-center text-paper-dim">{emptyLabel}</p>
        )}
      </div>
    </section>
  );
}

function RecordStatusSection({ title, items, emptyLabel }) {
  const grouped = useMemo(() => {
    const groups = new Map();
    for (const record of items) {
      if (!groups.has(record.category)) groups.set(record.category, []);
      groups.get(record.category).push(record);
    }
    return [...groups.entries()].sort(([a], [b]) => {
      const aIndex = CATEGORY_ORDER.indexOf(a);
      const bIndex = CATEGORY_ORDER.indexOf(b);
      return (aIndex === -1 ? CATEGORY_ORDER.length : aIndex) -
        (bIndex === -1 ? CATEGORY_ORDER.length : bIndex);
    });
  }, [items]);

  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-semibold text-paper">{title}</h2>
      {grouped.length > 0 ? (
        grouped.map(([category, categoryItems]) => (
          <RecordGroup key={category} title={category} items={categoryItems} />
        ))
      ) : (
        <div className="mt-4 rounded-2xl border border-line bg-pitch-raised px-5 py-8 text-center text-paper-dim">
          {emptyLabel}
        </div>
      )}
    </section>
  );
}

export default function RecordsPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const categories = useMemo(() => getUniqueValues(records, "category"), []);
  const clubs = useMemo(() => getUniqueValues(records, "club").filter(Boolean), []);

  const recordsWithLiveCounts = useMemo(
    () =>
      records.map((record) => ({
        ...record,
        notes: getDynamicRecordNotes(record),
      })),
    []
  );

  const filtered = useMemo(
    () => filterRecords(recordsWithLiveCounts, filters),
    [filters, recordsWithLiveCounts]
  );

  const current = filtered.filter((r) => r.status === "Current");
  const former = filtered.filter((r) => r.status === "Former");

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="font-mono text-xl uppercase tracking-[0.3em] text-gold">
        Records
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-paper">
        Career milestones & standout numbers
      </h1>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-paper-dim/70">
        Updated 12/15/2026
      </p>
      <p className="mt-2 max-w-2xl text-paper-dim">
        Filter by category or club. Records are organized by record level,
        with currently held and previously held records kept separate.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-pitch-raised p-5 sm:grid-cols-4">
        <Select label="Category" value={filters.category} onChange={(v) => updateFilter("category", v)} options={categories} />
        <Select label="Club" value={filters.club} onChange={(v) => updateFilter("club", v)} options={clubs} />
        <Select label="Status" value={filters.status} onChange={(v) => updateFilter("status", v)} options={["Current", "Former"]} />
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-paper-dim">Search</span>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="e.g. goals"
            className="rounded-lg border border-line bg-pitch px-3 py-2 text-sm text-paper placeholder:text-paper-dim/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          />
        </label>
      </div>

      <RecordStatusSection
        title="Currently Held Records"
        items={current}
        emptyLabel="No current records match these filters."
      />
      <RecordStatusSection
        title="Previously Held Records"
        items={former}
        emptyLabel="No former records match these filters."
      />
    </div>
  );
}