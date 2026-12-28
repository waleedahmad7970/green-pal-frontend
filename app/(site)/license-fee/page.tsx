"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import LicenseApplyForm from "@/components/LicenseApplyForm";
import {
    BedDouble,
    CalendarDays,
    Coffee,
    Dumbbell,
    GraduationCap,
    Martini,
    Plane,
    ShoppingBag,
    SquarePlus,
    Ticket,
} from "lucide-react";

// Same design tokens as the plans page: signal / signal-dim / ink / card / surface / muted.
// Everything you may want to edit later lives in the config block below.

const EASE = [0.16, 1, 0.3, 1] as const;

const BTN =
    "bg-signal text-ink font-body font-bold hover:bg-signal-dim transition-all duration-200 shadow-xl shadow-signal/20";
const CARD = "bg-card";
const CHECK_BUBBLE =
    "bg-signal text-ink flex items-center justify-center shrink-0 rounded-full";

// ---------- CONFIG (edit content here) ----------
const LICENSE = {
    price: "$1,000",
    currency: "CAD",
    priceLabel: "License fee — starting from",
};

const HERO_POINTS = [
    "CAD $1,000 Business License",
    "Exclusive Machine Discounts",
    "Unlimited Machine Purchases",
    "Scalable Business Opportunity",
];

const STAGES = [
    { tag: "Start", art: "one", text: "Deploy your first charging station." },
    { tag: "Grow", art: "few", text: "Expand across multiple business locations." },
    { tag: "Scale", art: "network", text: "Build your own network of Greenpal charging stations." },
] as const;

const STATS = [
    { value: "$1,000", label: "License fee, starting from (CAD)" },
    { value: "80%", label: "Of rental revenue is yours" },
    { value: "3 days", label: "Station ships after payment" },
    { value: "3 years", label: "Initial term, renews" },
];

const INCLUDED = [
    { title: "1 × Pulse 8 station", text: "Countertop station with 8 power banks. You own it.", value: "$1,000" },
    { title: "License fee", text: "Territory registration, training programme, launch kit, marketing assets, platform access and launch support.", value: "$1,000" },
];

const BENEFITS = [
    { title: "Your own territory", text: "Pick any open territory, first-come first-served. Once it is registered, it is yours." },
    { title: "Proven network", text: "Stations are already live at gyms, clinics, bars and arenas across Edmonton. You join a working business." },
    { title: "We run the tech", text: "Rentals, payments, returns and statements run on the Greenpal platform and app. You never handle cash or card data." },
    { title: "Training & support", text: "Venue playbook, pitch kit, partnership template and a real support line. We stay with you after launch." },
];

const MONEY = [
    {
        icon: "battery",
        title: "Power Bank Rental Revenue",
        text: "Generate revenue whenever customers rent power banks from your deployed Greenpal charging stations.",
        share: "80%",
        shareText: "of net rental revenue to you, paid monthly",
    },
    {
        icon: "screen",
        title: "Digital Advertising Revenue",
        text: "Unlock additional revenue opportunities through digital advertising on compatible Greenpal charging stations.",
        share: "80%",
        shareText: "of screen advertising revenue to you",
    },
] as const;

const EXAMPLE = [
    { label: "Station rental revenue / year", value: "$14,600" },
    { label: "Your 80% share / year", value: "$11,680", strong: true },
    { label: "Your share / month", value: "$973" },
    { label: "Greenpal's 20% share", value: "$2,920" },
];

const TIERS = [
    { name: "Launch", price: "$2,000", stations: "1 station", banks: "8 power banks", current: true },
    { name: "Starter", price: "$5,000", stations: "4 stations", banks: "32 power banks" },
    { name: "Growth", price: "$10,000", stations: "9 stations", banks: "72 power banks" },
];

const TIER_NOTES = [
    "Training and onboarding included in every tier",
    "Same 80% rental share in every tier",
    "30% on order, 70% on shipment",
];

const VENUES = [
    { icon: Coffee, name: "Restaurants and cafés" },
    { icon: BedDouble, name: "Hotels" },
    { icon: ShoppingBag, name: "Shopping malls" },
    { icon: GraduationCap, name: "Universities" },
    { icon: SquarePlus, name: "Hospitals and clinics" },
    { icon: Dumbbell, name: "Gyms and fitness centres" },
    { icon: Ticket, name: "Entertainment venues" },
    { icon: Plane, name: "Airports" },
    { icon: Martini, name: "Bars and nightclubs" },
    { icon: CalendarDays, name: "Events and exhibitions" },
];

const VENUE_GETS = [
    "A service their guests already ask for",
    "Zero cost to host the station",
    "A share of rental revenue (20% under standard terms)",
    "80% of screen advertising revenue",
    "Their own branding on the station screen",
];

const PULSE = [
    { name: "Pulse 8", detail: "8 banks · countertop", note: "Your launch station" },
    { name: "Pulse 12", detail: "12 banks · countertop", note: "Busier venues" },
    { name: "Pulse 24", detail: "24 banks · floor totem", note: "Large venues" },
    { name: "Pulse 48", detail: "48 banks · floor totem", note: "Crowds and arenas" },
];

