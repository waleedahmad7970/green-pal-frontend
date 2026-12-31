"use client";

import { Product } from "@/lib/admin/types";
import { canBuyProduct, colorChoicesOf, defaultColorOf, discountOf, fetchProducts, installOfferOf } from "@/lib/site/services/productService";
import Link from "next/link";
import { notFound, useParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/admin/auth";
import { useUserInquiryStore } from "@/lib/site/useUserInquiryStore";
import { MAX_QTY, cartTotal, lineKey, useCartStore } from "@/lib/site/useCartStore";
import toast from "react-hot-toast";
import { CalendarCheck, Check, ChevronRight, Lock, MessageSquare, Minus, Plus, Tag, Wrench } from "lucide-react";
import { useFormik } from "formik";
import CertificationBadge from "@/components/products/CertificationBadge";
import GuestContactFields, { emptyGuest, guestPayload, inquirySchema, InquiryValues } from "@/components/GuestContactFields";

type Row = { label: string; value: string | number };

const NO_IMAGE =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%239ca3af'%3ENo Image%3C/text%3E%3C/svg%3E";

const cad = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2 })}`;
// Dot colour for a colour name: a few product finishes by hand, otherwise the CSS colour of that name
const SWATCH: Record<string, string> = {
  silver: "#c0c4c8",
  graphite: "#3a3d40",
  "space gray": "#5b5e62",
  "space grey": "#5b5e62",
  gold: "#d4af37",
  "rose gold": "#e0b0a0",
  champagne: "#e8d9b5",
};
const swatchOf = (name: string) => SWATCH[name.toLowerCase()] || name.toLowerCase().replace(/\s+/g, "");

const hrefOf = (p: Product) => `/products/${encodeURIComponent(p.model.toLowerCase())}`;

/** Swag (caps, pens, shirts...): category "Swag" in Admin */
const isSwag = (p: Product) => String(p.category || "").trim().toLowerCase() === "swag";

/** EV chargers and swag are sold by their name (e.g. Greenpal Volt Go); power products share generic names, so they keep the model */
const titleOf = (p: Product) => ((p.productLine === "ev" || isSwag(p)) && p.productName?.trim()) || p.model;

/** Specification rows: EV products and swag use the details the admin entered (empty ones hidden), power stations their fixed fields */
function specRows(product: Product): Row[] {
  const p = product as any;
  if (product.productLine === "ev" || isSwag(product)) {
    const tags = new Map<string, string[]>();
    for (const a of product.attributes || []) {
      if (!a?.group?.trim() || !a?.value?.trim()) continue;
      tags.set(a.group.trim(), [...(tags.get(a.group.trim()) || []), a.value.trim()]);
    }
    return [
      ...[...tags].map(([label, values]) => ({ label, value: values.join(", ") })),
      { label: "Color", value: (p.colors || []).join(", ") },
      { label: "Certification", value: product.certification },
      { label: "Size", value: p.size },
      { label: "Net Weight", value: product.weight },
    ].filter((r) => r.value);
  }
  return [
    { label: "Slots", value: p.slots ?? "—" },
    { label: "Color", value: p.colors || "--" },
    { label: "Capacity", value: p.capacity || "N/A" },
    { label: "Certification", value: product.certification || "--" },
    { label: "Material", value: p.material || p.shellMaterial || "--" },
    { label: "Screen network", value: p.networkSupport || "--" },
    { label: "Max Charge/Discharge Current", value: p.maxChargeDischargeCurrent || "--" },
    { label: "Net Weight", value: product.weight || "--" },
    { label: "Screen size", value: p.size?.split(",")[0] || "--" },
    { label: "Payments", value: p.payment || "Contactless card · Apple Pay · Google Pay · Visa · Mastercard" },
    {
      label: "Function",
      value:
        "Touchscreen with tap-to-rent; tap-to-pay; built-in iPhone, USB-C and Micro-USB cables; return to any Greenpal station; self-service",
    },
  ];
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [others, setOthers] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();
  const { isAuthed } = useAdminAuth();
  const { createInquiry } = useUserInquiryStore();
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  // Inquiry form: Formik keeps the fields, Yup checks them (name and email only for guests)
  const inquiry = useFormik<InquiryValues>({
    initialValues: { ...emptyGuest, message: "" },
    validationSchema: inquirySchema(!isAuthed),
    onSubmit: async (values, { resetForm }) => {
      if (!product?._id) return;
      try {
        await createInquiry(product._id as string, values.message.trim(), guestPayload(values, !isAuthed));
        setShowInquiryForm(false);
        resetForm();
      } catch {
        // the store already showed an error toast; keep the form open so the text is not lost
      }
    },
  });
  const inquiryMessageError = inquiry.touched.message && inquiry.errors.message;
  const addToCart = useCartStore((s) => s.addItem);
  const setCartQuantity = useCartStore((s) => s.setQuantity);
  const setCartInstallation = useCartStore((s) => s.setInstallation);
  const cartItems = useCartStore((s) => s.items);
  const [qty, setQty] = useState(1);
  const [addInstall, setAddInstall] = useState(false);
  const [tab, setTab] = useState("description");
  const [color, setColor] = useState("");

  // Fetch the products from the backend and find the matching model
  useEffect(() => {
    async function loadProduct() {
      try {
        setIsLoading(true);
        const products: Product[] = await fetchProducts();
        const normalize = (s?: string) => decodeURIComponent(s ?? "").trim().toLowerCase();
        const found = products.find((p) => normalize(p?.model) === normalize(slug));
        if (found) {
          setProduct(found);
          // "Pairs well with": other products from the same store page
          const line = found.productLine === "ev" ? "ev" : "power";
          setOthers(
            products
              .filter((p) => p.model !== found.model && (p.productLine === "ev" ? "ev" : "power") === line)
              .filter((p) => line !== "ev" || canBuyProduct(p))
              .slice(0, 3),
          );
        }
      } catch (err) {
        console.error("Failed to fetch product details:", err);
      } finally {
        setIsLoading(false);
      }
    }
    if (slug) loadProduct();
  }, [slug]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-surface pt-36 pb-32 flex items-center justify-center">
        <div className="animate-pulse font-body text-muted text-lg">Loading product details...</div>
      </main>
    );
  }

  if (!product) notFound();

  const isEv = product.productLine === "ev";
  const title = titleOf(product);
  const price = Number(product.price) || 0;
  const canBuy = canBuyProduct(product);
  const oldPrice = Number(product.compareAtPrice) || 0;
  const discount = discountOf(product);
  // Installation service, when the admin switched it on for this product
  const installOffer = installOfferOf(product);
  const withInstall = !!installOffer && (installOffer.required || addInstall);
  // Colours the customer picks from (buyable products); the first one is chosen until they pick another
  const colors = canBuy ? colorChoicesOf(product as any) : [];
  const chosenColor = colors.find((c) => c === color) || defaultColorOf({ colors });
  const rows = specRows(product);
  const keySpecs = rows
    .filter((r) => String(r.value).length <= 24 && !["--", "N/A", "—"].includes(String(r.value)))
    .filter((r) => !(colors.length > 0 && r.label === "Color")) // shown as colour buttons instead
    .filter((r) => r.label !== "Certification") // shown in its own box below
    .slice(0, 4);
  const listHref = isEv ? "/ev-products" : "/products";

  const tabs = [
    { key: "description", label: "Description" },
    { key: "overview", label: "Overview" },
    { key: "specs", label: "Specifications" },
    ...(installOffer ? [{ key: "install", label: "Installation" }] : []),
    { key: "faq", label: "FAQ" },
  ];

  const faqs = [
    canBuy
      ? { q: "How do I pay?", a: "Checkout is handled securely by Stripe. All prices are in Canadian dollars, plus applicable tax." }
      : { q: "How do I order this product?", a: "Send us an inquiry with the quantity you need and our team will get back to you with pricing." },
    ...(installOffer
      ? [{ q: "How does installation work?", a: "Add installation before you check out. Our team contacts you after your order to plan the visit." }]
      : []),
    { q: "I have a question that's not answered here.", a: "Talk to our sales team through the contact page and we will help you pick the right product." },
  ];

  // Description tab: the admin's text split into paragraphs at empty lines;
  // products without one show their name and short feature text instead
  const descriptionParts = (product.description?.trim()
    ? product.description.split(/\n\s*\n/)
    : [product.productName, product.functionalCharacteristics]
  )
    .map((s) => (s || "").trim())
    .filter(Boolean);

  const handleAdd = () => {
    addToCart(
      {
        productId: product._id as string,
        model: product.model,
        name: product.productName,
        image: product.image,
        price,
        installation: installOffer,
        withInstallation: withInstall,
        color: chosenColor,
        colors,
      },
      qty,
    );
    const name = chosenColor ? `${title} (${chosenColor})` : title;
    toast.success(withInstall ? `${name} with installation added to cart` : `${name} added to cart`);
    setQty(1);
    setAddInstall(false);
  };

  // What this choice costs: price x quantity, plus installation when chosen
  const lineTotal = cartTotal([
    { productId: "", model: "", name: "", image: "", price, quantity: qty, installation: installOffer, withInstallation: withInstall },
  ]);

  // Buy now: this product and colour goes in the cart with exactly the chosen quantity, then to checkout.
  // (Anything else already in the cart is paid together; checkout asks for a login if needed.)
  const handleBuyNow = () => {
    const line = {
      productId: product._id as string,
      model: product.model,
      name: product.productName,
      image: product.image,
      price,
      installation: installOffer,
      withInstallation: withInstall,
      color: chosenColor,
      colors,
    };
    const key = lineKey(line);
    if (cartItems.some((i) => lineKey(i) === key)) {
      setCartQuantity(key, qty);
      setCartInstallation(key, withInstall);
    } else {
      addToCart(line, qty);
    }
    router.push("/checkout");
  };

  // Inquiry form: Inquiry products show it on its own; Buy products (not Swag) can open it under the buy buttons
  const inquiryForm = (
    <form onSubmit={inquiry.handleSubmit} noValidate className="mt-6 space-y-4">
      {!isAuthed && (
        <GuestContactFields
          formik={inquiry}
          loginHref={`/login?redirect=${encodeURIComponent(pathname)}`}
          labelClassName="block font-body text-xs font-bold uppercase tracking-wider text-muted mb-1.5"
          inputClassName="w-full h-11 bg-surface border line-rule rounded-xl px-4 text-[rgb(var(--fg))] placeholder:text-muted text-sm font-body focus:border-signal outline-none transition-colors"
        />
      )}
      <div>
        <textarea
          {...inquiry.getFieldProps("message")}
          aria-label="Your message"
          aria-invalid={!!inquiryMessageError}
          placeholder="Tell us about your requirements (quantity, custom branding, etc.)"
          rows={4}
          className={`w-full bg-surface border line-rule rounded-2xl p-4 text-ink dark:text-sand placeholder:text-muted text-sm font-body focus:border-signal outline-none transition-colors ${inquiryMessageError ? "!border-red-500" : ""}`}
        />
        {inquiryMessageError && (
          <p className="mt-1.5 font-body text-xs text-red-500">{inquiryMessageError}</p>
        )}
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setShowInquiryForm(false)}
          disabled={inquiry.isSubmitting}
          className="flex-1 h-12 rounded-full border line-rule text-muted font-display font-bold hover:bg-muted/10 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={inquiry.isSubmitting}
          className="flex-1 h-12 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {inquiry.isSubmitting ? "Sending..." : "Submit Inquiry"}
        </button>
      </div>
    </form>
  );
  const canAlsoInquire = !isSwag(product);

  return (
    <main className="min-h-screen bg-surface transition-colors duration-300 pt-28 md:pt-36 pb-24">
      <div className="container-edit max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 md:mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 font-body text-xs md:text-sm text-muted">
            <li>
              <Link href={listHref} className="underline underline-offset-2 hover:text-[#02a868]">
                {isEv ? "EV Charging" : "Products"}
              </Link>
            </li>
            {product.category && (
              <>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                <li>{product.category}</li>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li className="font-bold text-[rgb(var(--fg))]" aria-current="page">
              {title}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: product image */}
          <div className="lg:col-span-6 lg:sticky lg:top-32">
            <div className="relative w-full aspect-square rounded-3xl border line-rule bg-white p-8 md:p-12 flex items-center justify-center overflow-hidden">
              {installOffer && (
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-black/5 px-3 py-1.5 font-body text-xs font-bold text-[#171716] shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-[#02d683]" />
                  Installation available
                </span>
              )}
              {product.badge?.trim() && (
                <span className="absolute top-4 right-4 rounded-full bg-ink text-sand px-3 py-1.5 font-body text-xs font-bold">
                  {product.badge.trim()}
                </span>
              )}
              <img
                src={product.image}
                alt={product.productName || product.model}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.src = NO_IMAGE;
                }}
              />
            </div>
          </div>

          {/* Right: details and buying */}
          <div className="lg:col-span-6 flex flex-col">
            <p className="font-body text-xs font-bold uppercase tracking-widest text-[#02a868] mb-2">
              {(isSwag(product) ? [product.category] : [isEv ? "EV charging" : "Power stations", product.category]).filter(Boolean).join(" · ")}
            </p>
            <h1 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight leading-[1.05] text-[rgb(var(--fg))]">
              {title}
            </h1>
            {title !== product.model && (
              <p className="mt-2 font-body text-sm font-bold text-muted">Model {product.model}</p>
            )}
            {((title === product.model && product.productName) || product.functionalCharacteristics) && (
              <div className="mt-3 space-y-1 font-body text-base text-muted leading-relaxed">
                {title === product.model && product.productName && <p>{product.productName}</p>}
                {product.functionalCharacteristics && <p>{product.functionalCharacteristics}</p>}
              </div>
            )}

            {/* Certifications, under the description, whatever their length */}
            {product.certification?.trim() && <CertificationBadge value={product.certification} />}

            {/* Key specs */}
            {keySpecs.length > 0 && (
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {keySpecs.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-[rgb(var(--bg-dim))] px-3 py-3">
                    <p className="font-display font-bold text-base text-[rgb(var(--fg))] leading-tight break-words">{s.value}</p>
                    <p className="font-body text-xs text-muted mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Price of an inquiry product (buyable products show it below, with the cart) */}
            {!canBuy && price > 0 && (
              <div className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-display font-extrabold text-3xl text-[rgb(var(--fg))]">{cad(price)}</span>
                <span className="font-body text-sm text-muted">CAD · plus applicable tax</span>
                {discount > 0 && (
                  <span className="font-body text-sm">
                    <span className="line-through text-muted">{cad(oldPrice)}</span>{" "}
                    <span className="text-[#02a868] font-bold">-{discount}%</span>
                  </span>
                )}
              </div>
            )}

            {canBuy ? (
              <>
                {/* Price */}
                <div className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-display font-extrabold text-3xl text-[rgb(var(--fg))]">{cad(price)}</span>
                  <span className="font-body text-sm text-muted">CAD · plus applicable tax</span>
                  {discount > 0 && (
                    <span className="font-body text-sm">
                      <span className="line-through text-muted">{cad(oldPrice)}</span>{" "}
                      <span className="text-[#02a868] font-bold">-{discount}%</span>
                    </span>
                  )}
                </div>

                {/* Colour */}
                {colors.length > 0 && (
                  <fieldset className="mt-5">
                    <legend className="font-body text-sm font-bold text-[rgb(var(--fg))]">
                      Color <span className="font-normal text-muted">— {chosenColor} selected</span>
                    </legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {colors.map((c) => {
                        const on = c === chosenColor;
                        return (
                          <button
                            key={c}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setColor(c)}
                            className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 font-body text-sm transition-colors ${
                              on
                                ? "border-[#02d683] bg-[#02d683]/10 font-bold text-[rgb(var(--fg))]"
                                : "line-rule bg-card text-[rgb(var(--fg))] hover:border-[#02d683]"
                            }`}
                          >
                            <span
                              aria-hidden
                              className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                              style={{ background: swatchOf(c) }}
                            />
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {/* Installation */}
                {installOffer && (
                  <label
                    className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 transition-colors ${
                      withInstall ? "border-[#02d683] bg-[#02d683]/10" : "line-rule bg-card"
                    } ${installOffer.required ? "" : "cursor-pointer hover:border-[#02d683]"}`}
                  >
                    <input
                      type="checkbox"
                      checked={withInstall}
                      disabled={installOffer.required}
                      onChange={(e) => setAddInstall(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border peer-focus-visible:ring-2 peer-focus-visible:ring-[#02d683] ${
                        withInstall ? "bg-[#02d683] border-[#02d683] text-ink" : "line-rule bg-surface"
                      }`}
                    >
                      {withInstall && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="font-display font-bold text-sm text-[rgb(var(--fg))]">
                          {installOffer.required ? "Professional installation included" : "Add professional installation"}
                        </span>
                        <span className="font-body text-sm font-bold text-[#02a868] whitespace-nowrap">
                          +{cad(installOffer.price)}{" "}
                          <span className="font-normal text-muted text-xs">
                            {installOffer.priceType === "per_order" ? "per order" : "per unit"}
                          </span>
                        </span>
                      </span>
                      {installOffer.description && (
                        <span className="block font-body text-xs text-muted mt-1 leading-relaxed">{installOffer.description}</span>
                      )}
                      {installOffer.required && (
                        <span className="block font-body text-xs text-muted mt-1">This product is sold together with installation.</span>
                      )}
                    </span>
                  </label>
                )}

                {/* Quantity + add to cart */}
                <div className="mt-5 flex items-center gap-3">
                  <div className="inline-flex h-12 items-center rounded-full border line-rule bg-card shrink-0">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="flex h-12 w-11 items-center justify-center hover:text-[#02a868]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-7 text-center font-body text-sm font-bold" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                      className="flex h-12 w-11 items-center justify-center hover:text-[#02a868]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="flex-1 h-12 inline-flex items-center justify-center rounded-full bg-[#02d683] px-5 font-display font-bold text-sm md:text-base text-ink hover:scale-[1.02] transition-transform shadow-md"
                  >
                    {withInstall ? "Add to cart with installation" : "Add to cart"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="mt-3 h-12 inline-flex items-center justify-center rounded-full bg-[#171716] border border-white/15 px-5 font-display font-bold text-sm md:text-base text-white hover:scale-[1.02] transition-transform shadow-md"
                >
                  Buy now · {cad(lineTotal)}
                </button>
                {canAlsoInquire ? (
                  showInquiryForm ? (
                    inquiryForm
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowInquiryForm(true)}
                      className="mt-3 h-12 inline-flex items-center justify-center gap-2 rounded-full border line-rule bg-card font-display font-bold text-sm md:text-base text-[rgb(var(--fg))] hover:border-[#02d683] transition-colors"
                    >
                      <MessageSquare className="h-4 w-4" /> Inquire for order
                    </button>
                  )
                ) : (
                  <Link
                    href="/contact"
                    className="mt-3 h-12 inline-flex items-center justify-center gap-2 rounded-full border line-rule bg-card font-display font-bold text-sm md:text-base text-[rgb(var(--fg))] hover:border-[#02d683] transition-colors"
                  >
                    <MessageSquare className="h-4 w-4" /> Questions? Talk to Sales
                  </Link>
                )}

                {/* Trust notes */}
                <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 font-body text-xs text-muted">
                  <li className="flex items-center gap-2">
                    <Lock className="h-4 w-4 shrink-0 text-[#02a868]" /> Secure checkout via Stripe
                  </li>
                  {installOffer && (
                    <li className="flex items-center gap-2">
                      <CalendarCheck className="h-4 w-4 shrink-0 text-[#02a868]" /> We schedule your install
                    </li>
                  )}
                  <li className="flex items-center gap-2">
                    <Tag className="h-4 w-4 shrink-0 text-[#02a868]" /> Prices in CAD
                  </li>
                </ul>
              </>
            ) : !showInquiryForm ? (
              <div className="mt-6 flex flex-col gap-3">
                <button
                  onClick={() => setShowInquiryForm(true)}
                  className="h-12 inline-flex items-center justify-center rounded-full bg-[#02d683] font-display font-bold text-base text-ink hover:scale-[1.02] transition-transform shadow-md touch-manipulation [-webkit-tap-highlight-color:transparent]"
                >
                  Inquire for order
                </button>
                <Link
                  href="/contact"
                  className="h-12 inline-flex items-center justify-center gap-2 rounded-full border line-rule bg-card font-display font-bold text-base text-[rgb(var(--fg))] hover:border-[#02d683] transition-colors"
                >
                  <MessageSquare className="h-4 w-4" /> Questions? Talk to Sales
                </Link>
              </div>
            ) : (
              inquiryForm
            )}

            {/* Wholesale Shipping & Logistics box: hidden for now
            {!isEv && (
              <div className="mt-6 rounded-2xl border line-rule bg-card p-5">
                <h3 className="font-display font-bold text-base text-[rgb(var(--fg))]">Wholesale Shipping & Logistics</h3>
                <p className="mt-2 font-body text-xs text-muted leading-relaxed">
                  Hardware pricing is determined by volume tiers. Minimum order quantities apply for custom ambient light logo manufacturing. All units ship fully certified (CE/FCC/RoHS) in standard 50-piece master cartons.
                </p>
              </div>
            )}
            */}
          </div>
        </div>

        {/* Tabs */}
        <section className="mt-14 md:mt-20">
          <div role="tablist" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b line-rule [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabs.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`shrink-0 border-b-2 px-4 py-3 font-body text-sm font-bold transition-colors ${
                  tab === t.key ? "border-[#02d683] text-[rgb(var(--fg))]" : "border-transparent text-muted hover:text-[rgb(var(--fg))]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="pt-6">
            {tab === "description" && (
              <div className="max-w-3xl space-y-4 font-body text-base text-muted leading-relaxed">
                {descriptionParts.length > 0 ? (
                  descriptionParts.map((part, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {part}
                    </p>
                  ))
                ) : (
                  <p>No description yet. Talk to our sales team for more details about this product.</p>
                )}
              </div>
            )}

            {tab === "overview" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(rows.length ? rows.slice(0, 3) : [{ label: product.model, value: product.productName }]).map((r) => (
                  <div key={r.label} className="rounded-2xl bg-[rgb(var(--bg-dim))] p-5">
                    <Check className="h-4 w-4 text-[#02a868]" />
                    <p className="mt-3 font-display font-bold text-base text-[rgb(var(--fg))]">{r.label}</p>
                    <p className="mt-1 font-body text-sm text-muted leading-relaxed">{r.value}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === "specs" && (
              <dl className="max-w-3xl divide-y divide-[rgb(var(--line))] rounded-2xl border line-rule bg-card px-5">
                {rows.map((r) => (
                  <div key={r.label} className="flex items-start justify-between gap-6 py-3.5">
                    <dt className="font-body text-sm text-muted">{r.label}</dt>
                    <dd className="font-body text-sm font-bold text-right text-[rgb(var(--fg))]">{r.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {tab === "install" && installOffer && (
              <div className="max-w-3xl rounded-2xl bg-[rgb(var(--bg-dim))] p-5 md:p-6">
                <Wrench className="h-5 w-5 text-[#02a868]" />
                <p className="mt-3 font-display font-bold text-lg text-[rgb(var(--fg))]">
                  Professional installation · {cad(installOffer.price)}{" "}
                  <span className="font-body font-normal text-sm text-muted">
                    {installOffer.priceType === "per_order" ? "per order" : "per unit"}
                  </span>
                </p>
                <p className="mt-2 font-body text-sm text-muted leading-relaxed">
                  {installOffer.description || "A licensed installer sets up your product and checks that it works."}
                </p>
                <p className="mt-2 font-body text-sm text-muted">
                  {installOffer.required
                    ? "This product is always sold with installation."
                    : "Tick “Add professional installation” before adding to cart."}
                </p>
              </div>
            )}

            {tab === "faq" && (
              <div className="max-w-3xl space-y-2">
                {faqs.map((f) => (
                  <details key={f.q} className="group rounded-2xl border line-rule bg-card px-5 py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-bold text-sm text-[rgb(var(--fg))]">
                      {f.q}
                      <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
                    </summary>
                    <p className="mt-2 font-body text-sm text-muted leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Pairs well with */}
        {others.length > 0 && (
          <section className="mt-14 md:mt-20">
            <div className="flex items-end justify-between gap-4 mb-5">
              <h2 className="font-display font-extrabold text-2xl md:text-3xl tracking-tight text-[rgb(var(--fg))]">Pairs well with</h2>
              <Link href={listHref} className="font-body text-sm font-bold text-[#02a868] underline underline-offset-2 whitespace-nowrap">
                View all {isEv ? "EV products" : "products"} →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {others.map((o) => (
                <Link
                  key={o._id || o.model}
                  href={hrefOf(o)}
                  className="flex items-center gap-4 rounded-2xl border line-rule bg-card p-3 hover:border-[#02d683] transition-colors"
                >
                  <span className="h-16 w-16 shrink-0 rounded-xl bg-white p-1.5">
                    <img src={o.image} alt="" loading="lazy" className="h-full w-full object-contain" onError={(e) => (e.currentTarget.src = NO_IMAGE)} />
                  </span>
                  <span className="min-w-0">
                    {o.category && <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#02a868]">{o.category}</span>}
                    <span className="block truncate font-display font-bold text-sm text-[rgb(var(--fg))]">{titleOf(o)}</span>
                    <span className="block font-body text-xs text-muted">
                      {Number(o.price) > 0 ? `${cad(Number(o.price))} CAD` : "Ask for price"}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
