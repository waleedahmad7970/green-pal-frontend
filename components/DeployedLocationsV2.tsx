"use client";

import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Crosshair,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { fetchLocations, LocationItem } from "@/lib/site/services/locations";

/**
 * "Deployed and running" - design 2: a folded paper map.
 * The map lies on a dark desk, unfolds when it scrolls into view, then the pins drop in.
 * A pin opens a card that unfolds out of it (bottom sheet on phones).
 * The map is drawn from /geo/greenpal-atlas.json (Natural Earth shapes), no map service.
 */

type Spot = LocationItem & { key: string; lat: number; lng: number };

const DEFAULT_DESCRIPTION =
  "Greenpal Pulse station — rent a portable power bank here. Stay charged. Keep moving.";

const STATUS = {
  live: { label: "Deployed", color: "#02d683" },
  installing: { label: "Installing", color: "#f2b84b" },
  coming_soon: { label: "Opening soon", color: "#7fb8ff" },
} as const;
type StatusKey = keyof typeof STATUS;

const PAPER = "#F6F3EC"; // sand
const LAND = "#C4F2DD"; // light tint of signal green // Canada and the United States
const LAND_FAR = "#E0F6EB"; // even lighter // rest of the world
const CARD = "#fffdf6";

// Same guard as the Contact Us map: rough bounds for North America.
const isValidCoordinate = (lat?: number, lng?: number) =>
  typeof lat === "number" && typeof lng === "number" && lat >= 15 && lat <= 75 && lng >= -170 && lng <= -50;

