"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Check,
  ChevronDown,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react";
import {
  canBuyProduct,
  colorChoicesOf,
  defaultColorOf,
  discountOf,
  fetchProducts,
  installOfferOf,
  type Product,
} from "@/lib/site/services/productService";
import { MAX_QTY, cartTotal, lineKey, useCartStore } from "@/lib/site/useCartStore";
import { scrollToTarget } from "@/lib/lenisStore";
import EvHeroCarousel from "@/components/ev/EvHeroCarousel";
import {
  AboutHead,
  InstallHelp,
  Process,
  SectionHead,
  StatCards,
} from "@/components/ev/EvSections";
import { useGsapReveal } from "@/components/ev/useGsapReveal";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type EvProduct = Product & { _id?: string };
type Selected = Record<string, string[]>; // filter group key -> chosen values
type SortKey = "featured" | "price-asc" | "price-desc" | "name";

const NO_IMAGE =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%239ca3af'%3ENo Image%3C/text%3E%3C/svg%3E";

const money = (n: number) =>
  `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const keyOf = (s: string) => s.trim().toLowerCase();

// A picture that shows a moving grey placeholder until it has loaded
function SkeletonImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      {!loaded && <span className="ev-skeleton absolute inset-0" aria-hidden />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={failed ? NO_IMAGE : src || NO_IMAGE}
        alt={alt}
        loading="lazy"
        decoding="async"
        // a picture already in the browser cache is complete before React attaches onLoad
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`${className} transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}

// Product popup on card click. Off for now, so cards open the product details page; set to true to bring it back.
const SHOW_POPUP = false;

const priceOf = (p: EvProduct) => Number(p.price) || 0;
const canBuy = canBuyProduct;
const hasInstall = (p: EvProduct) => !!installOfferOf(p);
const attrsOf = (p: EvProduct) =>
  (p.attributes || []).filter((a) => a?.group?.trim() && a?.value?.trim());
const hasAttr = (p: EvProduct, group: string, value: string) =>
  attrsOf(p).some((a) => keyOf(a.group) === group && keyOf(a.value) === value);

// The filters live in the address bar too, so a filtered list can be shared or bookmarked
function readUrl() {
  const q = new URLSearchParams(window.location.search);
  const selected: Selected = {};
  for (const f of q.getAll("f")) {
    const cut = f.indexOf(":");
    if (cut < 1) continue;
    const g = f.slice(0, cut);
    (selected[g] ||= []).push(f.slice(cut + 1));
  }
  const sort = q.get("sort") as SortKey | null;
  return {
    search: q.get("q") || "",
    category: q.get("cat") || "",
    sort:
      sort && ["price-asc", "price-desc", "name"].includes(sort)
        ? sort
        : ("featured" as SortKey),
    install: q.get("install") === "1",
    selected,
  };
}

