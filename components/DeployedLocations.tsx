"use client";

import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { fetchLocations, LocationItem } from "@/lib/site/services/locations";

type Spot = LocationItem & { key: string; lat: number; lng: number };

const DEFAULT_DESCRIPTION =
  "Greenpal Pulse station — rent a portable power bank here. Stay charged. Keep moving.";

const STATUS = {
  live: { label: "Deployed", color: "#02d683" },
  installing: { label: "Installing", color: "#f2b84b" },
  coming_soon: { label: "Opening soon", color: "#7fb8ff" },
} as const;
type StatusKey = keyof typeof STATUS;

// Same guard as the Contact Us map: rough bounds for North America, so a record with a
// missing or mistyped coordinate never puts a pin in the wrong part of the world.
const isValidCoordinate = (lat?: number, lng?: number) =>
  typeof lat === "number" &&
  typeof lng === "number" &&
  lat >= 15 &&
  lat <= 75 &&
  lng >= -170 &&
  lng <= -50;

const unique = (values: string[]) =>
  Array.from(new Set(values.map((v) => v.trim()).filter(Boolean))).sort(
    (a, b) => a.localeCompare(b),
  );

const pinIcon = (color: string, index: number) =>
  L.divIcon({
    className: "gp-leaf-pin",
    html: `<div class="gp-dot" style="--c:${color};--d:${((index * 0.37) % 2.4).toFixed(2)}s"><span class="gp-dot-ring"></span><span class="gp-dot-core"></span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });

const step = (i: number) => ({ "--i": i }) as CSSProperties;

function Pill({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="group relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full appearance-none rounded-full border bg-surface pl-4 pr-10 text-sm font-body outline-none transition-all duration-300 hover:-translate-y-px hover:border-signal focus:border-signal focus:shadow-[0_0_0_4px_rgba(2,214,131,0.15)] ${
          value ? "border-signal text-fg" : "line-rule text-muted"
        }`}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </label>
  );
}