const unique = (values: string[]) =>
  Array.from(new Set(values.map((v) => v.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));

const pinIcon = (color: string, index: number) =>
  L.divIcon({
    className: "gp-leaf-pin",
    html: `<div class="gp-pin2" style="--c:${color};--d:${(index * 0.07).toFixed(2)}s"><span class="gp-pin2-ring"></span><svg viewBox="0 0 30 38" width="30" height="38" aria-hidden="true"><path d="M15 1C7.3 1 1 7.2 1 14.9 1 25 15 37 15 37s14-12 14-22.1C29 7.2 22.7 1 15 1z"/><circle cx="15" cy="14.5" r="5.5"/></svg></div>`,
    iconSize: [30, 38],
    iconAnchor: [15, 37],
  });

// Zig-zag outline of a folded map: `folds` panels, edges offset by `amp` pixels
const foldClip = (folds: number, amp: number) => {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= folds; i++) {
    const x = `${((i / folds) * 100).toFixed(3)}%`;
    top.push(`${x} ${i % 2 ? amp : 0}px`);
    bottom.unshift(`${x} calc(100% - ${i % 2 ? 0 : amp}px)`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
};

const step = (i: number) => ({ "--i": i }) as CSSProperties;

function Pill({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full appearance-none rounded-full border bg-surface pl-4 pr-9 font-body text-sm outline-none transition-all duration-300 hover:-translate-y-px hover:border-signal focus:border-signal focus:shadow-[0_0_0_4px_rgba(2,214,131,0.15)] ${
          value ? "border-signal text-fg" : "line-rule text-muted"
        }`}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </label>
  );
}

// animateOpen={false} shows the map already open (design 3)
export default function DeployedLocationsV2({ animateOpen = true }: { animateOpen?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const touchY = useRef<number | null>(null);

  const [spots, setSpots] = useState<Spot[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [revealed, setRevealed] = useState(false); // heading
  const [opened, setOpened] = useState(!animateOpen); // map has started unfolding
  const [settled, setSettled] = useState(false); // map is fully open: pins may drop in
  const [isWide, setIsWide] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true); // desktop filter bar
  const [filtersOpen, setFiltersOpen] = useState(false); // phone filter panel
  const [cardSpot, setCardSpot] = useState<Spot | null>(null); // phone sheet, kept while it slides out
  const [cardOpen, setCardOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null); // where the desktop card points

  const load = () => {
    setState("loading");
    fetchLocations()
      .then((data: LocationItem[]) => {
        setSpots(
          data
            .filter((l) => l.status !== "offline" && l.status in STATUS)
            .filter((l) => isValidCoordinate(l.coordinates?.lat, l.coordinates?.lng))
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

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Heading fades in; the map unfolds once a good part of it is on screen
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const head = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRevealed(true);
          head.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    const unfold = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        unfold.disconnect();
        setOpened(true);
        timer = window.setTimeout(() => setSettled(true), still || !animateOpen ? 0 : 1500);
      },
      { threshold: 0.3 },
    );
    head.observe(section);
    unfold.observe(stage);
    return () => {
      head.disconnect();
      unfold.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return spots.filter((s) => {
      if (city && s.city !== city) return false;
      if (status && s.status !== status) return false;
      if (type && s.stationName !== type) return false;
      if (!q) return true;
      return [s.name, s.address, s.city, s.venue, s.stationName].some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [spots, query, city, status, type]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { live: 0, installing: 0, coming_soon: 0 };
    filtered.forEach((s) => (c[s.status] += 1));
    return c;
  }, [filtered]);

  const active = spots.find((s) => s.key === activeKey) || null;
  const filtersOn = Boolean(query || city || status || type);
  const activeFilters = [city, status, type].filter(Boolean).length;

  // Phone sheet: slide in and out (kept briefly after closing so it can animate away)
  const activeId = active?.key;
  useEffect(() => {
    if (active && !isWide) {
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
  }, [activeId, isWide]);

  // Move the map so the pin has room for its card
  const flyToSpot = (s: Spot) => {
    const map = mapRef.current;
    if (!map) return;
    const zoom = Math.min(7, Math.max(map.getZoom(), 5));
    const wide = map.getSize().x >= 720;
    // desktop: pin low, card opens above it. phone: pin high, sheet covers the bottom
    const shift = wide ? L.point(0, -(map.getSize().y / 2 - 64)) : L.point(0, 40);
    const target = map.unproject(map.project([s.lat, s.lng], zoom).add(shift), zoom);
    map.flyTo(target, zoom, { duration: 1 });
  };

  const select = (s: Spot | null) => {
    setActiveKey(s ? s.key : null);
    setSuggestOpen(false);
    if (s) flyToSpot(s);
  };

  const fitAll = () => {
    const map = mapRef.current;
    if (!map || filtered.length === 0) return;
    map.invalidateSize();
    map.fitBounds(L.latLngBounds(filtered.map((s) => [s.lat, s.lng] as [number, number])), {
      paddingTopLeft: [50, 110],
      paddingBottomRight: [50, 60],
      maxZoom: 6,
    });
  };

  // Create the paper map once
  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current, {
      preferCanvas: true,
      scrollWheelZoom: false, // the page keeps scrolling normally
      dragging: !L.Browser.mobile, // phones: one finger scrolls the page, two fingers move the map
      zoomControl: false,
      minZoom: 2,
      maxZoom: 7,
      zoomSnap: 0.25,
      maxBounds: [
        [-62, -220],
        [86, 220],
      ],
    });
    mapRef.current = map;
    L.control.zoom({ position: "bottomright" }).addTo(map);
    map.attributionControl.setPrefix(false).addAttribution("Map shapes: Natural Earth");
    map.createPane("labels").style.zIndex = "440";
    map.getPane("labels")!.style.pointerEvents = "none";
    layerRef.current = L.layerGroup().addTo(map);
    map.setView([48, -98], 3);
    map.on("click", () => setActiveKey(null));
    const tagZoom = () => containerRef.current?.classList.toggle("gp-z-names", map.getZoom() >= 4.5);
    map.on("zoomend", tagZoom);

    // Land, with province and state lines for Canada and the United States
    let cancelled = false;
    fetch("/geo/greenpal-atlas.json")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        L.geoJSON(data, {
          interactive: false,
          style: (f) =>
            f?.properties?.k === "s"
              ? { fillColor: LAND, fillOpacity: 1, color: "#02A868", weight: 1, opacity: 0.55 }
              : { fillColor: LAND_FAR, fillOpacity: 1, color: "#02A868", weight: 0.6, opacity: 0.3 },
          onEachFeature: (f) => {
            if (f.properties?.k !== "s" || !f.properties.n) return;
            // name at the middle of the biggest piece
            const polys = (f.geometry as GeoJSON.MultiPolygon).coordinates;
            let best: number[][] = polys[0][0];
            polys.forEach((p) => {
              if (p[0].length > best.length) best = p[0];
            });
            const xs = best.map((c) => c[0]);
            const ys = best.map((c) => c[1]);
            const at: [number, number] = [
              (Math.min(...ys) + Math.max(...ys)) / 2,
              (Math.min(...xs) + Math.max(...xs)) / 2,
            ];
            L.marker(at, {
              pane: "labels",
              interactive: false,
              keyboard: false,
              icon: L.divIcon({ className: "gp-region", html: `<span>${f.properties.n}</span>`, iconSize: [0, 0] }),
            }).addTo(map);
          },
        }).addTo(map);
      })
      .catch((err) => console.error("Map shapes could not load:", err));

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);
    const markers = markersRef.current;
    return () => {
      cancelled = true;
      ro.disconnect();
      map.remove();
      markers.clear();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Pins drop in once the map is open; only the ones matching search and filters
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    markersRef.current.clear();
    if (!settled) return;
    filtered.forEach((s, i) => {
      const marker = L.marker([s.lat, s.lng], {
        icon: pinIcon(STATUS[s.status as StatusKey].color, i),
        keyboard: true,
        alt: s.name,
      })
        .bindTooltip(s.name, { direction: "top", offset: [0, -38], className: "gp-tip", opacity: 1 })
        .on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          select(s);
        })
        .addTo(layer);
      markersRef.current.set(s.key, marker);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, settled]);

  // The chosen pin turns green (kept apart from the pins so they never re-drop)
  useEffect(() => {
    markersRef.current.forEach((marker, key) => {
      marker.getElement()?.querySelector(".gp-pin2")?.classList.toggle("is-active", key === activeKey);
      marker.setZIndexOffset(key === activeKey ? 1000 : 0);
      if (key === activeKey) marker.closeTooltip();
    });
  }, [activeKey, filtered, settled]);

  // Show every matching pin whenever the search or filters change
  useEffect(() => {
    fitAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spots, query, city, status, type]);

  // Desktop: the card opens out of the pin and follows it while the map moves
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !active || !isWide) {
      setAnchor(null);
      return;
    }
    const update = () => {
      const pt = map.latLngToContainerPoint([active.lat, active.lng]);
      setAnchor({ x: pt.x, y: pt.y });
    };
    update();
    map.on("move zoom zoomend resize", update);
    return () => {
      map.off("move zoom zoomend resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, isWide]);

  // Esc closes things; clicking away closes the suggestions
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveKey(null);
        setSuggestOpen(false);
        setFiltersOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.("[data-search-box]")) setSuggestOpen(false);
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

  const directions = (s: Spot) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
  const suggestions = query.trim() ? filtered.slice(0, 6) : [];
  const delay = (ms: number) => ({ transitionDelay: `${ms}ms` });
  const revealCls = `gp-reveal ${revealed ? "is-in" : ""}`;
  const folds = isWide ? 6 : 4;
  const clip = foldClip(folds, opened ? (isWide ? 12 : 8) : 46);

  const stepSpot = (from: Spot, dir: 1 | -1) => {
    const i = filtered.findIndex((s) => s.key === from.key);
    if (i < 0 || filtered.length < 2) return;
    select(filtered[(i + dir + filtered.length) % filtered.length]);
  };

  const searchBox = (
    <div data-search-box className="relative min-w-0 flex-1">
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
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: STATUS[s.status as StatusKey].color }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[15px] font-semibold">{s.name}</span>
                  <span className="block truncate text-xs text-muted">{s.address || s.city}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 -translate-x-1 text-signal opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const same = (v: string) => ({ value: v, label: v });
  const pill = (kind: "city" | "type" | "status", className = "") =>
    kind === "city" ? (
      <Pill className={className} label="All cities" value={city} onChange={setCity} options={unique(spots.map((s) => s.city)).map(same)} />
    ) : kind === "type" ? (
      <Pill className={className} label="All stations" value={type} onChange={setType} options={unique(spots.map((s) => s.stationName)).map(same)} />
    ) : (
      <Pill
        className={className}
        label="Any status"
        value={status}
        onChange={setStatus}
        options={(Object.keys(STATUS) as StatusKey[]).map((k) => ({ value: k, label: STATUS[k].label }))}
      />
    );

  // The card: opens out of the pin on desktop, bottom sheet on phones
  const card = (s: Spot, sheet: boolean) => {
    const at = filtered.findIndex((x) => x.key === s.key);
    // Phone: small card, little picture on the left
    if (sheet) {
      const many = filtered.length > 1 && at >= 0;
      return (
        <div key={s.key} className="relative p-3" style={{ color: "#04231a" }}>
          <button
            type="button"
            onClick={() => setActiveKey(null)}
            aria-label="Close"
            className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-ink shadow transition-colors hover:bg-signal"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex gap-3 pr-9">
            {s.image && (
              <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-black/5">
                <Image src={s.image} alt={s.imageAlt || s.name} fill sizes="68px" className="object-cover" draggable={false} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] opacity-70">
                <span className="h-2 w-2 rounded-full" style={{ background: STATUS[s.status as StatusKey].color }} />
                {STATUS[s.status as StatusKey].label}
              </span>
              <h3 className="mt-0.5 line-clamp-2 font-display text-[15px] font-bold leading-snug">{s.name}</h3>
              {s.address && (
                <div className="mt-0.5 flex items-start gap-1 text-[11px] leading-snug opacity-70">
                  <MapPin className="mt-px h-3 w-3 shrink-0 text-signal-dim" />
                  <span className="line-clamp-2">{s.address}</span>
                </div>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            {many && (
              <button
                type="button"
                onClick={() => stepSpot(s, -1)}
                aria-label="Previous location"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/15"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <a
              href={directions(s)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink text-[13px] font-semibold !text-sand"
            >
              Directions <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            {s.bays > 0 && (
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] opacity-60">
                <b className="font-display text-sm opacity-100">{s.bays}</b> slots
              </span>
            )}
            {many && (
              <button
                type="button"
                onClick={() => stepSpot(s, 1)}
                aria-label="Next location"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/15"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      );
    }
    return (
      <div
        key={s.key}
        className={sheet ? "" : "overflow-hidden rounded-2xl shadow-[0_24px_50px_-12px_rgba(4,35,26,0.55)]"}
        style={{ background: CARD, color: "#04231a" }}
      >
        <div className="relative">
          {s.image ? (
            <div className={`gp-card-img relative w-full overflow-hidden ${sheet ? "aspect-[16/8]" : "aspect-[16/9]"}`}>
              <Image src={s.image} alt={s.imageAlt || s.name} fill sizes="320px" className="object-cover" draggable={false} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            </div>
          ) : (
            <div className="h-12" />
          )}
          <span
            className="absolute bottom-3 left-4 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur"
            style={{ background: "rgba(4,35,26,0.78)" }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" style={{ background: STATUS[s.status as StatusKey].color }} />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: STATUS[s.status as StatusKey].color }} />
            </span>
            {STATUS[s.status as StatusKey].label}
          </span>
          <button
            type="button"
            onClick={() => setActiveKey(null)}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white shadow-lg backdrop-blur transition-all duration-300 hover:rotate-90 hover:bg-signal hover:text-ink"
            style={{ background: "rgba(4,35,26,0.82)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="gp-stagger p-5">
          {(s.stationName || s.venue) && (
            <div style={step(0)} className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal-dim">
              {[s.stationName, s.venue].filter(Boolean).join(" · ")}
            </div>
          )}
          <h3 style={step(1)} className="mt-1 font-display text-xl font-bold leading-tight tracking-tight">
            {s.name}
          </h3>
          {s.address && (
            <div style={step(2)} className="mt-2.5 flex items-start gap-2 text-[13px] leading-relaxed">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal-dim" />
              {s.address}
            </div>
          )}
          <div style={step(3)} className="mt-2 line-clamp-3 text-[13px] leading-relaxed opacity-60">
            {s.websiteCopy?.trim() || DEFAULT_DESCRIPTION}
          </div>
          <div style={step(4)} className="mt-4 flex items-center gap-3">
            {s.bays > 0 && (
              <span className="flex shrink-0 items-baseline gap-1.5 rounded-full border border-black/10 px-3.5 py-2">
                <b className="font-display text-lg leading-none">{s.bays}</b>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-60">slots</span>
              </span>
            )}
            <a
              href={directions(s)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold !text-sand transition-all duration-300 hover:-translate-y-0.5 hover:bg-signal hover:!text-ink hover:shadow-[0_12px_26px_-10px_rgba(2,214,131,0.9)]"
            >
              Directions
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        {filtered.length > 1 && at >= 0 && (
          <div className="flex items-center justify-between border-t border-black/10 px-4 py-2">
            <button
              type="button"
              onClick={() => stepSpot(s, -1)}
              aria-label="Previous location"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 transition-all hover:-translate-x-0.5 hover:border-signal-dim hover:text-signal-dim"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-60">
              {at + 1} / {filtered.length}
            </span>
            <button
              type="button"
              onClick={() => stepSpot(s, 1)}
              aria-label="Next location"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 transition-all hover:translate-x-0.5 hover:border-signal-dim hover:text-signal-dim"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const overlay = `transition-opacity duration-700 ${settled ? "opacity-100" : "pointer-events-none opacity-0"}`;

  return (
    <section ref={sectionRef} id="work" className="relative overflow-hidden bg-surface pt-24 md:pt-36">
      <div className="container-edit relative">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className={revealCls} style={delay(0)}>
            <p className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-signal-dim dark:text-signal">
              <span className="h-px w-8 bg-signal" /> Our network
            </p>
            <h2 className="max-w-xl font-display text-display-lg font-bold">Deployed and running.</h2>
          </div>
          <p className={`${revealCls} max-w-xs font-body text-muted`} style={delay(120)}>
            Unfold the map. Search, filter, or tap a pin to see the details.
          </p>
        </div>
      </div>

      {/* The map, edge to edge */}
      <div className="relative overflow-hidden pb-10 pt-2 md:pb-14">
        <div className="relative">
          <div ref={stageRef} className="relative isolate h-[640px] md:h-[calc(100vh-110px)] md:max-h-[920px] md:min-h-[640px]">
            {/* The folded map */}
            <div
              className="absolute inset-0 transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: opened ? "none" : "scaleX(0.16) rotate(-4deg)" }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-y-5 bg-black/35 blur-xl transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{ clipPath: clip }}
              />
              <div
                className="absolute inset-0 transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{ clipPath: clip, background: PAPER }}
              >
                <div ref={containerRef} className="gp-paper-map absolute inset-0" style={{ background: PAPER }} />

                {/* fold shading and creases */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[450]">
                  {Array.from({ length: folds }, (_, i) => (
                    <div
                      key={`${folds}-${i}`}
                      className="absolute bottom-0 top-0"
                      style={{
                        left: `${(i / folds) * 100}%`,
                        width: `${100 / folds}%`,
                        borderLeft: i ? "1px solid rgba(4,35,26,0.10)" : undefined,
                        background:
                          i % 2
                            ? "linear-gradient(90deg, rgba(4,35,26,0.13), rgba(4,35,26,0) 55%)"
                            : "linear-gradient(90deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 45%, rgba(4,35,26,0.05))",
                      }}
                    >
                      <div
                        className="absolute inset-0 transition-opacity duration-[1400ms]"
                        style={{ background: "rgba(4,35,26,0.45)", opacity: opened ? 0 : i % 2 ? 1 : 0.25 }}
                      />
                    </div>
                  ))}
                  <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(120,95,40,0.22)]" />
                </div>

                {/* printed legend */}
                <div className={`pointer-events-none absolute bottom-6 left-6 z-[460] hidden sm:block ${overlay}`}>
                  <div className="border-[3px] border-double border-[#04231a]/40 px-4 py-3 text-[#04231a]" style={{ background: "rgba(246,243,236,0.94)" }}>
                    <p className="font-mono text-[9px] uppercase tracking-[0.3em] opacity-60">Greenpal</p>
                    <p className="font-display text-base font-bold leading-tight">Network map</p>
                    <ul className="mt-2 space-y-1 text-[11px]">
                      {(Object.keys(STATUS) as StatusKey[]).map((k) => (
                        <li key={k} className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full border border-[#04231a]" style={{ background: STATUS[k].color }} />
                          <span className="flex-1">{STATUS[k].label}</span>
                          <b className="font-mono">{counts[k]}</b>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* compass */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 64"
                  className="pointer-events-none absolute right-5 top-6 z-[460] h-14 w-14 text-[#04231a] transition-opacity duration-700"
                  style={{ opacity: settled ? 0.45 : 0 }}
                >
                  <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="1" />
                  <circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3" />
                  <path d="M32 8l5 24-5 24-5-24z" fill="currentColor" opacity="0.85" />
                  <path d="M8 32l24-5 24 5-24 5z" fill="currentColor" opacity="0.35" />
                </svg>
              </div>
            </div>

            {/* Search, filters and map buttons appear once the map is open */}
            <div className={overlay}>
              <button
                type="button"
                onClick={() => setPanelOpen(true)}
                aria-label="Open search and filters"
                className={`absolute left-6 top-7 z-[800] hidden items-center gap-2 rounded-full border line-rule bg-card/80 px-4 py-2.5 text-sm font-medium shadow-xl backdrop-blur-xl transition-all duration-500 hover:border-signal md:flex ${
                  panelOpen ? "pointer-events-none -translate-y-2 opacity-0" : "opacity-100"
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
                className={`absolute left-6 top-7 z-[800] hidden w-[min(860px,calc(100%-8rem))] items-center gap-2 rounded-full border line-rule bg-card/80 p-1.5 shadow-2xl backdrop-blur-xl transition-[transform,opacity,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:flex ${
                  panelOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"
                }`}
              >
                {searchBox}
                {pill("city", "w-36 shrink-0 lg:w-40")}
                {pill("type", "hidden w-40 shrink-0 lg:block")}
                {pill("status", "w-36 shrink-0 lg:w-40")}
                {filtersOn && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="hidden h-9 shrink-0 items-center gap-1 px-2 font-mono text-[11px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-signal xl:inline-flex"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close search and filters"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border line-rule bg-surface transition-all duration-300 hover:rotate-90 hover:border-signal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Phone: slim search bar and filter button */}
              <div className="absolute left-3 right-3 top-5 z-[800] flex items-center gap-2 md:hidden">
                <div className="flex min-w-0 flex-1 rounded-full bg-card/80 shadow-xl backdrop-blur-xl">{searchBox}</div>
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

              {/* Show all */}
              <button
                type="button"
                onClick={fitAll}
                aria-label="Show all locations"
                className="absolute bottom-[104px] right-[10px] z-[500] flex h-[34px] w-[34px] items-center justify-center rounded-[4px] border-2 border-black/20 bg-white text-ink transition-colors hover:bg-[#f4f4f4]"
              >
                <Crosshair className="h-[18px] w-[18px]" />
              </button>
            </div>

            {/* Phone: filters slide down */}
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
              className={`absolute inset-x-0 top-0 z-[950] rounded-3xl border line-rule bg-card/85 p-5 shadow-2xl backdrop-blur-xl transition-[transform,opacity,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
                filtersOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-8 opacity-0"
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
                {pill("city")}
                {pill("type")}
                {pill("status", "col-span-2")}
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={!filtersOn}
                  className="h-12 rounded-full border line-rule px-5 text-sm transition-colors enabled:hover:border-signal disabled:opacity-40"
                >
                  Clear
                </button>
                <button type="button" onClick={() => setFiltersOpen(false)} className="h-12 flex-1 rounded-full bg-signal text-sm font-semibold text-ink">
                  Show {filtered.length} {filtered.length === 1 ? "location" : "locations"}
                </button>
              </div>
            </div>

            {settled && state === "loading" && (
              <div className="pointer-events-none absolute inset-x-0 bottom-8 z-[600] flex justify-center">
                <span className="animate-pulse rounded-full bg-ink/80 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-sand">
                  Loading locations…
                </span>
              </div>
            )}
            {state === "error" && (
              <div className="absolute inset-x-4 top-1/2 z-[600] mx-auto flex max-w-sm -translate-y-1/2 flex-col items-center gap-4 rounded-2xl border line-rule bg-card p-6 text-center shadow-2xl">
                <p className="font-display text-xl font-semibold">We couldn’t load our locations.</p>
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
                <p className="font-display text-xl font-semibold">No locations found</p>
                <p className="mt-1 text-sm text-muted">Try a different search, or clear the filters.</p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 rounded-full border border-signal px-5 py-2 text-sm transition-colors hover:bg-signal hover:text-ink"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Desktop: location card, opening out of its pin */}
            {anchor && active && isWide && (
              <div
                data-pin-card
                className="absolute z-[700] w-[300px]"
                style={{ left: anchor.x, top: anchor.y - 36, transform: "translate(-50%, -100%)" }}
              >
                <div key={active.key} className="gp-unfold relative">
                  {card(active, false)}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45"
                    style={{ background: CARD }}
                  />
                </div>
              </div>
            )}

            {/* Phone: location sheet */}
            {cardSpot && !isWide && (
              <article
                aria-label={cardSpot.name}
                aria-hidden={!cardOpen}
                className={`absolute inset-x-3 bottom-5 z-[700] flex flex-col overflow-hidden rounded-2xl border border-black/10 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  cardOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"
                }`}
                style={{ background: CARD }}
              >
                <div
                  className="flex shrink-0 touch-none justify-center pb-0 pt-2"
                  onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
                  onTouchEnd={(e) => {
                    if (touchY.current !== null && e.changedTouches[0].clientY - touchY.current > 50) setActiveKey(null);
                    touchY.current = null;
                  }}
                >
                  <span className="h-1 w-8 rounded-full bg-black/15" />
                </div>
                <div data-lenis-prevent className="overflow-y-auto">
                  {card(cardSpot, true)}
                </div>
              </article>
            )}
          </div>
        </div>
      </div>

    </section>
  );
}