const STEPS = [
    { n: "01", title: "Get Your License", text: "Become a Greenpal License Partner for CAD $1,000." },
    { n: "02", title: "Unlock Exclusive Discounts", text: "Access special partner pricing across our charging station range." },
    { n: "03", title: "Choose Your Machines", text: "Purchase one or multiple machines according to your business goals." },
    { n: "04", title: "Deploy Your Stations", text: "Install your charging stations at suitable high-traffic locations." },
    {
        n: "05",
        title: "Earn and Expand",
        text: "Generate revenue through power bank rentals and eligible advertising opportunities. Expand your network by purchasing additional machines.",
    },
];

const WHY_PARTNER = [
    { title: "Affordable business entry", text: "Get started with a single CAD $1,000 license fee." },
    { title: "Exclusive machine discounts", text: "Partner pricing on every Greenpal charging station." },
    { title: "Unlimited machine purchases", text: "Buy as many machines as your business needs." },
    { title: "Flexible business expansion", text: "Add stations and mix models whenever you’re ready." },
    { title: "Multiple revenue opportunities", text: "Earn from power bank rentals and eligible digital advertising." },
    { title: "No fixed investment packages", text: "You decide how many machines to buy, and when." },
    { title: "Greenpal charging technology", text: "Self-service stations and a platform that handles payments and statements." },
    { title: "Training and launch support", text: "Training, a launch kit and marketing assets to get you started." },
];

const FIRST_30 = [
    { when: "Day 1", what: "Order confirmed, $600 paid, territory registered" },
    { when: "Days 1–3", what: "Station ships, $1,400 balance due" },
    { when: "Week 1", what: "Platform set up, training completed, launch kit in hand" },
    { when: "Week 2", what: "Venue list built, first meetings booked" },
    { when: "Week 3", what: "First partnership agreements signed, installs scheduled" },
    { when: "Week 4", what: "First stations live, first rentals tracked" },
    { when: "Day 30", what: "Launch review with Greenpal" },
];

const RISKS = [
    "Income is not guaranteed. It depends on your venues, placements and effort.",
    "Greenpal is early-stage, incorporated in 2026. You share the risks of a young company.",
    "Advertising is a bonus on top of rentals, not the reason the numbers work.",
    "Stations do not place themselves. Operators who work the playbook do better.",
];

const FAQ = [
    {
        q: "How much does a Greenpal Business License cost?",
        a: "The Greenpal Business License costs CAD $1,000. Machines are bought separately.",
    },
    {
        q: "What is included in the business license?",
        a: "Territory registration, the training programme, a launch kit, marketing assets, platform access and launch support. It also gives you partner pricing on Greenpal charging stations.",
    },
    {
        q: "Are machines included in the license fee?",
        a: "No. The license fee does not include machines. You buy stations separately at partner pricing.",
    },
    {
        q: "Can I start with just one machine?",
        a: "Yes. You can start with a single station and add more whenever you're ready.",
    },
    {
        q: "How many machines can I purchase?",
        a: "There is no set number. Buy as many machines as your business needs.",
    },
    {
        q: "Can I purchase different machine models?",
        a: "Yes. You can mix Pulse 8, Pulse 12, Pulse 24 and Pulse 48 stations under the same license.",
    },
    {
        q: "Can I purchase additional machines later?",
        a: "Yes. You can add stations at any time under the same license, on the same 30% on order, 70% on shipment terms.",
    },
    {
        q: "How can I access exclusive machine pricing?",
        a: "Partner pricing applies to every Greenpal station you buy as a license partner.",
    },
    {
        q: "How do I generate revenue?",
        a: "From power bank rentals and eligible screen advertising. You receive 80% of net rental revenue and 80% of screen advertising revenue, paid monthly on one statement.",
    },
    {
        q: "How do I become a license partner?",
        a: "Contact us through the Contact page, by email at info@thegreenpal.ca or by phone at 780-719-5725. We'll talk through your plans, send you the disclosure document and get you started.",
    },
];

// ---------- ANIMATION HELPERS ----------
const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09 } },
};

const viewport = { once: true, margin: "-80px" } as const;

