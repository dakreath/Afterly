"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** How long to wait after the last key before the search text goes into the address, in milliseconds. */
const TYPING_PAUSE = 250;

/** Writes filters to the address. Values equal to their default are left out, so the plain page has a plain address. */
function writeUrl(values: Record<string, string>, defaults: Record<string, string>, method: "pushState" | "replaceState") {
  const params = new URLSearchParams(window.location.search);
  for (const [name, value] of Object.entries(values)) {
    if (value === defaults[name]) params.delete(name);
    else params.set(name, value);
  }
  const search = params.toString();
  if (search === window.location.search.slice(1)) return;
  window.history[method](null, "", `${window.location.pathname}${search ? `?${search}` : ""}`);
}

/**
 * Filters kept in the address (such as /?status=all&course=comp-250), so Back and Forward, reloads
 * and shared links keep them. `defaults` must be a constant defined outside the component.
 * Each choice adds a Back step; typing in the search box ("q") does not.
 */
export function useUrlFilters<Filters extends Record<string, string>>(defaults: Filters) {
  const params = useSearchParams();
  const filters = Object.fromEntries(
    Object.entries(defaults).map(([name, fallback]) => [name, params.get(name) ?? fallback]),
  ) as Filters;

  // The typed text shows at once and reaches the address a moment later. When the address changes
  // by itself (Back, or a menu link), the box follows it.
  const urlQuery = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [synced, setSynced] = useState(urlQuery);
  if (urlQuery !== synced) {
    setSynced(urlQuery);
    setQuery(urlQuery);
  }

  useEffect(() => {
    if (query === synced) return;
    const timerId = window.setTimeout(() => {
      setSynced(query);
      writeUrl({ q: query }, { q: "" }, "replaceState");
    }, TYPING_PAUSE);
    return () => window.clearTimeout(timerId);
  }, [query, synced]);

  function setFilters(changes: Partial<Filters>) {
    writeUrl({ q: query, ...changes } as Record<string, string>, { ...defaults, q: "" }, "pushState");
  }

  function clearFilters() {
    setQuery("");
    writeUrl({ ...defaults, q: "" }, { ...defaults, q: "" }, "pushState");
  }

  return { filters, query, setQuery, setFilters, clearFilters };
}
