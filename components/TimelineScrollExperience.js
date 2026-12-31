"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

function formatTimelineDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getMonthKey(dateString) {
  return dateString.slice(0, 7);
}

export default function TimelineScrollExperience({ events, children }) {
  const timelineRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState(events[0]?.anchorId || "");
  const [selectedDate, setSelectedDate] = useState(events[0]?.date || "");
  const [visibleMonth, setVisibleMonth] = useState(getMonthKey(events[0]?.date || "2002-01-01"));

  const eventsByDate = useMemo(() => {
    const grouped = new Map();
    events.forEach((event) => {
      if (!grouped.has(event.date)) grouped.set(event.date, []);
      grouped.get(event.date).push(event);
    });
    return grouped;
  }, [events]);

  const monthDate = new Date(visibleMonth + "-01T00:00:00");
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const calendarCells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  const changeMonth = (offset) => {
    const next = new Date(year, month + offset, 1);
    setVisibleMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
  };

  const updateProgress = useCallback(() => {
    const element = timelineRef.current;
    const activeNode = activeId ? document.getElementById(activeId) : null;
    if (!element || !activeNode) return;
    const timelineRect = element.getBoundingClientRect();
    const activeRect = activeNode.getBoundingClientRect();
    const activeCenter = activeRect.top + activeRect.height / 2;
    const next = Math.max(0, Math.min(1, (activeCenter - timelineRect.top) / timelineRect.height));
    setProgress(next);
  }, [activeId]);

  useEffect(() => {
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [updateProgress]);

  useEffect(() => {
    const nodes = events
      .map((event) => document.getElementById(event.anchorId))
      .filter(Boolean);
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-38% 0px -48% 0px", threshold: 0 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [events]);

  useEffect(() => {
    events.forEach((event) => {
      const node = document.getElementById(event.anchorId);
      if (!node) return;
      node.classList.toggle("timeline-active", event.anchorId === activeId);
    });
  }, [activeId, events]);

  const jumpToMoment = () => {
    const event = eventsByDate.get(selectedDate)?.[0];
    const node = event ? document.getElementById(event.anchorId) : null;
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    setActiveId(event.anchorId);
  };

  const jumpToToday = () => {
    const today = new Date();
    const todayString = today.getFullYear() + "-" +
      String(today.getMonth() + 1).padStart(2, "0") + "-" +
      String(today.getDate()).padStart(2, "0");
    const latestEvent = [...events].reverse().find((event) => event.date <= todayString);
    if (!latestEvent) return;
    const node = document.getElementById(latestEvent.anchorId);
    if (!node) return;
    setSelectedDate(latestEvent.date);
    setVisibleMonth(getMonthKey(latestEvent.date));
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    setActiveId(latestEvent.anchorId);
  };

  const selectDate = (dateString) => {
    if (eventsByDate.has(dateString)) setSelectedDate(dateString);
  };

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={jumpToToday}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-paper-dim transition hover:border-gold hover:text-gold"
        >
          Jump to today <ArrowDown size={14} />
        </button>
      </div>
      <details className="group mb-8 rounded-2xl border border-line bg-pitch-raised/70">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-gold" />
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-paper">Jump to a date</span>
          </span>
          <ChevronRight size={16} className="shrink-0 text-paper-dim transition-transform group-open:rotate-90" />
        </summary>
        <div className="border-t border-line px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
  
          <div className="mx-auto max-w-sm">
            <div className="mb-4 flex items-center justify-between">
              <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month" className="rounded-lg border border-line p-2 text-paper-dim transition hover:border-gold hover:text-gold">
                <ChevronLeft size={16} />
              </button>
              <p className="font-mono text-sm font-semibold text-paper">
                {monthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </p>
              <button type="button" onClick={() => changeMonth(1)} aria-label="Next month" className="rounded-lg border border-line p-2 text-paper-dim transition hover:border-gold hover:text-gold">
                <ChevronRight size={16} />
              </button>
            </div>
  
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <span key={day} className="py-2 font-mono text-[10px] uppercase text-paper-dim">{day}</span>
              ))}
              {calendarCells.map((day, index) => {
                if (!day) return <span key={`blank-${index}`} />;
                const dateString = `${visibleMonth}-${String(day).padStart(2, "0")}`;
                const eligible = eventsByDate.has(dateString);
                const selected = selectedDate === dateString;
                return (
                  <button
                    key={dateString}
                    type="button"
                    disabled={!eligible}
                    onClick={() => selectDate(dateString)}
                    aria-label={formatTimelineDate(dateString)}
                    aria-pressed={selected}
                    className={`aspect-square rounded-lg text-sm transition ${selected
                      ? "bg-gold font-semibold text-pitch"
                      : eligible
                        ? "bg-pitch text-paper hover:bg-gold/20 hover:text-gold"
                        : "cursor-not-allowed text-paper-dim/25"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
  
            <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-mono text-xs text-paper-dim">
                {selectedDate ? formatTimelineDate(selectedDate) : "Select an available date"}
              </span>
              <button
                type="button"
                onClick={jumpToMoment}
                disabled={!selectedDate || !eventsByDate.has(selectedDate)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gold/50 px-4 py-2.5 text-xs font-semibold text-gold transition hover:bg-gold/10 disabled:cursor-not-allowed disabled:border-line disabled:text-paper-dim disabled:opacity-50"
              >
                Jump to date <ArrowDown size={14} />
              </button>
            </div>
          </div>
          <p className="mt-3 text-center font-mono text-[10px] text-paper-dim/70">
            Dates without timeline entries are unavailable.
          </p>
   
        </div>
      </details>
      <div ref={timelineRef} className="timeline-scroll-experience relative">
        <div className="timeline-progress-rail pointer-events-none absolute bottom-0 left-[7px] top-0 z-0" aria-hidden="true">
          <div className="timeline-progress-fill absolute left-0 top-0 w-full" style={{ height: `${progress * 100}%` }} />
          <div className="timeline-progress-orb absolute left-1/2" style={{ top: `${progress * 100}%` }} />
        </div>
        <div className="relative z-[1] space-y-14 pl-8">
          {children}
        </div>
      </div>
    </>
  );
}
