"use client";

import { Product } from "@/lib/admin/types";
import { canBuyProduct, discountOf, fetchProducts, installOfferOf } from "@/lib/site/services/productService";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/admin/auth";
import { useRouter, usePathname } from "next/navigation";
import { useUserInquiryStore } from "@/lib/site/useUserInquiryStore";
import { MAX_QTY, useCartStore } from "@/lib/site/useCartStore";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();
  const { isAuthed } = useAdminAuth();
  const { createInquiry } = useUserInquiryStore();
  // The store does not flag "sending" for a new inquiry, so track it here
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquiryText, setInquiryText] = useState("");
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const addToCart = useCartStore((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [addInstall, setAddInstall] = useState(false);

  // Fetch real products from backend and find the matching model
  useEffect(() => {
    async function loadProduct() {
      try {
        setIsLoading(true);
        const products = await fetchProducts();
        const normalize = (s?: string) => decodeURIComponent(s ?? "").trim().toLowerCase();

        const found = products?.find(
          (p: any) => normalize(p?.model) === normalize(slug)
        );
        if (found) {
          setProduct(found);
        }
      } catch (err) {
        console.error("Failed to fetch product details:", err);
      } finally {
        setIsLoading(false);
      }
    }

    if (slug) {
      loadProduct();
    }
  }, [slug]);

  // "buy" products go to the cart; everything else is ordered through an inquiry
  const price = Number(product?.price) || 0;
  const canBuy = !!product && canBuyProduct(product);
  // Installation service, when the admin switched it on for this product
  const installOffer = product ? installOfferOf(product) : null;
  const withInstall = !!installOffer && (installOffer.required || addInstall);
  const cad = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2 })}`;

  if (isLoading) {
    return (
      <main className="min-h-screen bg-surface pt-36 pb-32 flex items-center justify-center">
        <div className="animate-pulse font-body text-muted text-lg">
          Loading product details...
        </div>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  // Comprehensive feature spec rows combining backend data and UI fields.
  // Field mappings corrected to match the actual extended Product schema —
  // charging-station specs live on networkSupport/material/powerInput, not
  // the power-bank fields (inputOutput/shellMaterial/inputInterface) that
  // were being reused here before.
  const isEv = product.productLine === "ev";
  const oldPrice = Number(product.compareAtPrice) || 0;
  const discount = discountOf(product);

  // EV products: the specification rows are the filter tags the admin entered,
  // plus the few general fields that were filled in.
  const evTags = new Map<string, string[]>();
  for (const a of product.attributes || []) {
    if (!a?.group?.trim() || !a?.value?.trim()) continue;
    evTags.set(a.group.trim(), [...(evTags.get(a.group.trim()) || []), a.value.trim()]);
  }
  const evFeatures: { label: string; value: string | number }[] = [
    ...[...evTags].map(([label, values]) => ({ label, value: values.join(", ") })),
    { label: "Color", value: ((product as any).colors || []).join(", ") },
    { label: "Certification", value: product.certification },
    { label: "Size", value: (product as any).size },
    { label: "Net Weight", value: product.weight },
  ].filter((f) => f.value);

  const stationFeatures: { label: string; value: string | number }[] = [
    { label: "Slots", value: (product as any).slots ?? "—" },
    { label: "Color", value: (product as any).colors || "--" },
    { label: "Capacity", value: (product as any).capacity || "N/A" },
    { label: "Certification", value: product.certification || "--" },
    { label: "Material", value: (product as any).material || (product as any).shellMaterial || "--" },
    { label: "Screen network", value: (product as any).networkSupport || "--" },
    { label: "Max Charge/Discharge Current", value: (product as any).maxChargeDischargeCurrent || "--" },
    { label: "Net Weight", value: product.weight || "--" },
    {
      label: "Screen size",
      value: (product as any).size?.split(",")[0] || "--",
    },
    {
      label: "Payments",
      value: (product as any).payment || "Contactless card · Apple Pay · Google Pay · Visa · Mastercard"
    },
    {
      label: "Function",
      value:
        "Touchscreen with tap-to-rent; tap-to-pay; built-in iPhone, USB-C and Micro-USB cables; return to any Greenpal station; self-service",
    },
    // {
    //   label: "Battery",
    //   value: (product as any).batteryMaterial
    //     ? `${(product as any).batteryMaterial} (${(product as any).batteryCycleTimes})`
    //     : "N/A",
    // },

    // { label: "Dimension", value: product.packageSize || "--" },
    // { label: "Input", value: (product as any).powerInput || (product as any).inputInterface || "--" },
  ];
  const features = isEv ? evFeatures : stationFeatures;

  return (
    <main className="min-h-screen bg-surface transition-colors duration-300 pt-28 md:pt-36 pb-32">
      <div className="container-edit max-w-7xl mx-auto px-4 md:px-8">
        {/* Breadcrumb Navigation — tap-highlight removed so mobile doesn't flash gray on tap */}
        <Link
          href={isEv ? "/ev-products" : "/products"}
          className="inline-flex items-center gap-2 text-sm font-body font-bold text-muted hover:text-[#02d683] transition-colors duration-300 mb-12 group touch-manipulation [-webkit-tap-highlight-color:transparent]"
        >
          <svg
            className="w-4 h-4 transition-transform group-hover:-translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {isEv ? "Back to EV Products" : "Back to Hardware Catalog"}
        </Link>

        {/* E-commerce 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Column: Single Product Image */}
          <div className="lg:col-span-6 relative w-full bg-card border line-rule rounded-3xl p-8 flex items-center justify-center overflow-hidden aspect-square lg:sticky lg:top-32 shadow-sm">
            <img
              src={product.image}
              alt={product.productName}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.src =
                  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%239ca3af'%3ENo Image%3C/text%3E%3C/svg%3E";
              }}
            />
          </div>

          {/* Right Column: Title, Description, Specifications Panel & Inquiry Button */}
          <div className="lg:col-span-6 flex flex-col space-y-8">

            {/* Title & Description Header */}
            <div>
              <p className="font-body text-sm font-bold uppercase tracking-widest text-[#02d683] mb-3 flex flex-wrap items-center gap-3">
                {product.category}
                {product.badge?.trim() && (
                  <span className="px-3 py-1 rounded-full bg-ink text-sand text-[11px] normal-case tracking-wide">
                    {product.badge.trim()}
                  </span>
                )}
              </p>
              <h1 className="font-display font-extrabold text-3xl md:text-5xl mb-4 tracking-tight text-[rgb(var(--fg))]">
                {product.model}
              </h1>
              <p className="font-body text-lg text-muted leading-relaxed">
                {product?.productName}
              </p>
              <p className="font-body text-lg text-muted leading-relaxed">
                {product?.functionalCharacteristics}
              </p>
            </div>

            {/* Features & Specifications Panel */}
            <div className="rounded-3xl shadow-sm">
              <h2 className="font-display font-bold text-2xl mb-6 text-[rgb(var(--fg))]">
                Technical Specifications
              </h2>

              <div className="divide-y divide-[rgb(var(--line))]">
                {features.map((f) => (
                  <div
                    key={f.label}
                    className="flex items-center justify-between py-4 gap-6"
                  >
                    <span className="font-body text-muted text-sm">{f.label}</span>
                    <span className="font-body font-bold text-[#02d683] text-right text-sm">
                      {f.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Buy online: only for products marked "buy" in the admin */}
              {canBuy && (
                <div className="mt-8 border line-rule bg-card rounded-3xl p-5">
                  <div className="flex items-baseline justify-between mb-4">
                    <span className="font-body text-sm text-muted">Price per unit</span>
                    <span className="font-display font-extrabold text-2xl text-[rgb(var(--fg))]">
                      {cad(price)} CAD
                      {discount > 0 && (
                        <span className="ml-2 font-body font-normal text-sm text-muted">
                          <span className="line-through">{cad(oldPrice)}</span>{" "}
                          <span className="text-[#02a868] font-bold">-{discount}%</span>
                        </span>
                      )}
                    </span>
                  </div>
                  {installOffer && (
                    <label
                      className={`flex items-start gap-3 border line-rule rounded-2xl p-4 mb-4 ${
                        installOffer.required ? "" : "cursor-pointer hover:border-[#02d683]"
                      } ${withInstall ? "border-[#02d683]" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={withInstall}
                        disabled={installOffer.required}
                        onChange={(e) => setAddInstall(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#02d683]"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-display font-bold text-sm text-[rgb(var(--fg))]">
                            {installOffer.required ? "Installation included" : "Add installation service"}
                          </span>
                          <span className="font-body text-sm whitespace-nowrap">
                            +{cad(installOffer.price)}{" "}
                            <span className="text-muted text-xs">
                              {installOffer.priceType === "per_order" ? "per order" : "per unit"}
                            </span>
                          </span>
                        </span>
                        {installOffer.description && (
                          <span className="block font-body text-xs text-muted mt-1">{installOffer.description}</span>
                        )}
                        {installOffer.required && (
                          <span className="block font-body text-xs text-muted mt-1">
                            This product is sold together with installation.
                          </span>
                        )}
                      </span>
                    </label>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center border line-rule rounded-full shrink-0">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-10 h-11 flex items-center justify-center text-lg hover:text-[#02d683]"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-body text-sm">{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                        className="w-10 h-11 flex items-center justify-center text-lg hover:text-[#02d683]"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(
                          {
                            productId: product._id as string,
                            model: product.model,
                            name: product.productName,
                            image: product.image,
                            price: Number(product.price),
                            installation: installOffer,
                            withInstallation: withInstall,
                          },
                          qty,
                        );
                        toast.success(
                          withInstall
                            ? `${product.model} with installation added to cart`
                            : `${product.model} added to cart`,
                        );
                        setQty(1);
                        setAddInstall(false);
                      }}
                      className="flex-1 inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#02d683] font-display font-bold text-ink hover:scale-[1.02] transition-transform shadow-md cursor-pointer"
                    >
                      Add to cart
                    </button>
                  </div>
                  <Link
                    href="/cart"
                    className="block text-center font-body text-sm text-muted hover:text-[#02d683] mt-3"
                  >
                    View cart
                  </Link>
                </div>
              )}

              {/* Inquiry Form / Button */}
              {/* Inquiry: only for products that are not sold online */}
              {canBuy ? null : !showInquiryForm ? (
                <button
                  onClick={() => {
                    if (!isAuthed) {
                      router.push(`/login?redirect=${pathname}`);
                      return;
                    }
                    setShowInquiryForm(true);
                  }}
                  className="w-full inline-flex items-center justify-center px-8 py-5 rounded-full bg-[#02d683] font-display font-bold text-lg hover:scale-[1.02] transition-transform duration-300 mt-8 shadow-md text-ink cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent]"
                >
                  Inquire for order
                </button>
              ) : (
                <div className="mt-8 space-y-4">
                  <textarea
                    value={inquiryText}
                    onChange={(e) => setInquiryText(e.target.value)}
                    placeholder="Tell us about your requirements (quantity, custom branding, etc.)"
                    rows={4}
                    className="w-full bg-surface border line-rule rounded-2xl p-4 text-ink dark:text-sand placeholder:text-muted text-sm font-body focus:border-signal outline-none transition-colors"
                  />
                  <div className="flex gap-4">
                    <button
                      onClick={() => setShowInquiryForm(false)}
                      disabled={submittingInquiry}
                      className="flex-1 py-4 rounded-full bg-transparent border border-muted/30 text-muted font-display font-bold hover:bg-muted/10 transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        if (!inquiryText.trim() || submittingInquiry) return;
                        setSubmittingInquiry(true);
                        try {
                          await createInquiry(product?._id as string, inquiryText);
                          setShowInquiryForm(false);
                          setInquiryText("");
                        } catch {
                          // the store already showed an error toast; keep the form open so the text is not lost
                        } finally {
                          setSubmittingInquiry(false);
                        }
                      }}
                      disabled={submittingInquiry || !inquiryText.trim()}
                      className="flex-1 py-4 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-md inline-flex items-center justify-center gap-2"
                    >
                      {submittingInquiry ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-ink" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                          </svg>
                          Sending...
                        </>
                      ) : (
                        "Submit Inquiry"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Information Summary Box */}
            <div className="border line-rule bg-card rounded-3xl p-6 space-y-3 shadow-sm">
              <h3 className="font-display font-bold text-base text-[rgb(var(--fg))]">Wholesale Shipping & Logistics</h3>
              <p className="font-body text-xs text-muted leading-relaxed">
                Hardware pricing is determined by volume tiers. Minimum order quantities apply for custom ambient light logo manufacturing. All units ship fully certified (CE/FCC/RoHS) in standard 50-piece master cartons.
              </p>
            </div>

          </div>

        </div>
      </div>
    </main>
  );
}