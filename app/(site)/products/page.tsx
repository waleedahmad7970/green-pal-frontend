"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ShoppingCart } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import apiClient from "@/lib/apiClient";
import { normalize } from "@/lib/admin/services/utils";
import {
  canBuyProduct,
  colorChoicesOf,
  defaultColorOf,
  discountOf,
  fetchProducts,
  installOfferOf,
  type Product as StoreProduct,
} from "@/lib/site/services/productService";
import { useCartStore } from "@/lib/site/useCartStore";

interface Product
  extends Pick<StoreProduct, "price" | "purchaseType" | "installation" | "compareAtPrice" | "colors"> {
  _id: string;
  model: string;
  productName: string;
  category?: string;
  image: string;
  capacity?: string;
  outputInterface?: string;
  [key: string]: any;
}

/** Swag (caps, pens, shirts...): category "Swag" in Admin. Shown by name, without charger details. */
const isSwag = (p: Product) => String(p.category || "").trim().toLowerCase() === "swag";

const money = (n: number) =>
  `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function ProductsPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // State for fetched products, loading, and errors
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for Search, Filter, and Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(8);

  // Cart: the cart is saved in the browser, so counts are shown only after the page has loaded there
  const addToCart = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const inCart = (p: Product) =>
    mounted ? cartItems.filter((i) => i.productId === p._id).reduce((s, i) => s + i.quantity, 0) : 0;

  // Same rules as the EV products page: added in the default colour (Black when offered);
  // the customer can change the colour in the cart
  const quickAdd = (p: Product) => {
    const colors = colorChoicesOf(p);
    const color = defaultColorOf(p);
    const offer = installOfferOf(p);
    addToCart({
      productId: p._id,
      model: p.model,
      name: p.productName,
      image: p.image,
      price: Number(p.price) || 0,
      installation: offer,
      withInstallation: !!offer?.required,
      color,
      colors,
    });
    const name = isSwag(p) ? p.productName || p.model : p.model;
    toast.success(`${name}${colors.length > 1 ? ` (${color})` : ""} added to cart`);
  };

  // Fetch real products from your backend on mount
  useEffect(() => {
    async function loadProducts() {
      try {
        setIsLoading(true);
        const data = await fetchProducts();
        // EV products have their own page (/ev-products)
        setAllProducts(data.filter((p: any) => p.productLine !== "ev"));
      } catch (err: any) {
        console.error("Failed to fetch products:", err);
        setError(
          "Failed to load products from server. Please try again later.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
  }, []);

  // Dynamically get unique categories for the filter buttons
  const categories = useMemo(() => {
    const cats = allProducts?.map((p) => p.category).filter(Boolean);
    return ["All", ...Array.from(new Set(cats))];
  }, [allProducts]);

  // Open a category from the link, e.g. /products?category=swag (any letter case)
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category")?.trim().toLowerCase();
    if (!wanted) return;
    const match = categories.find((c) => String(c).toLowerCase() === wanted);
    if (match) setActiveCategory(match as string);
  }, [categories]);

  // Filter the products based on search and category
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesSearch =
        product.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.productName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, activeCategory, allProducts]);

  // Slice the filtered array to only show the loaded amount
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  // Reset pagination when user searches or filters
  useEffect(() => {
    setVisibleCount(8);
  }, [searchTerm, activeCategory]);

  // GSAP Animation
  useEffect(() => {
    if (isLoading || visibleProducts.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        gsap.utils.toArray(".hardware-card"),
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: "auto",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
          },
        },
      );
    }, gridRef);

    return () => {
      ctx.revert();
    };
  }, [isLoading, visibleProducts]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 8);
  };

  return (
    <main
      ref={sectionRef}
      className="min-h-screen bg-surface transition-colors duration-300 pt-28 md:pt-36 pb-32"
    >
      <div className="container-edit max-w-7xl mx-auto">
        <header className="mb-16 max-w-3xl">
          <p className="font-body text-sm font-bold uppercase tracking-widest text-[#02d683] mb-4 transition-colors duration-300">
            Greenpal Hardware
          </p>
          <h1 className="font-display font-extrabold text-4xl md:text-6xl lg:text-7xl mb-6 tracking-tight transition-colors duration-300">
            Commercial Charging Solutions.
          </h1>
          <p className="font-body text-lg md:text-xl text-muted leading-relaxed transition-colors duration-300">
            Explore our industrial-grade shared power banks and peripherals.
          </p>
        </header>

        {/* --- Search & Filter Slider Section --- */}
        <div className="mb-12 space-y-6">
          <div className="relative max-w-xl">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search by model or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 rounded-full bg-card border line-rule font-body focus:outline-none focus:border-[#02d683] transition-colors"
            />
          </div>

          {/* Category Filter Slider */}
          <div className="flex overflow-x-auto md:flex-wrap gap-3 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat!)}
                className={`shrink-0 px-6 py-2.5 rounded-full font-body text-sm font-bold transition-colors ${
                  activeCategory === cat
                    ? "bg-[#02d683] text-ink border-[#02d683]"
                    : "bg-card border line-rule text-muted hover:border-[#02d683]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* --- Products Grid / States --- */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 mb-16">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-card/50 rounded-3xl animate-pulse border line-rule"
              />
            ))}
          </div>
        ) : error ? (
          <div className="col-span-full py-20 text-center">
            <h3 className="font-display text-2xl mb-2 text-red-500">
              Error loading products
            </h3>
            <p className="font-body text-muted">{error}</p>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 mb-16"
          >
            {visibleProducts.length > 0 ? (
              visibleProducts.map((item) => {
                const buy = canBuyProduct(item);
                const off = discountOf(item);
                const count = inCart(item);
                return (
                <div
                  key={item._id || item.model}
                  className="hardware-card invisible relative flex flex-col border line-rule bg-card rounded-3xl overflow-hidden transition-all duration-300 group hover:border-[#02d683] hover:-translate-y-1 hover:shadow-xl shadow-black/5"
                >
                <Link
                  href={`/products/${encodeURIComponent(item.model.toLowerCase())}`}
                  className="flex flex-col flex-grow"
                >
                  <div className="relative aspect-square w-full bg-surface border-b line-rule  flex items-center justify-center overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src =
                          "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%239ca3af'%3ENo Image%3C/text%3E%3C/svg%3E";
                      }}
                    />
                    {off > 0 && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#02d683] text-ink font-body text-[11px] font-bold">
                        -{off}%
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col flex-grow p-6 md:p-8">
                    <div className="mb-4">
                      <h3 className="font-display font-bold text-2xl group-hover:text-[#02d683] transition-colors mb-1">
                        {isSwag(item) ? item.productName || item.model : item.model}
                      </h3>
                      <p className="font-body text-sm text-muted">
                        {isSwag(item) ? `Model ${item.model}` : item.productName}
                      </p>
                    </div>

                    {/* Charger details; swag (caps, pens...) has none */}
                    {!isSwag(item) && (
                    <ul className="space-y-2 mb-8 mt-auto">
                      <li className="flex items-center gap-2 text-xs font-body text-muted">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#02d683] shrink-0" />
                        <span className="truncate">
                          {item.capacity
                            ? `${item.capacity} Capacity`
                            : "Station Unit"}
                        </span>
                      </li>
                      <li className="flex items-center gap-2 text-xs font-body text-muted">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#02d683] shrink-0" />
                        <span className="truncate">
                          {item.outputInterface
                            ? `Outputs: ${item.outputInterface}`
                            : "Multi-Slot Cabinet"}
                        </span>
                      </li>
                    </ul>
                    )}

                    <div className={`flex items-center justify-between gap-3 pt-5 border-t line-rule ${isSwag(item) ? "mt-auto" : ""}`}>
                      {Number(item.price) > 0 ? (
                        <p className="min-w-0 flex flex-wrap items-baseline gap-x-1.5">
                          <span className="font-display font-extrabold text-xl">{money(Number(item.price))}</span>
                          <span className="font-body text-xs text-muted">CAD</span>
                          {off > 0 && (
                            <span className="font-body text-xs text-muted line-through">
                              {money(Number(item.compareAtPrice))}
                            </span>
                          )}
                        </p>
                      ) : (
                        <span className="font-display font-bold text-base text-muted">Price on request</span>
                      )}
                      <span className="w-8 h-8 rounded-full bg-surface border line-rule flex items-center justify-center group-hover:bg-[#02d683] group-hover:border-[#02d683] group-hover:text-ink transition-colors">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                          />
                        </svg>
                      </span>
                    </div>
                  </div>
                </Link>
                {/* add to cart, on the picture at the bottom right (outside the link, so it doesn't open the page) */}
                {buy && (
                  <div className="pointer-events-none absolute inset-x-0 top-0 aspect-square">
                    <button
                      type="button"
                      onClick={() => quickAdd(item)}
                      aria-label={count > 0 ? `${item.productName} is in your cart (${count}). Add one more` : `Add ${item.productName} to cart`}
                      title={count > 0 ? `In your cart (${count}). Click to add one more` : "Add to cart"}
                      className={`pointer-events-auto absolute bottom-3 right-3 h-11 w-11 rounded-full border flex items-center justify-center shadow-lg shadow-black/10 backdrop-blur transition-all hover:scale-105 ${
                        count > 0
                          ? "bg-[#02d683] text-ink border-[#02d683]"
                          : "bg-white/90 text-ink border-black/5 hover:bg-[#02d683]"
                      }`}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      {count > 0 && (
                        <span className="absolute -top-1 -right-1 h-[18px] min-w-[18px] px-1 rounded-full bg-ink text-sand font-body text-[10px] font-bold flex items-center justify-center">
                          {count}
                        </span>
                      )}
                    </button>
                  </div>
                )}
                </div>
                );
              })
            ) : (
              <div className="col-span-full py-20 text-center">
                <h3 className="font-display text-2xl mb-2">
                  No products found
                </h3>
                <p className="font-body text-muted">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            )}
          </div>
        )}

        {/* --- Load More Button --- */}
        {hasMore && !isLoading && (
          <div className="flex justify-center mb-16">
            <button
              onClick={handleLoadMore}
              className="px-8 py-4 rounded-full bg-card border line-rule font-body font-bold hover:border-[#02d683] hover:text-[#02d683] transition-colors"
            >
              Load More Products
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