export default function EvProductsPage() {
  const [products, setProducts] = useState<EvProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(""); // "" = all
  const [selected, setSelected] = useState<Selected>({});
  const [install, setInstall] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [drawer, setDrawer] = useState(false); // phone filter panel
  // product details popup
  const [detail, setDetail] = useState<EvProduct | null>(null);
  const [qty, setQty] = useState(1);
  const [withIns, setWithIns] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false); // phones: the details table starts closed
  // filter sections the visitor opened or closed by hand (Categories starts open, the rest closed)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [urlReady, setUrlReady] = useState(false);

  const router = useRouter();
  const addToCart = useCartStore((s) => s.addItem);
  const setCartQuantity = useCartStore((s) => s.setQuantity);
  const setCartInstallation = useCartStore((s) => s.setInstallation);
  const cartItems = useCartStore((s) => s.items);
  // how many of a product are in the cart, all colours together (0 until the saved cart is loaded in the browser)
  const inCart = (p: EvProduct) =>
    urlReady ? cartItems.filter((i) => i.productId === p._id).reduce((s, i) => s + i.quantity, 0) : 0;

  useEffect(() => {
    const u = readUrl();
    setSearch(u.search);
    setCategory(u.category);
    setSelected(u.selected);
    setInstall(u.install);
    setSort(u.sort);
    setUrlReady(true);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    // Start from the current address so tags this page does not own (utm_*, fbclid,
    // gclid...) stay in place for ad tracking; only the filter keys are rewritten.
    const q = new URLSearchParams(window.location.search);
    for (const key of ["q", "cat", "f", "install", "sort"]) q.delete(key);
    if (search.trim()) q.set("q", search.trim());
    if (category) q.set("cat", category);
    for (const [g, values] of Object.entries(selected))
      for (const v of values) q.append("f", `${g}:${v}`);
    if (install) q.set("install", "1");
    if (sort !== "featured") q.set("sort", sort);
    const next = q.toString();
    // keep any "#section" part, so links like /ev-products#install-help still work
    window.history.replaceState(
      null,
      "",
      (next ? `?${next}` : window.location.pathname) + window.location.hash,
    );
  }, [urlReady, search, category, selected, install, sort]);

  // A link to a section of this page (for example from the home page banner): scroll there once it exists
  useEffect(() => {
    if (loading || !window.location.hash) return;
    const t = window.setTimeout(
      () => scrollToTarget(window.location.hash, 0),
      150,
    );
    return () => window.clearTimeout(t);
  }, [loading]);

  useEffect(() => {
    let alive = true;
    fetchProducts()
      .then((all: EvProduct[]) => {
        if (alive)
          setProducts(
            all.filter(
              (p) =>
                p.productLine === "ev" &&
                (p as { isActive?: boolean }).isActive !== false &&
                canBuy(p),
            ),
          );
      })
      .catch(() => alive && setError(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  // Close the phone filter panel with Escape, and stop the page behind it from scrolling
  useEffect(() => {
    if (!drawer && !detail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDrawer(false);
      setDetail(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [drawer, detail]);

  // Filter groups are built from the tags the admin put on the products
  const groups = useMemo(() => {
    const map = new Map<
      string,
      { key: string; label: string; options: Map<string, string> }
    >();
    for (const p of products) {
      for (const a of attrsOf(p)) {
        const gk = keyOf(a.group);
        if (!map.has(gk))
          map.set(gk, { key: gk, label: a.group.trim(), options: new Map() });
        const g = map.get(gk)!;
        if (!g.options.has(keyOf(a.value)))
          g.options.set(keyOf(a.value), a.value.trim());
      }
    }
    return [...map.values()].map((g) => ({
      key: g.key,
      label: g.label,
      options: [...g.options]
        .map(([key, label]) => ({ key, label }))
        .sort((a, b) =>
          a.label.localeCompare(b.label, undefined, { numeric: true }),
        ),
    }));
  }, [products]);

  const categories = useMemo(
    () =>
      [
        ...new Set(
          products.map((p) => p.category?.trim()).filter(Boolean) as string[],
        ),
      ].sort(),
    [products],
  );
  const anyInstall = useMemo(() => products.some(hasInstall), [products]);

  // `skip` leaves one filter out, which is how the numbers beside each option are counted
  const matches = (p: EvProduct, skip?: string) => {
    const q = keyOf(search);
    if (
      q &&
      !`${p.model} ${p.productName} ${p.category}`.toLowerCase().includes(q)
    )
      return false;
    if (skip !== "category" && category && p.category?.trim() !== category)
      return false;
    if (skip !== "install" && install && !hasInstall(p)) return false;
    for (const [g, values] of Object.entries(selected)) {
      if (g === skip || values.length === 0) continue;
      if (!values.some((v) => hasAttr(p, g, v))) return false; // any value inside a group, every group
    }
    return true;
  };

  const visible = useMemo(() => {
    const list = products.filter((p) => matches(p));
    const price = (p: EvProduct, missing: number) =>
      canBuy(p) ? priceOf(p) : missing;
    if (sort === "price-asc")
      list.sort((a, b) => price(a, Infinity) - price(b, Infinity));
    if (sort === "price-desc") list.sort((a, b) => price(b, -1) - price(a, -1));
    if (sort === "name")
      list.sort((a, b) => a.productName.localeCompare(b.productName));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, search, category, selected, install, sort]);

  // product cards fade up row by row (home page style); runs again when the list changes
  const gridRef = useRef<HTMLUListElement>(null);
  useGsapReveal(gridRef, [loading, visible.map((p) => p._id || p.model).join("|")]);
  // the sections below the products move when the list loads or is filtered: re-measure their animations
  useEffect(() => {
    if (loading) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [loading, visible.length]);

  const toggle = (group: string, value: string) =>
    setSelected((s) => {
      const cur = s[group] || [];
      const next = cur.includes(value)
        ? cur.filter((v) => v !== value)
        : [...cur, value];
      const out = { ...s, [group]: next };
      if (next.length === 0) delete out[group];
      return out;
    });

  const chips: { label: string; clear: () => void }[] = [
    ...(category ? [{ label: category, clear: () => setCategory("") }] : []),
    ...groups.flatMap((g) =>
      (selected[g.key] || []).map((v) => ({
        label: g.options.find((o) => o.key === v)?.label || v,
        clear: () => toggle(g.key, v),
      })),
    ),
    ...(install
      ? [{ label: "Installation available", clear: () => setInstall(false) }]
      : []),
  ];
  const clearAll = () => {
    setCategory("");
    setSelected({});
    setInstall(false);
    setSearch("");
  };

  // Banner and category tile buttons: show only that part of the shop, then scroll to it
  // the sections carry their own scroll margin for the fixed header, so no extra offset here
  const showShop = () =>
    window.setTimeout(() => scrollToTarget("#shop", 0), 30);
  const pickCategory = (c: string) => {
    setSelected({});
    setInstall(false);
    setSearch("");
    setCategory(c);
    showShop();
  };
  const goToShop = () => scrollToTarget("#shop", 0);
  // show only products that offer installation
  const showInstallProducts = () => {
    setSelected({});
    setSearch("");
    setCategory("");
    setInstall(true);
    showShop();
  };

  // With the popup on, a normal click on a card opens it; Ctrl/Cmd/middle click still opens the full page in a new tab
  const openDetail = (e: React.MouseEvent, p: EvProduct) => {
    // Popup hidden for now: the link opens the product details page instead
    if (!SHOW_POPUP) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    setQty(1);
    setSpecsOpen(false);
    setWithIns(!!p.installation?.required && hasInstall(p));
    setDetail(p);
  };

  // Put the product in the cart (with its installation offer, if any, in the default colour:
  // Black when offered; the customer can change the colour in the cart)
  const addLine = (p: EvProduct, quantity: number, wantInstall: boolean) => {
    const offer = installOfferOf(p);
    const colors = colorChoicesOf(p);
    addToCart(
      {
        productId: p._id as string,
        model: p.model,
        name: p.productName,
        image: p.image,
        price: priceOf(p),
        installation: offer,
        withInstallation: !!offer && (offer.required || wantInstall),
        color: defaultColorOf(p),
        colors,
      },
      quantity,
    );
  };

  const quickAdd = (p: EvProduct, quantity = 1, wantInstall = false) => {
    addLine(p, quantity, wantInstall);
    const colors = colorChoicesOf(p);
    toast.success(`${p.productName}${colors.length > 1 ? ` (${defaultColorOf(p)})` : ""} added to cart`);
  };

  // Buy now: put exactly the chosen quantity of this product in the cart, then go to checkout.
  // (Anything already in the cart is paid for together; the checkout page asks for a login if needed.)
  const buyNow = (p: EvProduct, quantity: number, wantInstall: boolean) => {
    const key = lineKey({ productId: p._id as string, color: defaultColorOf(p) });
    if (cartItems.some((i) => lineKey(i) === key)) {
      setCartQuantity(key, quantity);
      if (hasInstall(p)) setCartInstallation(key, !!p.installation?.required || wantInstall);
    } else {
      addLine(p, quantity, wantInstall);
    }
    setDetail(null);
    router.push("/checkout");
  };

  const checkRow = (
    label: string,
    checked: boolean,
    count: number,
    onChange: () => void,
  ) => (
    <label
      key={label}
      className={`flex items-center gap-3 py-1.5 font-body text-sm ${count === 0 && !checked ? "opacity-40" : "cursor-pointer hover:text-[#02a868]"}`}
    >
      <span
        className={`h-[18px] w-[18px] shrink-0 rounded-md border flex items-center justify-center transition-colors ${
          checked ? "bg-[#02d683] border-[#02d683]" : "line-rule bg-surface"
        }`}
      >
        {checked && <Check className="h-3 w-3 text-ink" strokeWidth={3} />}
      </span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={count === 0 && !checked}
        onChange={onChange}
      />
      <span className="flex-1 min-w-0 truncate">{label}</span>
      <span className="text-xs text-muted tabular-nums">{count}</span>
    </label>
  );

  // One collapsible filter section. `active` = how many choices are ticked inside it.
  const section = (
    key: string,
    label: string,
    active: number,
    body: React.ReactNode,
    first = false,
  ) => {
    const open = openSections[key] ?? (key === "categories" || active > 0);
    return (
      <div key={key} className={first ? "" : "border-t line-rule"}>
        <h3>
          <button
            type="button"
            onClick={() => setOpenSections((s) => ({ ...s, [key]: !open }))}
            aria-expanded={open}
            className="w-full flex items-center justify-between gap-3 py-4 font-display font-bold text-sm text-left"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="truncate">{label}</span>
              {active > 0 && (
                <span className="h-5 min-w-5 px-1.5 rounded-full bg-[#02d683] text-ink font-body text-[11px] font-bold inline-flex items-center justify-center">
                  {active}
                </span>
              )}
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            />
          </button>
        </h3>
        <div
          className={`grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div className={`overflow-hidden ${open ? "" : "invisible"}`}>
            <div className="pb-4">{body}</div>
          </div>
        </div>
      </div>
    );
  };

  // Same filter list for the desktop sidebar and the phone panel
  const filters = (
    <div>
      {categories.length > 1 &&
        section(
          "categories",
          "Categories",
          category ? 1 : 0,
          <ul className="space-y-1">
            {["", ...categories].map((c) => {
              const count = products.filter(
                (p) =>
                  matches(p, "category") && (!c || p.category?.trim() === c),
              ).length;
              return (
                <li key={c || "all"}>
                  <button
                    type="button"
                    onClick={() => setCategory(c)}
                    aria-pressed={category === c}
                    className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 font-body text-sm text-left transition-colors ${
                      category === c
                        ? "bg-[#02d683]/15 text-[#02a868] font-bold"
                        : "hover:bg-surface"
                    }`}
                  >
                    <span className="truncate">{c || "All products"}</span>
                    <span className="text-xs text-muted tabular-nums">
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>,
          true,
        )}

      {groups.map((g, i) =>
        section(
          `g:${g.key}`,
          g.label,
          (selected[g.key] || []).length,
          g.options.map((o) =>
            checkRow(
              o.label,
              (selected[g.key] || []).includes(o.key),
              products.filter(
                (p) => matches(p, g.key) && hasAttr(p, g.key, o.key),
              ).length,
              () => toggle(g.key, o.key),
            ),
          ),
          categories.length <= 1 && i === 0,
        ),
      )}

      {anyInstall &&
        section(
          "service",
          "Service",
          install ? 1 : 0,
          checkRow(
            "Installation available",
            install,
            products.filter((p) => matches(p, "install") && hasInstall(p))
              .length,
            () => setInstall((v) => !v),
          ),
          categories.length <= 1 && groups.length === 0,
        )}
    </div>
  );

  return (
    <main className="min-h-screen bg-surface transition-colors duration-300 pt-20 pb-24 md:pb-32">
      {/* dark banner slider (3 slides), straight under the header */}
      <EvHeroCarousel
        onExplore={() => goToShop()}
      />

      <div className="container-edit max-w-7xl mx-auto">
        <header id="shop" className="pt-16 md:pt-24 scroll-mt-20">
          <SectionHead
            eyebrow="The full range"
            title="EV charging"
            accent="products."
            text="Chargers and accessories for home and business. Filter by what matters to you, then open a product for full details."
          />
        </header>

        {/* Search, sort and the phone filter button */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search EV products..."
              aria-label="Search EV products"
              className="w-full h-14 pl-12 pr-5 rounded-full bg-card border line-rule font-body text-[15px] shadow-sm shadow-black/[0.03] focus:outline-none focus:border-[#02d683] focus:ring-4 focus:ring-[#02d683]/15 transition-all"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label="Open filters"
              className="lg:hidden inline-flex items-center gap-2 h-14 px-5 rounded-full bg-card border line-rule font-body text-sm font-bold"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {chips.length > 0 && (
                <span className="min-w-[20px] h-5 px-1 rounded-full bg-[#02d683] text-ink text-xs flex items-center justify-center">
                  {chips.length}
                </span>
              )}
            </button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort products"
              className="flex-1 sm:flex-none h-14 px-5 rounded-full bg-card border line-rule font-body text-sm font-bold focus:outline-none focus:border-[#02d683]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-8 items-start">
          {/* Desktop filters */}
          <aside
            className="hidden lg:block sticky top-28 border line-rule bg-card rounded-3xl p-7 shadow-sm shadow-black/[0.03] max-h-[calc(100vh-8.5rem)] overflow-y-auto no-scrollbar"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-lg">Filters</h2>
              {(chips.length > 0 || search) && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="font-body text-sm text-[#02a868] hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            {loading ? (
              <div aria-hidden>
                <div className="ev-skeleton h-4 w-24 rounded mb-4" />
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <div
                      className="ev-skeleton h-4 rounded"
                      style={{ width: `${55 + ((i * 17) % 30)}%` }}
                    />
                    <div className="ev-skeleton h-4 w-5 rounded" />
                  </div>
                ))}
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="border-t line-rule mt-3 pt-4 flex items-center justify-between"
                  >
                    <div className="ev-skeleton h-4 w-28 rounded" />
                    <div className="ev-skeleton h-4 w-4 rounded" />
                  </div>
                ))}
              </div>
            ) : (
              filters
            )}
          </aside>

          <section aria-live="polite">
            <div className="flex flex-wrap items-center gap-2 mb-5 min-h-[32px]">
              <p className="font-body text-sm text-muted mr-2">
                {loading
                  ? "Loading..."
                  : `${visible.length} product${visible.length === 1 ? "" : "s"}`}
              </p>
              {chips.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={c.clear}
                  aria-label={`Remove filter ${c.label}`}
                  className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#02d683]/15 text-[#02a868] font-body text-xs font-bold hover:bg-[#02d683]/25"
                >
                  {c.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    aria-hidden
                    className="flex flex-col border line-rule bg-card rounded-2xl sm:rounded-3xl overflow-hidden"
                  >
                    <div className="ev-skeleton aspect-square w-full" />
                    <div className="p-3 sm:p-5">
                      <div className="ev-skeleton h-4 sm:h-5 w-4/5 rounded" />
                      <div className="ev-skeleton h-3 w-1/3 rounded mt-2" />
                      <div className="hidden sm:flex gap-1.5 mt-4">
                        <div className="ev-skeleton h-6 w-20 rounded-full" />
                        <div className="ev-skeleton h-6 w-14 rounded-full" />
                      </div>
                      <div className="ev-skeleton h-5 sm:h-6 w-1/2 rounded mt-4 sm:mt-6" />
                      <div className="flex gap-1.5 sm:gap-2 mt-3 sm:mt-4">
                        <div className="ev-skeleton h-9 sm:h-11 flex-1 rounded-full" />
                        <div className="ev-skeleton h-9 w-9 sm:h-11 sm:w-11 rounded-full shrink-0" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="border line-rule bg-card rounded-3xl p-10 text-center">
                <h3 className="font-display text-2xl mb-2">
                  Could not load products
                </h3>
                <p className="font-body text-muted">
                  Please refresh the page or try again in a moment.
                </p>
              </div>
            ) : products.length === 0 ? (
              <div className="border line-rule bg-card rounded-3xl p-10 text-center">
                <h3 className="font-display text-2xl mb-2">
                  EV products are coming soon
                </h3>
                <p className="font-body text-muted mb-6">
                  Tell us what you need and we will get back to you.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform"
                >
                  Contact us
                </Link>
              </div>
            ) : visible.length === 0 ? (
              <div className="border line-rule bg-card rounded-3xl p-10 text-center">
                <h3 className="font-display text-2xl mb-2">
                  No products match
                </h3>
                <p className="font-body text-muted mb-6">
                  Try removing a filter or changing your search.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <ul ref={gridRef} className="gsap-batch grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {visible.map((p, i) => {
                  const href = `/products/${encodeURIComponent(p.model.toLowerCase())}`;
                  const off = discountOf(p);
                  return (
                    <li
                      key={p._id || p.model}
                      className="group flex flex-col border line-rule bg-card rounded-2xl sm:rounded-[28px] overflow-hidden transition-[border-color,box-shadow] duration-500 hover:border-[#02d683]/60 hover:shadow-2xl hover:shadow-[#04231A]/10"
                    >
                      <div className="relative">
                      <Link
                        href={href}
                        onClick={(e) => openDetail(e, p)}
                        className="relative aspect-[4/3] sm:aspect-square w-full bg-white border-b line-rule flex items-center justify-center overflow-hidden"
                      >
                        <SkeletonImage
                          key={p.image}
                          src={p.image}
                          alt={p.productName}
                          className="relative w-full h-full object-contain group-hover:scale-105 [transition-property:transform,opacity]"
                        />
                        {p.badge?.trim() && (
                          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 max-w-[70%] truncate px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-ink text-sand font-body text-[10px] sm:text-[11px] font-bold tracking-wide">
                            {p.badge.trim()}
                          </span>
                        )}
                        {off > 0 && (
                          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[#02d683] text-ink font-body text-[10px] sm:text-[11px] font-bold">
                            -{off}%
                          </span>
                        )}
                      </Link>
                      {/* add to cart, on the picture at the bottom right */}
                      {canBuy(p) && (
                        <button
                          type="button"
                          onClick={() => quickAdd(p)}
                          aria-label={inCart(p) > 0 ? `${p.productName} is in your cart (${inCart(p)}). Add one more` : `Add ${p.productName} to cart`}
                          title={inCart(p) > 0 ? `In your cart (${inCart(p)}). Click to add one more` : "Add to cart"}
                          data-in-cart={inCart(p) > 0 ? "true" : undefined}
                          className={`absolute bottom-2 right-2 sm:bottom-3 sm:right-3 h-9 w-9 sm:h-11 sm:w-11 rounded-full border flex items-center justify-center shadow-lg shadow-black/10 sm:backdrop-blur transition-all hover:scale-105 ${
                            inCart(p) > 0
                              ? "bg-[#02d683] text-ink border-[#02d683]"
                              : "bg-white/90 text-ink border-black/5 hover:bg-[#02d683]"
                          }`}
                        >
                          <ShoppingCart className="h-4 w-4" />
                          {inCart(p) > 0 && (
                            <span className="absolute -top-1 -right-1 h-[18px] min-w-[18px] px-1 rounded-full bg-ink text-sand font-body text-[10px] font-bold flex items-center justify-center">
                              {inCart(p)}
                            </span>
                          )}
                        </button>
                      )}
                      </div>

                      <div className="flex flex-col flex-grow p-4 sm:p-5">
                        <Link
                          href={href}
                          onClick={(e) => openDetail(e, p)}
                          className="block"
                        >
                          <h3 className="font-display font-bold text-lg leading-snug group-hover:text-[#02a868] transition-colors">
                            {p.productName}
                          </h3>
                          <p className="font-body text-xs text-muted mt-0.5">
                            {p.model}
                          </p>
                        </Link>

                        {hasInstall(p) && (
                          <p className="font-body text-[11px] sm:text-xs text-[#02a868] mt-2 inline-flex items-center gap-1 sm:gap-1.5">
                            <Wrench className="h-3.5 w-3.5" /> Installation
                            available
                          </p>
                        )}

                        <div className="mt-auto pt-3 sm:pt-5">
                          {priceOf(p) > 0 ? (
                            <p className="flex flex-wrap items-baseline gap-x-2">
                              <span className="font-display font-extrabold text-xl">
                                {money(priceOf(p))}
                              </span>
                              <span className="font-body text-xs text-muted">
                                CAD
                              </span>
                              {off > 0 && (
                                <span className="font-body text-xs sm:text-sm text-muted line-through">
                                  {money(Number(p.compareAtPrice))}
                                </span>
                              )}
                            </p>
                          ) : (
                            <p className="font-display font-bold text-base text-muted">
                              Price on request
                            </p>
                          )}

                          <div className="flex flex-row gap-2 mt-4">
                            {canBuy(p) ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => buyNow(p, 1, false)}
                                  className="flex-[1.6] min-w-0 inline-flex items-center justify-center h-11 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm whitespace-nowrap hover:scale-[1.02] transition-transform"
                                >
                                  Buy now
                                </button>
                                <Link
                                  href={href}
                                  onClick={(e) => openDetail(e, p)}
                                  className="flex-1 min-w-0 inline-flex items-center justify-center h-11 px-3 rounded-full border line-rule font-body text-[13px] text-muted whitespace-nowrap hover:text-current hover:border-[#02d683] transition-colors"
                                >
                                  View details
                                </Link>
                              </>
                            ) : (
                              <Link
                                href={href}
                                onClick={(e) => openDetail(e, p)}
                                className="flex-1 min-w-0 inline-flex items-center justify-center h-10 sm:h-11 rounded-full bg-[#02d683] text-ink font-display font-bold text-xs sm:text-sm whitespace-nowrap hover:scale-[1.02] transition-transform"
                              >
                                View &amp; inquire
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="container-edit max-w-7xl mx-auto">
        {/* about heading and figure cards */}
        <section aria-label="Why Greenpal" className="pt-16 md:pt-24">
          <AboutHead />
          <StatCards products={products} loading={loading} />
        </section>
      </div>

      {/* full-width black installation band */}
      {!loading && (
        <section
          id="install-help"
          aria-label="Installation help"
          className="mt-20 md:mt-28 scroll-mt-20"
        >
          <InstallHelp
            products={products}
            onShopInstall={showInstallProducts}
          />
        </section>
      )}

      {/* full-width dark band */}
      <section
        id="how-it-works"
        aria-labelledby="ev-how"
        className="mt-24 md:mt-36 scroll-mt-20"
      >
        <Process
          onShop={() => goToShop()}
        />
      </section>

      {/* Phone filter panel */}
      <div
        className={`lg:hidden fixed inset-0 z-[1100] ${drawer ? "" : "pointer-events-none"}`}
        aria-hidden={!drawer}
      >
        <div
          onClick={() => setDrawer(false)}
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`}
        />
        <div
          role="dialog"
          aria-label="Filters"
          className={`absolute inset-y-0 left-0 w-[85vw] max-w-sm flex flex-col bg-card border-r line-rule shadow-2xl transition-transform duration-300 ${
            drawer ? "translate-x-0" : "-translate-x-full invisible"
          }`}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b line-rule">
            <h2 className="font-display font-bold text-lg">Filters</h2>
            <div className="flex items-center gap-4">
              {chips.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="font-body text-sm text-[#02a868]"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close filters"
                className="h-9 w-9 rounded-full border line-rule flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div
            className="flex-1 overflow-y-auto no-scrollbar px-6 py-5"
            data-lenis-prevent
          >
            {filters}
          </div>
          <div className="px-6 py-4 border-t line-rule">
            <button
              type="button"
              onClick={() => setDrawer(false)}
              className="w-full h-12 rounded-full bg-[#02d683] text-ink font-display font-bold"
            >
              Show {visible.length} product{visible.length === 1 ? "" : "s"}
            </button>
          </div>
        </div>
      </div>

      {/* Product details popup */}
      {detail &&
        (() => {
          const p = detail;
          const off = discountOf(p);
          const x = p as unknown as Record<string, unknown>;
          const text = (v: unknown) =>
            Array.isArray(v)
              ? v.filter(Boolean).join(", ")
              : v == null
                ? ""
                : String(v).trim();
          // filter tags grouped: "Features: Wi-Fi, App control"
          const tagRows = [
            ...attrsOf(p).reduce(
              (m, a) =>
                m.set(a.group.trim(), [
                  ...(m.get(a.group.trim()) || []),
                  a.value.trim(),
                ]),
              new Map<string, string[]>(),
            ),
          ].map(([label, values]) => ({ label, value: values.join(", ") }));
          const rows = [
            { label: "Category", value: text(p.category) },
            { label: "Power", value: text(x.capacity) },
            { label: "Input", value: text(x.inputOutput) },
            ...tagRows,
            {
              label: "Ports",
              value: Number(x.slots) > 0 ? String(x.slots) : "",
            },
            { label: "Color", value: text(x.colors) },
            { label: "Material", value: text(x.shellMaterial) },
            { label: "Size", value: text(x.size) },
            { label: "Weight", value: text(x.weight) },
            { label: "Certification", value: text(x.certification) },
          ].filter((r) => r.value);
          const ins = installOfferOf(p);
          // same sum the cart and checkout use
          const total = cartTotal([
            { productId: "", model: "", name: "", image: "", price: priceOf(p), quantity: qty, installation: ins, withInstallation: withIns },
          ]);
          return (
            <div className="fixed inset-0 z-[1100] flex items-center justify-center p-3 md:p-6">
              <div
                onClick={() => setDetail(null)}
                className="absolute inset-0 bg-black/60"
              />
              {/* Desktop: picture left, details right. Phones: stacked, picture on top. The picture is about 40% of the popup and the details about 60%; the popup grows when "Product details" is opened. */}
              <div
                role="dialog"
                aria-modal="true"
                aria-label={p.productName}
                data-lenis-prevent
                className="ev-sheet relative w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] overflow-hidden md:max-h-[92vh] md:overflow-y-auto no-scrollbar bg-card border line-rule rounded-[4px] shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  aria-label="Close details"
                  className="absolute top-2 right-2 md:top-3 md:right-3 z-10 h-7 w-7 md:h-10 md:w-10 rounded-full bg-card border line-rule flex items-center justify-center hover:border-[#02d683] transition-colors"
                >
                  <X className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2 md:min-h-full">
                  <div className="relative bg-white border-b md:border-b-0 md:border-r line-rule h-[30dvh] md:h-auto md:min-h-[420px]">
                    <SkeletonImage
                      key={p._id || p.model}
                      src={p.image}
                      alt={p.productName}
                      className="absolute inset-0 w-full h-full object-contain p-2 md:p-8"
                    />
                    {p.badge?.trim() && (
                      <span className="absolute top-2 left-2 md:top-4 md:left-4 max-w-[calc(100%-1rem)] truncate px-2 md:px-3 py-0.5 md:py-1 rounded-full bg-ink text-sand font-body text-[9px] md:text-[11px] font-bold tracking-wide">
                        {p.badge.trim()}
                      </span>
                    )}
                  </div>

                  <div
                    className="min-w-0 max-h-[57dvh] overflow-y-auto no-scrollbar md:max-h-none md:overflow-visible bg-surface p-3 md:p-7"
                    data-lenis-prevent
                  >
                    <p className="font-body text-[9px] md:text-xs font-bold uppercase tracking-widest text-[#02a868] pr-7 md:pr-10">
                      {p.category}
                    </p>
                    <h2 className="font-display font-extrabold text-sm md:text-3xl leading-tight mt-0.5 md:mt-1 pr-7 md:pr-10">
                      {p.productName}
                    </h2>
                    <p className="font-body text-[10px] md:text-xs text-muted mt-0.5 md:mt-1">
                      Model {p.model}
                    </p>

                    <p className="flex flex-wrap items-baseline gap-x-1 md:gap-x-2 mt-2 md:mt-4">
                      <span className="font-display font-extrabold text-lg md:text-3xl">
                        {money(priceOf(p))}
                      </span>
                      <span className="font-body text-[10px] md:text-sm text-muted">
                        CAD
                      </span>
                      {off > 0 && (
                        <>
                          <span className="font-body text-[10px] md:text-base text-muted line-through">
                            {money(Number(p.compareAtPrice))}
                          </span>
                          <span className="px-1.5 md:px-2 py-0.5 rounded-full bg-[#02d683] text-ink font-body text-[9px] md:text-[11px] font-bold">
                            -{off}%
                          </span>
                        </>
                      )}
                    </p>

                    {rows.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSpecsOpen((v) => !v)}
                        aria-expanded={specsOpen}
                        className="md:hidden mt-3 w-full flex items-center justify-between gap-2 border-t border-b line-rule py-3 font-display font-bold text-xs text-left"
                      >
                        Product details
                        <ChevronDown
                          className={`h-4 w-4 text-muted transition-transform duration-300 ${specsOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                    {rows.length > 0 && (
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out md:grid-rows-[1fr] md:opacity-100 ${
                          specsOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <dl
                          className={`overflow-hidden min-h-0 md:visible md:mt-5 md:border-t line-rule ${specsOpen ? "" : "invisible"}`}
                        >
                          {rows.map((r) => (
                            <div
                              key={r.label}
                              className="flex justify-between gap-3 md:gap-4 py-2 md:py-2.5 border-b line-rule font-body text-xs md:text-sm"
                            >
                              <dt className="text-muted shrink-0">{r.label}</dt>
                              <dd className="font-bold text-right">
                                {r.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    {ins && (
                      <label
                        className={`mt-3 md:mt-5 flex items-start gap-2.5 md:gap-3 rounded-xl md:rounded-2xl border line-rule p-3 md:p-4 ${ins.required ? "" : "cursor-pointer hover:border-[#02d683]"} transition-colors`}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 md:mt-1 h-4 w-4 shrink-0 accent-[#02d683]"
                          checked={!!ins.required || withIns}
                          disabled={!!ins.required}
                          onChange={(e) => setWithIns(e.target.checked)}
                        />
                        <span className="font-body text-xs md:text-sm min-w-0">
                          <span className="font-bold md:flex md:items-center md:gap-1.5">
                            <Wrench className="hidden md:block h-3.5 w-3.5 text-[#02a868]" />
                            {ins.required
                              ? "Installation included"
                              : "Add installation"}{" "}
                            · {money(Number(ins.price))}
                            {ins.priceType === "per_order"
                              ? " per order"
                              : " per unit"}
                          </span>
                          {ins.description && (
                            <span className="block text-muted text-xs mt-1">
                              {ins.description}
                            </span>
                          )}
                        </span>
                      </label>
                    )}

                    {/* the buttons keep their desktop size on phones too */}
                    <div className="mt-3 md:mt-5 flex items-center gap-3">
                      <div className="inline-flex items-center rounded-full border line-rule h-12 shrink-0">
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          aria-label="Less"
                          className="h-12 w-11 flex items-center justify-center disabled:opacity-30"
                          disabled={qty <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span
                          className="w-8 text-center font-display font-bold text-base tabular-nums"
                          aria-live="polite"
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                          aria-label="More"
                          className="h-12 w-11 flex items-center justify-center disabled:opacity-30"
                          disabled={qty >= MAX_QTY}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          quickAdd(p, qty, withIns);
                          setDetail(null);
                        }}
                        className="flex-1 min-w-0 h-12 rounded-full border-2 border-[#02d683] font-display font-bold text-sm whitespace-nowrap inline-flex items-center justify-center gap-2 hover:bg-[#02d683]/10 transition-colors"
                      >
                        <ShoppingCart className="h-4 w-4" /> Add
                        to cart
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => buyNow(p, qty, withIns)}
                      className="mt-3 w-full h-12 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm whitespace-nowrap inline-flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform"
                    >
                      Buy now · {money(total)}
                    </button>

                    {inCart(p) > 0 && (
                      <p className="mt-1.5 md:mt-3 font-body text-[10px] md:text-xs text-muted">
                        Already in your cart: {inCart(p)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </main>
  );
}
