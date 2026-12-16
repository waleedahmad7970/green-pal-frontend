"use client";

import { useState } from "react";
import { submitContact } from "@/lib/site/services/contact";

// License application form on the License Fee page.
// Sends through the existing contact endpoint (POST /contact), so it shows up
// in Admin > Contacts and in the support inbox like any other contact message.
// The extra fields (company, city, province, models, machines) go into the message text.

const PROVINCES = [
    "Alberta",
    "British Columbia",
    "Manitoba",
    "New Brunswick",
    "Newfoundland and Labrador",
    "Northwest Territories",
    "Nova Scotia",
    "Nunavut",
    "Ontario",
    "Prince Edward Island",
    "Quebec",
    "Saskatchewan",
    "Yukon",
];

const MODELS = ["Pulse 8", "Pulse 12", "Pulse 24", "Pulse 48"];

const MACHINE_RANGES = ["1 machine", "2–5 machines", "6–10 machines", "11–25 machines", "26+ machines", "Not sure yet"];

// Canadian / North American numbers: (780) 719-5725
const formatCanadianPhone = (raw: string) => {
    let digits = raw.replace(/\D/g, "");
    if (digits.startsWith("1")) digits = digits.slice(1);
    digits = digits.slice(0, 10);
    if (digits.length < 4) return digits.length ? `(${digits}` : "";
    if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

const isValidCanadianPhone = (value: string) => /^[2-9]\d{2}[2-9]\d{6}$/.test(value.replace(/\D/g, ""));

const FIELD =
    "w-full h-12 rounded-xl border line-rule [html[data-theme=dark]_&]:border-white/20 bg-transparent px-4 font-body text-[15px] text-current placeholder:text-muted/70 outline-none transition-colors focus:border-signal focus:ring-2 focus:ring-signal/20";
const LABEL = "block font-body font-semibold text-sm mb-2";

export default function LicenseApplyForm() {
    const [phone, setPhone] = useState("");
    const [phoneError, setPhoneError] = useState<string | null>(null);
    const [models, setModels] = useState<string[]>([]);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const toggleModel = (m: string) =>
        setModels((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]));

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isValidCanadianPhone(phone)) {
            setPhoneError("Enter a valid Canadian phone number, e.g. (780) 555-1234");
            return;
        }
        setPhoneError(null);
        setServerError(null);
        setSending(true);

        const fd = new FormData(e.currentTarget);
        const get = (k: string) => String(fd.get(k) || "").trim();
        const name = get("name");
        const company = get("company");
        const extra = get("message");

        const message = [
            "License application",
            "",
            `Company: ${company || "-"}`,
            `City: ${get("city")}`,
            `Province: ${get("province")}`,
            `Interested models: ${models.length ? models.join(", ") : "Not selected"}`,
            `Estimated number of machines: ${get("machines")}`,
            "",
            "Message:",
            extra || "-",
        ].join("\n");

        try {
            await submitContact({
                name,
                email: get("email"),
                phone: `+1 ${phone}`,
                subject: `License Application from ${name}`,
                message,
            });
            setSent(true);
        } catch (error: any) {
            // apiClient rejects with the backend's message as a plain string
            const msg = typeof error === "string" ? error : error?.message;
            setServerError(msg || "Could not send your application. Please try again.");
        } finally {
            setSending(false);
        }
    };

    if (sent) {
        return (
            <div className="rounded-[24px] bg-card shadow-xl p-8 sm:p-12 text-center">
                <span className="mx-auto mb-5 w-14 h-14 rounded-full bg-signal text-ink flex items-center justify-center">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4} aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                </span>
                <h3 className="font-display font-bold text-2xl mb-3">Thank you, we have your application.</h3>
                <p className="font-body text-muted leading-relaxed max-w-md mx-auto">
                    A member of our team will be in touch soon to walk you through the license, partner
                    pricing and next steps.
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="rounded-[24px] bg-card shadow-xl p-6 sm:p-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
                <div>
                    <label htmlFor="la-name" className={LABEL}>Full Name</label>
                    <input id="la-name" name="name" required autoComplete="name" className={FIELD} />
                </div>
                <div>
                    <label htmlFor="la-email" className={LABEL}>Email Address</label>
                    <input id="la-email" name="email" type="email" required autoComplete="email" className={FIELD} />
                </div>
                <div>
                    <label htmlFor="la-phone" className={LABEL}>Phone Number</label>
                    <input
                        id="la-phone"
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel-national"
                        placeholder="(780) 555-1234"
                        value={phone}
                        onChange={(e) => {
                            setPhone(formatCanadianPhone(e.target.value));
                            if (phoneError) setPhoneError(null);
                        }}
                        aria-invalid={!!phoneError}
                        className={`${FIELD} ${phoneError ? "border-red-500" : ""}`}
                    />
                    {phoneError && <span className="block text-xs text-red-500 mt-1.5 font-body">{phoneError}</span>}
                </div>
                <div>
                    <label htmlFor="la-company" className={LABEL}>
                        Company Name <span className="font-normal text-muted">(Optional)</span>
                    </label>
                    <input id="la-company" name="company" autoComplete="organization" className={FIELD} />
                </div>
                <div>
                    <label htmlFor="la-city" className={LABEL}>City</label>
                    <input id="la-city" name="city" required autoComplete="address-level2" className={FIELD} />
                </div>
                <div>
                    <label htmlFor="la-province" className={LABEL}>Province</label>
                    <select id="la-province" name="province" required defaultValue="" className={`${FIELD} bg-card`}>
                        <option value="" disabled>
                            Select province or territory
                        </option>
                        {PROVINCES.map((p) => (
                            <option key={p} value={p}>
                                {p}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <fieldset className="mt-6">
                <legend className={LABEL}>Interested Machine Models</legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {MODELS.map((m) => {
                        const on = models.includes(m);
                        return (
                            <label
                                key={m}
                                className={`flex items-center gap-3 h-12 px-4 rounded-xl border cursor-pointer select-none font-body text-[15px] transition-colors ${
                                    on ? "border-signal bg-signal/10" : "line-rule [html[data-theme=dark]_&]:border-white/20 hover:border-signal/60"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={on}
                                    onChange={() => toggleModel(m)}
                                    className="w-[18px] h-[18px] accent-[#02D683] shrink-0"
                                />
                                {m}
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <div className="mt-6 sm:w-1/2 sm:pr-2.5">
                <label htmlFor="la-machines" className={LABEL}>Estimated Number of Machines</label>
                <select id="la-machines" name="machines" required defaultValue="" className={`${FIELD} bg-card`}>
                    <option value="" disabled>
                        Select a range
                    </option>
                    {MACHINE_RANGES.map((r) => (
                        <option key={r} value={r}>
                            {r}
                        </option>
                    ))}
                </select>
            </div>

            <div className="mt-6">
                <label htmlFor="la-message" className={LABEL}>Additional Message</label>
                <textarea
                    id="la-message"
                    name="message"
                    rows={4}
                    maxLength={2000}
                    className={`${FIELD} h-auto py-3 resize-y`}
                />
            </div>

            <p className="font-body text-xs text-muted leading-relaxed mt-6 max-w-sm">
                No payment is taken until you have received and reviewed the disclosure document.
            </p>

            {serverError && (
                <p role="alert" className="font-body text-sm text-red-500 mt-4">
                    {serverError}
                </p>
            )}

            <button
                type="submit"
                disabled={sending}
                className="mt-5 inline-flex items-center justify-center px-8 py-4 rounded-full bg-signal text-ink font-body font-bold hover:bg-signal-dim transition-all duration-200 shadow-xl shadow-signal/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
                {sending ? "Sending…" : "Become a License Partner"}
            </button>
        </form>
    );
}