function Check({ className = "" }: { className?: string }) {
    return (
        <svg
            className={`w-4 h-4 shrink-0 ${className}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.4}
        >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
    );
}

function MoneyIcon({ kind, className = "" }: { kind: "battery" | "screen"; className?: string }) {
    return (
        <svg
            className={`w-10 h-10 ${className}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
        >
            {kind === "battery" ? (
                <>
                    <rect x="7" y="3" width="10" height="18" rx="2.5" />
                    <path d="M10.5 1.8h3" />
                    <path d="M12.8 7.5 10.5 12h3l-2.3 4.5" />
                </>
            ) : (
                <>
                    <rect x="3" y="4" width="18" height="12" rx="2" />
                    <path d="M7 8.5h10M7 11.5h6" />
                    <path d="M12 16v4M8.5 20h7" />
                </>
            )}
        </svg>
    );
}

/** Small drawings for the Start / Grow / Scale cards */
function StageArt({ kind }: { kind: "one" | "few" | "network" }) {
    if (kind === "one") {
        return <span className="block w-8 h-14 rounded-lg bg-signal" />;
    }
    if (kind === "few") {
        return (
            <span className="flex items-end gap-2">
                <span className="block w-8 h-14 rounded-lg bg-signal" />
                <span className="block w-8 h-14 rounded-lg bg-signal" />
                <span className="block w-7 h-11 rounded-lg bg-ink [html[data-theme=dark]_&]:bg-sand/80" />
                <span className="block w-7 h-11 rounded-lg bg-ink [html[data-theme=dark]_&]:bg-sand/80" />
            </span>
        );
    }
    // network: three columns of dots joined to a centre line
    const cols = [50, 100, 150];
    return (
        <svg viewBox="0 0 200 72" className="w-48 h-16" aria-hidden>
            <g stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" className="text-sand">
                <line x1="10" y1="36" x2="190" y2="36" />
                {cols.map((x) => (
                    <line key={x} x1={x} y1="8" x2={x} y2="64" />
                ))}
            </g>
            <g className="fill-signal">
                <circle cx="10" cy="36" r="8" />
                <circle cx="190" cy="36" r="8" />
                {cols.map((x) => (
                    <g key={x}>
                        <circle cx={x} cy="8" r="8" />
                        <circle cx={x} cy="64" r="8" />
                    </g>
                ))}
            </g>
            <circle cx="100" cy="36" r="10" className="fill-white" />
        </svg>
    );
}

function SectionHead({ title, sub }: { title: string; sub?: React.ReactNode }) {
    return (
        <motion.div variants={fadeUp} className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight">{title}</h2>
            {sub && (
                <p className="font-body text-base text-muted leading-relaxed mt-4">{sub}</p>
            )}
        </motion.div>
    );
}

function Section({
    id,
    children,
}: {
    id?: string;
    children: React.ReactNode;
}) {
    return (
        <motion.div
            id={id}
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="mb-24 scroll-mt-32"
        >
            {children}
        </motion.div>
    );
}

function FaqList() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
            {FAQ.map((faq, index) => {
                const isOpen = openIndex === index;
                return (
                    <motion.div
                        key={faq.q}
                        variants={fadeUp}
                        className="border line-rule rounded-2xl bg-card overflow-hidden transition-colors duration-300"
                    >
                        <button
                            onClick={() => setOpenIndex(isOpen ? null : index)}
                            className="w-full flex items-center justify-between p-6 md:p-8 text-left focus:outline-none group"
                        >
                            <span className="font-display font-semibold text-lg md:text-xl transition-colors duration-300 group-hover:text-[#02d683]">
                                {faq.q}
                            </span>
                            <span
                                className={`flex-shrink-0 ml-4 transition-all duration-300 group-hover:text-[#02d683] ${
                                    isOpen ? "rotate-45" : "rotate-0"
                                }`}
                            >
                                <svg
                                    className="w-6 h-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 4.5v15m7.5-7.5h-15"
                                    />
                                </svg>
                            </span>
                        </button>

                        <div
                            className={`grid transition-all duration-300 ease-in-out ${
                                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                            }`}
                        >
                            <div className="overflow-hidden">
                                <p className="font-body text-muted px-6 md:px-8 pb-6 md:pb-8 leading-relaxed">
                                    {faq.a}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}

export default function LicenseFeePage() {
    return (
        <div className="min-h-screen bg-surface text-current transition-colors duration-500 pt-28 md:pt-36 pb-28">
            <div className="relative z-10 container-edit">
                {/* --- HERO --- */}
                <motion.div
                    variants={stagger}
                    initial="hidden"
                    animate="show"
                    className="text-center max-w-4xl mx-auto mb-16 md:mb-20"
                >
                    <motion.div
                        variants={fadeUp}
                        className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-signal/60 bg-card mb-7"
                    >
                        <span className="relative flex w-2 h-2">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-signal opacity-70 animate-ping" />
                            <span className="relative inline-flex w-2 h-2 rounded-full bg-signal" />
                        </span>
                        <span className="font-mono text-xs uppercase tracking-[0.22em] font-semibold text-signal-dim dark:text-signal">
                            Greenpal Business License
                        </span>
                    </motion.div>

                    <motion.h1
                        variants={fadeUp}
                        className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight leading-[1.04] mb-6"
                    >
                        One License.{" "}
                        <span className="accent inline-block">Unlimited Opportunities.</span>
                    </motion.h1>

                    <motion.p
                        variants={fadeUp}
                        className="font-body text-base sm:text-lg md:text-xl text-muted max-w-2xl mx-auto leading-relaxed mb-8"
                    >
                        Start your own power bank rental business with Greenpal for just CAD
                        $1,000. Unlock exclusive machine discounts, build your network and
                        grow your business at your own pace.
                    </motion.p>

                    <motion.ul
                        variants={fadeUp}
                        className="flex flex-wrap items-center justify-center gap-2.5 lg:gap-2 mb-10 lg:-mx-16 xl:-mx-24"
                    >
                        {HERO_POINTS.map((point) => (
                            <li
                                key={point}
                                className="inline-flex items-center gap-2 px-4 lg:px-3.5 py-2 rounded-full border line-rule bg-card font-body text-sm lg:text-[13px] font-medium whitespace-nowrap"
                            >
                                <span className={`w-5 h-5 ${CHECK_BUBBLE}`}>
                                    <Check className="w-3 h-3" />
                                </span>
                                {point}
                            </li>
                        ))}
                    </motion.ul>

                    <motion.div
                        variants={fadeUp}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <Link
                            href="/contact"
                            className={`inline-flex items-center justify-center px-8 py-4 rounded-full text-lg ${BTN}`}
                        >
                            Become a License Partner
                        </Link>
                        <a
                            href="#how-it-works"
                            className="px-7 py-3.5 rounded-full border border-signal/60 font-display font-semibold text-sm hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                            Learn More ↓
                        </a>
                    </motion.div>
                </motion.div>

                {/* --- HOW IT WORKS --- */}
                <Section id="how-it-works">
                    <motion.div
                        variants={fadeUp}
                        className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 md:mb-12"
                    >
                        <div className="max-w-2xl">
                            <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-dim dark:text-signal font-semibold">
                                How it works
                            </span>
                            <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mt-3">
                                From license to live network in five steps.
                            </h2>
                        </div>
                        <p className="font-body text-base text-muted leading-relaxed max-w-sm lg:pb-2">
                            One license, then grow on your terms. No fixed packages, no set number of machines.
                        </p>
                    </motion.div>

                    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {STEPS.map((s, i) => {
                            const last = i === STEPS.length - 1;
                            return (
                                <motion.li
                                    key={s.n}
                                    variants={fadeUp}
                                    className={`flex flex-col rounded-[20px] p-6 transition-shadow duration-300 hover:shadow-lg ${
                                        last
                                            ? "bg-ink text-white sm:col-span-2 lg:col-span-1 border border-transparent [html[data-theme=dark]_&]:border-signal/60"
                                            : `border line-rule ${CARD}`
                                    }`}
                                >
                                    <span
                                        className={`font-mono text-sm font-semibold ${
                                            last ? "text-signal" : "text-signal-dim dark:text-signal"
                                        }`}
                                    >
                                        {s.n}
                                    </span>
                                    <h3 className="font-display font-bold text-lg leading-snug mt-4 mb-3">
                                        {s.title}
                                    </h3>
                                    <p
                                        className={`font-body text-sm leading-relaxed ${
                                            last ? "text-white/75" : "text-muted"
                                        }`}
                                    >
                                        {s.text}
                                    </p>
                                </motion.li>
                            );
                        })}
                    </ol>

                    {/* "Your first 30 days" hidden for now. Remove this comment wrapper to show it again.
                    <motion.div variants={fadeUp} className={`rounded-2xl shadow-md p-6 sm:p-8 ${CARD}`}>
                        <h3 className="font-display font-bold text-xl mb-5">Your first 30 days</h3>
                        <ul className="divide-y divide-current/10">
                            {FIRST_30.map((f) => (
                                <li
                                    key={f.when}
                                    className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 py-3"
                                >
                                    <span className="font-mono text-xs uppercase tracking-wider text-signal-dim dark:text-signal font-semibold sm:w-24 shrink-0">
                                        {f.when}
                                    </span>
                                    <span className="font-body text-sm">{f.what}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                    */}
                </Section>

                {/* --- WHY BECOME A LICENSE PARTNER --- */}
                <Section id="why-partner">
                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 items-start">
                        <motion.div variants={fadeUp} className="lg:pt-2">
                            <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-dim dark:text-signal font-semibold">
                                Why Greenpal
                            </span>
                            <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mt-3 mb-6">
                                Why Become a Greenpal License Partner?
                            </h2>
                            <p className="font-body text-base md:text-lg text-muted leading-relaxed mb-8 max-w-md">
                                A low-cost way into the shared-charging market, with the freedom to grow as
                                fast or as steadily as you choose.
                            </p>
                            <Link
                                href="/contact"
                                className={`inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm ${BTN}`}
                            >
                                Become a License Partner
                            </Link>
                        </motion.div>

                        <motion.ul
                            variants={fadeUp}
                            className={`grid grid-cols-1 sm:grid-cols-2 rounded-[20px] border line-rule overflow-hidden ${CARD}`}
                        >
                            {WHY_PARTNER.map((w, i) => (
                                <li
                                    key={w.title}
                                    className={`p-6 sm:p-7 border-b line-rule ${
                                        i % 2 === 0 ? "sm:border-r" : ""
                                    } ${i === WHY_PARTNER.length - 1 ? "border-b-0" : ""} ${
                                        i >= WHY_PARTNER.length - 2 ? "sm:border-b-0" : ""
                                    }`}
                                >
                                    <h3 className="font-display font-bold text-lg leading-snug mb-2">
                                        {w.title}
                                    </h3>
                                    <p className="font-body text-sm text-muted leading-relaxed">{w.text}</p>
                                </li>
                            ))}
                        </motion.ul>
                    </div>
                </Section>

            </div>

            {/* --- HOW YOU MAKE MONEY (full-width dark band) --- */}
            <section
                id="revenue"
                className="bg-ink text-sand py-20 md:py-28 mb-24 scroll-mt-32 [html[data-theme=dark]_&]:bg-[#021a13] [html[data-theme=dark]_&]:border-y [html[data-theme=dark]_&]:border-signal/15"
            >
                <motion.div
                    variants={stagger}
                    initial="hidden"
                    whileInView="show"
                    viewport={viewport}
                    className="relative z-10 container-edit"
                >
                    <motion.div variants={fadeUp}>
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal font-semibold">
                            How you make money
                        </span>
                        <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mt-3 mb-10 md:mb-12 max-w-3xl">
                            Two ways every station can work for you.
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {MONEY.map((m, i) => {
                                const main = i === 0;
                                return (
                                    <motion.div
                                        key={m.title}
                                        variants={fadeUp}
                                        className={`flex flex-col rounded-[24px] p-7 sm:p-10 border ${
                                            main
                                                ? "bg-signal text-ink border-signal"
                                                : "bg-white/[0.04] text-sand border-signal/25"
                                        }`}
                                    >
                                        <MoneyIcon kind={m.icon} className={main ? "text-ink" : "text-signal"} />
                                        <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-tight mt-6 mb-4">
                                            {m.title}
                                        </h3>
                                        <p
                                            className={`font-body text-base leading-relaxed max-w-md mb-7 ${
                                                main ? "text-ink/80" : "text-sand/75"
                                            }`}
                                        >
                                            {m.text}
                                        </p>
                                        <div
                                            className={`mt-auto pt-6 border-t flex flex-wrap items-baseline gap-x-3 gap-y-1 ${
                                                main ? "border-ink/15" : "border-white/10"
                                            }`}
                                        >
                                            <span
                                                className={`font-display font-extrabold text-4xl sm:text-5xl tracking-tight ${
                                                    main ? "text-ink" : "text-signal"
                                                }`}
                                            >
                                                {m.share}
                                            </span>
                                            <span
                                                className={`font-body text-sm ${
                                                    main ? "text-ink/80" : "text-sand/75"
                                                }`}
                                            >
                                                {m.shareText}
                                            </span>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        <p className="font-body text-xs text-sand/60 leading-relaxed mt-8">
                            Revenue shares reflect Greenpal&apos;s current standard terms. Income is not guaranteed
                            and depends on location, usage and operator effort.
                        </p>
                    </motion.div>
                </motion.div>
            </section>

            <div className="relative z-10 container-edit">
                {/* --- GROW AT YOUR PACE --- */}
                <Section id="grow">
                    <motion.div variants={fadeUp} className="max-w-3xl mb-10 md:mb-12">
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-dim dark:text-signal font-semibold">
                            Grow at your pace
                        </span>
                        <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mt-3 mb-4">
                            One License. Endless Possibilities.
                        </h2>
                        <p className="font-body text-base md:text-lg text-muted leading-relaxed max-w-2xl">
                            Three illustrative stages, not fixed packages. Move between them whenever it
                            makes sense for your business.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 mb-8">
                        {STAGES.map((st, i) => {
                            const last = i === STAGES.length - 1;
                            return (
                                <motion.div
                                    key={st.tag}
                                    variants={fadeUp}
                                    className={`flex flex-col rounded-[20px] p-7 sm:p-8 ${
                                        last
                                            ? "bg-ink text-sand border border-transparent [html[data-theme=dark]_&]:border-signal/60"
                                            : `border line-rule ${CARD}`
                                    }`}
                                >
                                    <div className="h-20 flex items-center justify-center mb-8">
                                        <StageArt kind={st.art} />
                                    </div>
                                    <span
                                        className={`font-mono text-xs uppercase tracking-[0.2em] font-semibold ${
                                            last ? "text-signal" : "text-signal-dim dark:text-signal"
                                        }`}
                                    >
                                        {st.tag}
                                    </span>
                                    <h3 className="font-display font-bold text-xl leading-snug mt-3">
                                        {st.text}
                                    </h3>
                                </motion.div>
                            );
                        })}
                    </div>

                    <motion.div
                        variants={fadeUp}
                        className="flex items-start gap-4 rounded-[20px] bg-signal/10 px-6 py-6 sm:px-8"
                    >
                        <svg
                            className="w-7 h-7 shrink-0 text-signal-dim [html[data-theme=dark]_&]:text-signal"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
                        >
                            <circle cx="12" cy="12" r="9.5" />
                            <path d="m7.8 12.3 2.8 2.8 5.6-5.8" />
                        </svg>
                        <p className="font-body text-base leading-relaxed">
                            <strong className="font-semibold">
                                You don&apos;t need a separate license for every machine.
                            </strong>{" "}
                            One Greenpal Business License covers every station you buy, across every model.
                        </p>
                    </motion.div>
                </Section>

            </div>

            {/* --- VENUES (full-width band, light tint of the theme green) --- */}
            <section
                id="locations"
                className="bg-signal/10 py-20 md:py-28 mb-24 scroll-mt-32"
            >
                <motion.div
                    variants={stagger}
                    initial="hidden"
                    whileInView="show"
                    viewport={viewport}
                    className="relative z-10 container-edit"
                >
                    <motion.div variants={fadeUp} className="max-w-3xl mb-10 md:mb-12">
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-dim dark:text-signal font-semibold">
                            Where stations thrive
                        </span>
                        <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mt-3 mb-4">
                            Ideal Business Locations
                        </h2>
                        <p className="font-body text-base md:text-lg text-muted leading-relaxed">
                            Anywhere people stay a while and their phones run low.
                        </p>
                    </motion.div>
                    <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                        {VENUES.map(({ icon: Icon, name }) => (
                            <motion.li
                                key={name}
                                variants={fadeUp}
                                className={`rounded-[18px] p-5 sm:p-6 flex flex-col gap-4 transition-shadow duration-300 hover:shadow-lg ${CARD}`}
                            >
                                <Icon className="w-6 h-6 text-signal-dim" strokeWidth={1.8} aria-hidden />
                                <span className="font-display font-bold text-base leading-snug">{name}</span>
                            </motion.li>
                        ))}
                    </ul>
                    {/* "What the venue gets" box, hidden for now. Remove this comment wrapper to show it again.
                        <motion.div variants={fadeUp} className={`rounded-[20px] shadow-md p-8 ${CARD}`}>
                            <h3 className="font-display font-bold text-xl mb-5">
                                What the venue gets
                            </h3>
                            <ul className="space-y-4">
                                {VENUE_GETS.map((g) => (
                                    <li key={g} className="flex items-start gap-2.5 font-body text-sm">
                                        <span className={`mt-0.5 w-5 h-5 ${CHECK_BUBBLE}`}>
                                            <Check className="w-3 h-3" />
                                        </span>
                                        {g}
                                    </li>
                                ))}
                            </ul>
                            <p className="font-body text-xs text-muted mt-6 leading-relaxed">
                                Live today at Pawn Shop Live, Chop Shop Physiques, B Street
                                Bar, VRtual Arena, Evolution Wonderlounge, Cure MD and more.
                            </p>
                        </motion.div>
                    */}
                </motion.div>
            </section>

            <div className="relative z-10 container-edit">
                {/* --- KEY NUMBERS --- */}
                {/* Hidden for now: the four number boxes ($1,000 / 80% / 3 days / 3 years). Remove this comment wrapper to show it again.
                <Section>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {STATS.map((s) => (
                            <motion.div
                                key={s.label}
                                variants={fadeUp}
                                className={`rounded-[20px] shadow-md p-6 text-center ${CARD}`}
                            >
                                <div className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight accent">
                                    {s.value}
                                </div>
                                <div className="font-body text-xs sm:text-sm text-muted mt-2 leading-snug">
                                    {s.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </Section>
                */}

                {/* --- PRICE + WHAT'S INCLUDED --- */}
                {/* Hidden for now: PRICE + WHAT'S INCLUDED ("License fee — starting from"). Remove this comment wrapper to show it again.
                <Section>
                    <motion.div
                        variants={fadeUp}
                        className={`grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 rounded-[20px] shadow-lg p-8 sm:p-12 ${CARD}`}
                    >
                        <div className="flex flex-col justify-center">
                            <span className="font-mono text-xs uppercase tracking-wider text-signal-dim dark:text-signal font-semibold mb-3">
                                {LICENSE.priceLabel}
                            </span>
                            <div className="flex items-baseline gap-3 flex-wrap mb-4">
                                <span className="font-display font-extrabold text-6xl sm:text-7xl tracking-tight">
                                    {LICENSE.price}
                                </span>
                                <span className="font-display font-bold text-xl text-muted">
                                    {LICENSE.currency}
                                </span>
                            </div>
                            <p className="font-body text-sm text-muted leading-relaxed mb-2 max-w-md">
                                With one Pulse 8 station ($1,000), the Launch package is{" "}
                                <strong className="text-current">$2,000 in total</strong>. Pay{" "}
                                <strong className="text-current">30% ($600)</strong> when
                                you order and <strong className="text-current">70% ($1,400)</strong>{" "}
                                when your station ships. It ships within 3 days.
                            </p>
                            <p className="font-body text-xs text-muted leading-relaxed mb-8 max-w-md">
                                No payment is taken until you have received and reviewed our
                                disclosure document.
                            </p>
                            <div>
                                <Link
                                    href="/contact"
                                    className={`inline-flex items-center justify-center px-8 py-4 rounded-full text-base ${BTN}`}
                                >
                                    Get the disclosure document
                                </Link>
                            </div>
                        </div>

                        <div>
                            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight mb-5">
                                What the $2,000 Launch package includes
                            </h2>
                            <ul className="space-y-5">
                                {INCLUDED.map((item) => (
                                    <li key={item.title} className="flex items-start gap-3">
                                        <span className={`mt-0.5 w-6 h-6 ${CHECK_BUBBLE}`}>
                                            <Check className="w-3.5 h-3.5" />
                                        </span>
                                        <div className="flex-1">
                                            <div className="flex items-baseline justify-between gap-4">
                                                <h3 className="font-display font-bold text-base">
                                                    {item.title}
                                                </h3>
                                                <span className="font-mono text-sm text-muted">
                                                    {item.value}
                                                </span>
                                            </div>
                                            <p className="font-body text-sm text-muted leading-snug mt-1">
                                                {item.text}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                </Section>
                */}

                {/* --- BENEFITS --- */}
                {/* Hidden for now: "Why get a license with us.". Remove this comment wrapper to show it again.
                <Section>
                    <SectionHead title="Why get a license with us." />
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
                        {BENEFITS.map((b, i) => (
                            <motion.div
                                key={b.title}
                                variants={fadeUp}
                                whileHover={{ y: -8 }}
                                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                                className={`flex flex-col rounded-[20px] shadow-md p-8 transition-shadow duration-300 hover:shadow-xl ${CARD}`}
                            >
                                <span className="font-mono text-[11px] text-muted/70 mb-4">
                                    0{i + 1}
                                </span>
                                <h3 className="font-display font-bold text-xl tracking-tight mb-3">
                                    {b.title}
                                </h3>
                                <p className="font-body text-sm text-muted leading-relaxed">
                                    {b.text}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </Section>
                */}

                {/* --- WORKED EXAMPLE --- */}
                {/* Hidden for now: "Example only" / "What could one station earn?". Remove this comment wrapper to show it again.
                <Section>
                    <motion.div
                        variants={fadeUp}
                        className={`rounded-[20px] shadow-lg p-8 sm:p-12 ${CARD}`}
                    >
                        <div className="max-w-2xl mb-8">
                            <span className="font-mono text-xs uppercase tracking-wider text-signal-dim dark:text-signal font-semibold">
                                Example only
                            </span>
                            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight mt-2 mb-3">
                                What could one station earn?
                            </h2>
                            <p className="font-body text-sm text-muted leading-relaxed">
                                Assumes 50% daily utilization (4 of the 8 slots rented once a
                                day), an average 2-hour rental at the standard hourly rate,
                                365 days a year.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {EXAMPLE.map((e) => (
                                <div
                                    key={e.label}
                                    className={`rounded-2xl p-5 border ${
                                        e.strong ? "border-signal bg-signal/10" : "border-current/10"
                                    }`}
                                >
                                    <div className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
                                        {e.value}
                                    </div>
                                    <div className="font-body text-xs text-muted mt-1 leading-snug">
                                        {e.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="font-body text-xs text-muted leading-relaxed mt-6 max-w-3xl">
                            Illustrative only. Real revenue varies by venue, placement and
                            month, and can be lower, including months with little or no
                            revenue. This is not a promise, forecast or guarantee of earnings.
                            Advertising revenue is extra and depends on contracts Greenpal
                            secures.
                        </p>
                    </motion.div>
                </Section>
                */}

                {/* --- TIERS --- */}
                {/* Hidden for now: "Start small. Grow when ready.". Remove this comment wrapper to show it again.
                <Section>
                    <SectionHead
                        title="Start small. Grow when ready."
                        sub="You are reading about the Launch package, the entry tier. Bigger tiers are there when you want more stations."
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                        {TIERS.map((t) => (
                            <motion.div
                                key={t.name}
                                variants={fadeUp}
                                className={`relative rounded-[20px] shadow-md p-8 ${CARD} ${
                                    t.current ? "ring-2 ring-signal" : ""
                                }`}
                            >
                                {t.current && (
                                    <span className="absolute -top-3 left-8 px-3 py-1 rounded-full bg-signal text-ink font-mono text-[11px] font-bold uppercase tracking-wider">
                                        This package
                                    </span>
                                )}
                                <h3 className="font-display font-bold text-xl mb-1">{t.name}</h3>
                                <div className="flex items-baseline gap-2 mb-5">
                                    <span className="font-display font-extrabold text-4xl tracking-tight">
                                        {t.price}
                                    </span>
                                    <span className="font-body text-sm text-muted">CAD</span>
                                </div>
                                <ul className="space-y-2 font-body text-sm">
                                    <li className="flex items-center gap-2">
                                        <Check className="text-signal-dim dark:text-signal" />
                                        {t.stations}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="text-signal-dim dark:text-signal" />
                                        {t.banks}
                                    </li>
                                </ul>
                            </motion.div>
                        ))}
                    </div>
                    <motion.ul
                        variants={fadeUp}
                        className="flex flex-wrap justify-center gap-x-8 gap-y-2 mt-8 font-body text-sm text-muted"
                    >
                        {TIER_NOTES.map((n) => (
                            <li key={n} className="flex items-center gap-2">
                                <Check className="text-signal-dim dark:text-signal" />
                                {n}
                            </li>
                        ))}
                    </motion.ul>
                </Section>
                */}

                {/* --- PULSE LINE --- */}
                {/* Hidden for now: "Room to scale.". Remove this comment wrapper to show it again.
                <Section>
                    <SectionHead
                        title="Room to scale."
                        sub="Same platform, same banks, bigger stations for busier venues."
                    />
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {PULSE.map((p, i) => (
                            <motion.div
                                key={p.name}
                                variants={fadeUp}
                                className={`rounded-[20px] shadow-md p-6 ${CARD} ${
                                    i === 0 ? "ring-2 ring-signal" : ""
                                }`}
                            >
                                <h3 className="font-display font-bold text-xl">{p.name}</h3>
                                <p className="font-body text-sm text-muted mt-1">{p.detail}</p>
                                <p className="font-mono text-[11px] uppercase tracking-wider text-signal-dim dark:text-signal mt-4">
                                    {p.note}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </Section>
                */}

                {/* --- RISKS --- */}
                {/* Hidden for now: "The honest part.". Remove this comment wrapper to show it again.
                <Section>
                    <SectionHead
                        title="The honest part."
                        sub="Greenpal is early-stage. Here is what to know before you decide."
                    />
                    <motion.ul
                        variants={fadeUp}
                        className={`rounded-[20px] shadow-md p-8 max-w-3xl mx-auto space-y-4 ${CARD}`}
                    >
                        {RISKS.map((r) => (
                            <li key={r} className="flex items-start gap-3 font-body text-sm leading-snug">
                                <span className="mt-0.5 w-5 h-5 rounded-full border border-signal text-signal-dim dark:text-signal flex items-center justify-center shrink-0 font-bold text-xs">
                                    !
                                </span>
                                {r}
                            </li>
                        ))}
                    </motion.ul>
                </Section>
                */}

                {/* --- FAQ --- */}
                <Section>
                    <SectionHead
                        title="Frequently Asked Questions"
                        sub={
                            <>
                                Still have questions? Email{" "}
                                <a href="mailto:info@thegreenpal.ca" className="font-bold text-current hover:underline">
                                    info@thegreenpal.ca
                                </a>{" "}
                                or call{" "}
                                <a href="tel:+17807195725" className="font-bold text-current hover:underline">
                                    780-719-5725
                                </a>
                                .
                            </>
                        }
                    />
                    <FaqList />
                </Section>

                {/* --- SMALL PRINT --- */}
                <p className="font-body text-xs text-muted max-w-3xl mx-auto text-center mb-24 leading-relaxed">
                    This page is a summary for information only. It is not a franchise
                    agreement, a disclosure document or an offer to sell a franchise.
                    Under Alberta's Franchises Act, Greenpal gives you a disclosure
                    document before you sign or pay anything. If this page differs from
                    those documents, they govern. Earnings figures are illustrative and
                    not guaranteed.
                </p>

            </div>

            {/* --- APPLY FORM (full-width band, light tint of the theme green) --- */}
            {/* Hidden for now: "Talk to our team about your license." form. Remove this comment wrapper to show it again
               (and point the "Become a License Partner" buttons back to "#apply").
            <section id="apply" className="bg-signal/10 py-20 md:py-28 mb-24 scroll-mt-24">
                <motion.div
                    variants={stagger}
                    initial="hidden"
                    whileInView="show"
                    viewport={viewport}
                    className="relative z-10 container-edit grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-start"
                >
                    <motion.div variants={fadeUp} className="lg:pt-2">
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal-dim dark:text-signal font-semibold">
                            Apply
                        </span>
                        <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mt-3 mb-6">
                            Talk to our team about your license.
                        </h2>
                        <p className="font-body text-base md:text-lg text-muted leading-relaxed mb-8 max-w-md">
                            Tell us a little about your plans. A member of our team will be in touch to walk you
                            through the license, partner pricing and next steps.
                        </p>
                        <ul className="space-y-5 font-body text-base">
                            <li>
                                <a href="mailto:info@thegreenpal.ca" className="inline-flex items-center gap-3 hover:underline">
                                    <svg className="w-5 h-5 text-signal-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                                        <rect x="3" y="5" width="18" height="14" rx="2" />
                                        <path d="m3.5 6.5 8.5 6 8.5-6" />
                                    </svg>
                                    info@thegreenpal.ca
                                </a>
                            </li>
                            <li>
                                <a href="tel:+17807195725" className="inline-flex items-center gap-3 hover:underline">
                                    <svg className="w-5 h-5 text-signal-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                                    </svg>
                                    780-719-5725
                                </a>
                            </li>
                        </ul>
                    </motion.div>
                    <motion.div variants={fadeUp}>
                        <LicenseApplyForm />
                    </motion.div>
                </motion.div>
            </section>
            */}

            <div className="relative z-10 container-edit">
                {/* --- BOTTOM CTA --- */}
                <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="show"
                    viewport={viewport}
                    className="relative overflow-hidden rounded-3xl bg-ink text-sand p-8 sm:p-14"
                >
                    <div className="absolute right-0 top-0 bottom-0 w-1/2 gp-motif opacity-20 pointer-events-none" />
                    <div className="relative z-10 max-w-2xl">
                        <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl tracking-tight text-sand leading-tight mb-4">
                            Start Small. Think Big. Grow Without Limits.
                        </h2>
                        <p className="font-body text-sand/70 text-base md:text-lg mb-8 leading-relaxed">
                            Get your Greenpal Business License for CAD $1,000 and unlock
                            exclusive machine discounts. Start with one charging station or
                            build an entire network — the choice is yours.
                        </p>
                        <div className="flex flex-wrap items-center gap-4">
                            <Link
                                href="/contact"
                                className={`inline-flex items-center justify-center px-7 sm:px-8 py-4 rounded-full text-base sm:text-lg whitespace-nowrap ${BTN}`}
                            >
                                Become a License Partner
                            </Link>
                            <a
                                href="tel:+17807195725"
                                aria-label="Speak to our team: call 780-719-5725"
                                className="px-7 py-3.5 rounded-full border border-sand/30 font-display font-semibold text-sm hover:bg-sand/10 transition-all text-sand"
                            >
                                Speak to Our Team
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
