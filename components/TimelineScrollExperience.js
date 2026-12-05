"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, CalendarDays } from "lucide-react";

function formatTimelineDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function TimelineScrollExperience({ events, children }) {
  const timelineRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState(events[0]?.anchorId || "");
  const [selectedId, setSelectedId] = useState("");

  const options = useMemo(
    () => events.map((event) => ({
      ...event,
      label: `${formatTimelineDate(event.date)} — ${event.description}`,
    })),
    [events]
  );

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
    const node = document.getElementById(selectedId);
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    setActiveId(selectedId);
  };

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-line bg-pitch-raised/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="shrink-0 text-gold" />
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-paper">Jump to a moment</span>
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:w-[min(100%,620px)] sm:flex-row">
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            aria-label="Choose a timeline moment"
            className="min-w-0 flex-1 rounded-lg border border-line bg-pitch px-3 py-2.5 text-sm text-paper outline-none transition focus:border-gold"
          >
            <option value="">Select a date and moment…</option>
            {options.map((event) => (
              <option key={event.anchorId} value={event.anchorId}>{event.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={jumpToMoment}
            disabled={!selectedId}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-gold/50 px-4 py-2.5 text-xs font-semibold text-gold transition hover:bg-gold/10 disabled:cursor-not-allowed disabled:border-line disabled:text-paper-dim disabled:opacity-50"
          >
            Jump to <ArrowDown size={14} />
          </button>
        </div>
      </div>

      <div ref={timelineRef} className="timeline-scroll-experience relative">
        <div className="timeline-progress-rail pointer-events-none absolute bottom-0 left-[7px] top-0 z-0" aria-hidden="true">
          <div className="timeline-progress-fill absolute left-0 top-0 w-full" style={{ height: `${progress * 100}%` }} />
          <div className="timeline-progress-orb absolute left-1/2" style={{ top: `${progress * 100}%` }} />
        </div>
        <div className="relative z-[1] space-y-14 pl-6 sm:pl-0">
          {children}
        </div>
      </div>
    </>
  );
}