export default function DeployedLocations() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  const [spots, setSpots] = useState<Spot[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true); // desktop filter panel
  const [cardSpot, setCardSpot] = useState<Spot | null>(null); // stays while the card slides out
  const [cardOpen, setCardOpen] = useState(false);
  const touchY = useRef<number | null>(null);

  const load = () => {
    setState("loading");
    fetchLocations()
      .then((data: LocationItem[]) => {
        setSpots(
          data
            .filter((l) => l.status !== "offline" && l.status in STATUS)
            .filter((l) =>
              isValidCoordinate(l.coordinates?.lat, l.coordinates?.lng),
            )
            .map((l, i) => ({
              ...l,
              key: l._id || l.id || `${l.name}-${i}`,
              lat: l.coordinates!.lat as number,
              lng: l.coordinates!.lng as number,
            })),
        );
        setState("ready");
      })
      .catch((err) => {
        console.error("Failed to load locations:", err);
        setState("error");
      });
  };
  useEffect(load, []);

  // Fade the section in when it scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return spots.filter((s) => {
      if (city && s.city !== city) return false;
      if (status && s.status !== status) return false;
      if (type && s.stationName !== type) return false;
      if (!q) return true;
      return [s.name, s.address, s.city, s.venue, s.stationName].some((v) =>
        (v || "").toLowerCase().includes(q),
      );
    });
  }, [spots, query, city, status, type]);

  // Numbers on the status chips follow the search, city and station choices
  const statusCounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const c: Record<string, number> = {
      live: 0,
      installing: 0,
      coming_soon: 0,
    };
    spots.forEach((s) => {
      if (city && s.city !== city) return;
      if (type && s.stationName !== type) return;
      if (
        q &&
        ![s.name, s.address, s.city, s.venue, s.stationName].some((v) =>
          (v || "").toLowerCase().includes(q),
        )
      )
        return;
      c[s.status] += 1;
    });
    return c;
  }, [spots, query, city, type]);

  const active = spots.find((s) => s.key === activeKey) || null;
  const filtersOn = Boolean(query || city || status || type);
  const activeFilters = [city, status, type].filter(Boolean).length;

  // Slide the card in and out (it is kept briefly after closing so it can animate away)
  const activeId = active?.key;
  useEffect(() => {
    if (active) {
      setCardSpot(active);
      let id2 = 0;
      const id1 = requestAnimationFrame(() => {
        id2 = requestAnimationFrame(() => setCardOpen(true));
      });
      return () => {
        cancelAnimationFrame(id1);
        cancelAnimationFrame(id2);
      };
    }
    setCardOpen(false);
    const t = window.setTimeout(() => setCardSpot(null), 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  // Move the map so the chosen pin sits clear of the info card
  const flyToSpot = (s: Spot) => {
    const map = mapRef.current;
    if (!map) return;
    const zoom = Math.max(map.getZoom(), 11);
    const wide = map.getSize().x >= 768;
    const shift = wide ? L.point(190, 0) : L.point(0, 140);
    const target = map.unproject(
      map.project([s.lat, s.lng], zoom).add(shift),
      zoom,
    );
    map.flyTo(target, zoom, { duration: 1 });
  };

  const select = (s: Spot | null) => {
    setActiveKey(s ? s.key : null);
    setSuggestOpen(false);
    if (s) flyToSpot(s);
  };

  // Create the map once: same OpenStreetMap tiles and defaults as the Contact Us page
  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      dragging: !L.Browser.mobile, // phones: one finger scrolls the page, two fingers zoom
      zoomControl: false,
    });
    mapRef.current = map;
    L.control.zoom({ position: "bottomleft" }).addTo(map); // top-left is where the filters float
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    map.setView([53.5, -113.5], 6);
    map.on("click", () => setActiveKey(null));

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);
    const markers = markersRef.current;
    return () => {
      ro.disconnect();
      map.remove();
      markers.clear();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Pins: only the ones matching search and filters
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    markersRef.current.clear();
    filtered.forEach((s, i) => {
      const marker = L.marker([s.lat, s.lng], {
        icon: pinIcon(STATUS[s.status as StatusKey].color, i),
        title: s.name,
        keyboard: true,
      })
        .on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          select(s);
        })
        .addTo(layer);
      markersRef.current.set(s.key, marker);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered]);

  // The chosen pin glows (kept apart from the pins so their pulses never restart)
  useEffect(() => {
    markersRef.current.forEach((marker, key) => {
      marker
        .getElement()
        ?.querySelector(".gp-dot")
        ?.classList.toggle("is-active", key === activeKey);
      marker.setZIndexOffset(key === activeKey ? 1000 : 0);
    });
  }, [activeKey, filtered]);

  // Show every matching pin whenever the search or filters change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || filtered.length === 0) return;
    map.invalidateSize();
    map.fitBounds(
      L.latLngBounds(filtered.map((s) => [s.lat, s.lng] as [number, number])),
      {
        padding: [60, 60],
        maxZoom: filtered.length === 1 ? 12 : 11,
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spots, query, city, status, type]);

  // Close the card with Escape, the suggestions when clicking elsewhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveKey(null);
        setSuggestOpen(false);
        setFiltersOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.("[data-search-box]"))
        setSuggestOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  const clearAll = () => {
    setQuery("");
    setCity("");
    setStatus("");
    setType("");
    setActiveKey(null);
  };

  const directions = (s: Spot) =>
    `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
  const suggestions = query.trim() ? filtered.slice(0, 6) : [];
  const delay = (ms: number) => ({ transitionDelay: `${ms}ms` });
  const revealCls = `gp-reveal ${revealed ? "is-in" : ""}`;
  const chips: { key: string; label: string }[] = [
    { key: "", label: "All" },
    ...(Object.keys(STATUS) as StatusKey[]).map((k) => ({
      key: k,
      label: STATUS[k].label,
    })),
  ];

  const searchBox = (
    <div
      data-search-box
      className="relative min-w-0 flex-1 md:col-span-2 lg:col-span-1"
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSuggestOpen(true);
        }}
        onFocus={() => setSuggestOpen(true)}
        placeholder="Search name or city"
        aria-label="Search locations"
        className="h-11 w-full rounded-full border line-rule bg-surface pl-11 pr-11 font-body text-sm text-fg outline-none transition-all duration-300 placeholder:text-muted/70 hover:border-signal focus:border-signal focus:shadow-[0_0_0_4px_rgba(2,214,131,0.15)]"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-signal/15 hover:text-fg"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {suggestOpen && suggestions.length > 0 && (
        <ul
          data-lenis-prevent
          className="gp-stagger absolute left-0 right-0 top-full z-[1100] mt-2 max-h-72 overflow-y-auto rounded-2xl border line-rule bg-card p-1.5 shadow-2xl"
        >
          {suggestions.map((s, i) => (
            <li key={s.key} style={step(i)}>
              <button
                type="button"
                onClick={() => select(s)}
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-signal/10"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    background: STATUS[s.status as StatusKey].color,
                  }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[15px] font-semibold">
                    {s.name}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {s.address || s.city}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 -translate-x-1 text-signal opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  const cityPill = (
    <Pill
      label="All cities"
      value={city}
      onChange={setCity}
      options={unique(spots.map((s) => s.city))}
    />
  );
  const typePill = (
    <Pill
      label="All stations"
      value={type}
      onChange={setType}
      options={unique(spots.map((s) => s.stationName))}
    />
  );
  const chipRow = (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => {
        const on = status === c.key;
        const count = c.key
          ? statusCounts[c.key]
          : statusCounts.live +
            statusCounts.installing +
            statusCounts.coming_soon;
        return (
          <button
            key={c.key || "all"}
            type="button"
            onClick={() => setStatus(c.key)}
            aria-pressed={on}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] font-medium transition-all duration-300 hover:-translate-y-px ${
              on
                ? "border-signal bg-signal text-ink shadow-[0_6px_18px_-6px_rgba(2,214,131,0.7)]"
                : "line-rule bg-surface text-fg hover:border-signal"
            }`}
          >
            {c.key && (
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  background: STATUS[c.key as StatusKey].color,
                }}
              />
            )}
            {c.label}
            <span
              className={`font-mono text-[11px] ${on ? "text-ink/70" : "text-muted"}`}
            >
              {count}
            </span>
          </button>
        );
      })}
      {filtersOn && (
        <button
          type="button"
          onClick={clearAll}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-signal"
        >
          <X className="h-3.5 w-3.5" /> Clear
        </button>
      )}
      <span
        className={`${filtersOn ? "" : "ml-auto"} font-mono text-[11px] uppercase tracking-[0.15em] text-muted`}
        aria-live="polite"
      >
        {state === "ready"
          ? `${filtered.length} of ${spots.length} locations`
          : "Loading…"}
      </span>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative overflow-hidden bg-surface pt-24 md:pt-36"
    >
      {/* soft glow behind the section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-signal/10 blur-3xl"
      />

      <div className="container-edit relative">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className={revealCls} style={delay(0)}>
            <p className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-signal-dim dark:text-signal">
              <span className="h-px w-8 bg-signal" /> Our network
            </p>
            <h2 className="max-w-xl font-display text-display-lg font-bold">
              Deployed and running.
            </h2>
          </div>
          <p
            className={`${revealCls} max-w-xs font-body text-muted`}
            style={delay(120)}
          >
            Find a Greenpal station near you. Search, filter, or tap a pin to
            see the details.
          </p>
        </div>
      </div>

      <div className={revealCls} style={delay(200)}>
        <div>
          {/* Map */}
          <div className="relative isolate h-[700px] md:h-[720px]">
            <div ref={containerRef} className="absolute inset-0 z-0" />

            {/* Desktop: search and filters float on the map (can be closed) */}
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              aria-label="Open search and filters"
              className={`absolute left-6 top-6 z-[800] hidden items-center gap-2 rounded-full border line-rule bg-card/80 px-4 py-2.5 text-sm font-medium shadow-xl backdrop-blur-xl transition-all duration-500 hover:border-signal md:flex ${
                panelOpen
                  ? "pointer-events-none -translate-y-2 opacity-0"
                  : "opacity-100"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" /> Search &amp; filters
              {activeFilters > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-signal px-1 font-mono text-[10px] font-bold text-ink">
                  {activeFilters}
                </span>
              )}
            </button>
            <div
              aria-hidden={!panelOpen}
              className={`absolute left-6 right-[400px] top-6 z-[800] hidden space-y-3 rounded-2xl border line-rule bg-card/80 p-4 shadow-2xl backdrop-blur-xl transition-[transform,opacity,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:block lg:right-auto lg:w-[min(720px,calc(100%-440px))] ${
                panelOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-3 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  Search &amp; filters
                </span>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close search and filters"
                  className="flex h-8 w-8 items-center justify-center rounded-full border line-rule bg-surface transition-all duration-300 hover:rotate-90 hover:border-signal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,1fr))]">
                {searchBox}
                {cityPill}
                {typePill}
              </div>
              {chipRow}
            </div>

            {/* Mobile: slim search bar with a Filters button */}
            <div className="absolute left-3 right-3 top-3 z-[800] flex items-center gap-2 md:hidden">
              <div className="flex min-w-0 flex-1 rounded-full bg-card/80 shadow-xl backdrop-blur-xl">
                {searchBox}
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveKey(null);
                  setSuggestOpen(false);
                  setFiltersOpen(true);
                }}
                aria-label="Open filters"
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border line-rule bg-card/80 shadow-xl backdrop-blur-xl transition-transform active:scale-95"
              >
                <SlidersHorizontal className="h-[18px] w-[18px]" />
                {activeFilters > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-signal px-1 font-mono text-[10px] font-bold text-ink">
                    {activeFilters}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile: filters slide down from the top */}
            <div
              aria-hidden={!filtersOpen}
              onClick={() => setFiltersOpen(false)}
              className={`absolute inset-0 z-[900] bg-ink/55 backdrop-blur-[2px] transition-[opacity,visibility] duration-300 md:hidden ${
                filtersOpen ? "visible opacity-100" : "invisible opacity-0"
              }`}
            />
            <div
              role="dialog"
              aria-label="Filters"
              aria-hidden={!filtersOpen}
              className={`absolute inset-x-0 top-0 z-[950] rounded-b-3xl border-b line-rule bg-card/80 p-5 shadow-2xl backdrop-blur-xl transition-[transform,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
                filtersOpen
                  ? "visible translate-y-0"
                  : "invisible -translate-y-full"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">Filters</h3>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Close filters"
                  className="flex h-10 w-10 items-center justify-center rounded-full border line-rule bg-surface transition-all duration-300 hover:rotate-90 hover:border-signal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {cityPill}
                {typePill}
              </div>
              <p className="mb-2 mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                Status
              </p>
              {chipRow}
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={!filtersOn}
                  className="h-12 rounded-full border line-rule px-5 text-sm transition-colors enabled:hover:border-signal disabled:opacity-40"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="h-12 flex-1 rounded-full bg-signal text-sm font-semibold text-ink"
                >
                  Show {filtered.length}{" "}
                  {filtered.length === 1 ? "location" : "locations"}
                </button>
              </div>
            </div>

            {state === "loading" && (
              <div className="absolute inset-0 z-[600] flex items-center justify-center bg-surface/80 font-mono text-xs uppercase tracking-widest text-muted backdrop-blur-sm">
                <span className="animate-pulse">Loading locations…</span>
              </div>
            )}
            {state === "error" && (
              <div className="absolute inset-0 z-[600] flex flex-col items-center justify-center gap-4 bg-surface/90 px-6 text-center backdrop-blur-sm">
                <p className="font-display text-xl font-semibold">
                  We couldn’t load our locations.
                </p>
                <button
                  type="button"
                  onClick={load}
                  className="inline-flex items-center gap-2 rounded-full border border-signal px-5 py-2 text-sm transition-colors hover:bg-signal hover:text-ink"
                >
                  <RefreshCw className="h-4 w-4" /> Try again
                </button>
              </div>
            )}
            {state === "ready" && filtered.length === 0 && (
              <div className="gp-empty absolute inset-x-4 top-1/2 z-[600] mx-auto max-w-sm -translate-y-1/2 rounded-2xl border line-rule bg-card p-6 text-center shadow-2xl">
                <p className="font-display text-xl font-semibold">
                  No locations found
                </p>
                <p className="mt-1 text-sm text-muted">
                  Try a different search, or clear the filters.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 rounded-full border border-signal px-5 py-2 text-sm transition-colors hover:bg-signal hover:text-ink"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Legend */}
            <div className="pointer-events-none absolute bottom-3 left-16 z-[500] hidden items-center gap-4 rounded-full border border-white/10 bg-ink/80 px-4 py-2 text-[11px] text-sand shadow-lg backdrop-blur sm:flex">
              {(Object.keys(STATUS) as StatusKey[]).map((k) => (
                <span key={k} className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: STATUS[k].color }}
                  />
                  {STATUS[k].label}
                </span>
              ))}
            </div>

            {/* Location card */}
            {cardSpot && (
              <article
                aria-label={cardSpot.name}
                aria-hidden={!cardOpen}
                className={`absolute inset-x-0 bottom-0 z-[700] flex max-h-[58%] flex-col overflow-hidden rounded-t-3xl border border-b-0 border-signal/20 bg-ink/70 text-sand backdrop-blur-xl shadow-[0_-20px_60px_-15px_rgba(0,0,0,0.65),0_0_50px_-15px_rgba(2,214,131,0.35)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:inset-x-auto md:bottom-auto md:right-4 md:top-4 md:max-h-[calc(100%-2rem)] md:w-[360px] md:rounded-3xl md:border-b ${
                  cardOpen
                    ? "translate-y-0 opacity-100 md:translate-x-0"
                    : "pointer-events-none translate-y-full opacity-0 md:translate-x-[110%] md:translate-y-0"
                }`}
              >
                <div
                  className="flex shrink-0 touch-none justify-center pb-1 pt-2.5 md:hidden"
                  onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
                  onTouchEnd={(e) => {
                    if (
                      touchY.current !== null &&
                      e.changedTouches[0].clientY - touchY.current > 50
                    )
                      setActiveKey(null);
                    touchY.current = null;
                  }}
                >
                  <span className="h-1 w-10 rounded-full bg-white/25" />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveKey(null)}
                  aria-label="Close"
                  className="absolute right-3 top-3 z-10 flex h-10 w-10 md:h-10 md:w-10 items-center justify-center rounded-full border border-white/20 bg-ink/85 text-sand shadow-lg backdrop-blur transition-all duration-300 hover:rotate-90 hover:bg-signal hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
                <div
                  key={cardSpot.key}
                  data-lenis-prevent
                  className="overflow-y-auto"
                >
                  {cardSpot.image && (
                    <div className="gp-card-img relative aspect-[16/8] md:aspect-[16/10] w-full shrink-0 overflow-hidden bg-ink-soft">
                      <Image
                        src={cardSpot.image}
                        alt={cardSpot.imageAlt || cardSpot.name}
                        fill
                        sizes="360px"
                        className="object-cover"
                        draggable={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
                    </div>
                  )}
                  <div className="gp-stagger relative p-5 pt-4 md:p-6 md:pt-4">
                    <span
                      style={step(0)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
                    >
                      <span className="relative flex h-2 w-2">
                        <span
                          className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                          style={{
                            background:
                              STATUS[cardSpot.status as StatusKey].color,
                          }}
                        />
                        <span
                          className="relative inline-flex h-2 w-2 rounded-full"
                          style={{
                            background:
                              STATUS[cardSpot.status as StatusKey].color,
                          }}
                        />
                      </span>
                      {STATUS[cardSpot.status as StatusKey].label}
                    </span>
                    <h3
                      style={step(1)}
                      className="mt-3 font-display text-xl font-bold leading-tight md:text-2xl tracking-tight text-signal"
                    >
                      {cardSpot.name}
                    </h3>
                    {(cardSpot.venue ||
                      cardSpot.city ||
                      cardSpot.stationName) && (
                      <p
                        style={step(2)}
                        className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-sand/60"
                      >
                        {[cardSpot.stationName, cardSpot.venue, cardSpot.city]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {cardSpot.address && (
                      <p
                        style={step(3)}
                        className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-sand/90"
                      >
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                        {cardSpot.address}
                      </p>
                    )}
                    <p
                      style={step(4)}
                      className="mt-3 text-sm leading-relaxed text-sand/60"
                    >
                      {cardSpot.websiteCopy?.trim() || DEFAULT_DESCRIPTION}
                    </p>
                    {cardSpot.bays > 0 && (
                      <p
                        style={step(5)}
                        className="mt-4 flex items-baseline gap-2 border-t border-white/10 pt-4"
                      >
                        <span className="font-display text-2xl font-bold text-signal">
                          {cardSpot.bays}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-sand/60">
                          charging slots
                        </span>
                      </p>
                    )}
                    <a
                      href={directions(cardSpot)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={step(6)}
                      className="group mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-signal px-5 py-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-sand hover:shadow-[0_12px_30px_-10px_rgba(2,214,131,0.8)]"
                    >
                      Get directions
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
