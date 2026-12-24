"use client";

// Share a pay link from Admin (invoices, payment links): a branded QR card, the link with Copy,
// and one-click sharing by WhatsApp or email. The QR PNG download is a small branded card
// (Greenpal name, what it is for, the amount, "Scan to pay"), ready to print or send.
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import toast from "react-hot-toast";

const INK = "#04231A";
const SIGNAL = "#02D683";

export interface SharePayLinkProps {
  url: string;
  /** What is paid, e.g. "Invoice GP-2026-0007" or the link title */
  title: string;
  /** Short amount text, e.g. "$1,785.00 by debit · $1,820.70 by credit" */
  amountText?: string;
  customerName?: string;
  customerEmail?: string;
  /** File name for the QR download, without .png */
  fileName: string;
  /** false: the card fee is off for this link / invoice (no debit/credit choice) */
  cardFee?: boolean;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pay";

/** The QR as a branded card (PNG data URL) */
async function brandedQr(url: string, title: string, amountText?: string, cardFee = true): Promise<string> {
  const qr = await QRCode.toDataURL(url, { width: 640, margin: 1, errorCorrectionLevel: "M", color: { dark: INK, light: "#FFFFFF" } });
  const img = new Image();
  img.src = qr;
  await img.decode();

  const W = 800;
  const H = 1060;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return qr;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, W, H);
  // top band
  g.fillStyle = INK;
  g.fillRect(0, 0, W, 150);
  g.fillStyle = SIGNAL;
  g.fillRect(0, 150, W, 8);
  g.textAlign = "center";
  g.fillStyle = "#FFFFFF";
  g.font = "bold 56px Helvetica, Arial, sans-serif";
  g.fillText("GREENPAL", W / 2, 95);
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.font = "24px Helvetica, Arial, sans-serif";
  g.fillText("Secure payment", W / 2, 132);
  // what it is for
  g.fillStyle = INK;
  g.font = "bold 34px Helvetica, Arial, sans-serif";
  g.fillText(title.length > 38 ? `${title.slice(0, 37)}…` : title, W / 2, 220);
  if (amountText) {
    g.fillStyle = "#3f5a50";
    g.font = "26px Helvetica, Arial, sans-serif";
    g.fillText(amountText.length > 52 ? `${amountText.slice(0, 51)}…` : amountText, W / 2, 262);
  }
  // QR
  g.drawImage(img, (W - 640) / 2, 300, 640, 640);
  // footer
  g.fillStyle = INK;
  g.font = "bold 30px Helvetica, Arial, sans-serif";
  g.fillText("Scan to pay", W / 2, 990);
  g.fillStyle = "#6b7d76";
  g.font = "22px Helvetica, Arial, sans-serif";
  g.fillText(cardFee ? "Debit card: no fee · Credit card: + 2% card fee" : "Debit and credit cards accepted", W / 2, 1030);
  return c.toDataURL("image/png");
}

export default function SharePayLink({ url, title, amountText, customerName, customerEmail, fileName, cardFee = true }: SharePayLinkProps) {
  const [qr, setQr] = useState("");

  useEffect(() => {
    let cancelled = false;
    brandedQr(url, title, amountText, cardFee)
      .then((d) => !cancelled && setQr(d))
      .catch(() => !cancelled && setQr(""));
    return () => {
      cancelled = true;
    };
  }, [url, title, amountText, cardFee]);

  const message = `Hi${customerName ? ` ${customerName}` : ""}, here is your secure Greenpal payment link for ${title}${
    amountText ? ` (${amountText})` : ""
  }: ${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      window.prompt("Copy the link:", url);
    }
  };

  const btn =
    "inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-body font-medium transition-colors";

  return (
    <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
      {/* QR card: white so it scans in dark mode too */}
      <div className="shrink-0 flex flex-col items-center gap-2">
        <div className="rounded-2xl bg-white p-3 shadow-lg shadow-black/30 w-52">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt={`QR code to pay ${title}`} className="w-full h-auto rounded-lg" />
          ) : (
            <div className="aspect-[800/1060] grid place-items-center text-ink/50 text-xs font-body">Preparing QR…</div>
          )}
        </div>
        {qr && (
          <a href={qr} download={`${slug(fileName)}.png`} className="text-signal text-xs font-body hover:underline">
            Download QR card (PNG)
          </a>
        )}
      </div>

      <div className="min-w-0 flex-1 w-full font-body">
        <p className="text-sand font-semibold">{title}</p>
        {amountText && <p className="text-signal text-sm mt-0.5">{amountText}</p>}

        <div className="mt-3 flex items-stretch gap-2">
          <input
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Pay link"
            className="min-w-0 flex-1 bg-sand/5 border border-sand/15 rounded-lg px-3 py-2 text-xs text-sand/80 outline-none focus:border-signal"
          />
          <button type="button" onClick={copy} className={`${btn} bg-signal text-ink hover:bg-signal/85`}>
            Copy
          </button>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} bg-[#25D366]/15 text-[#5fe08f] hover:bg-[#25D366]/25`}
          >
            WhatsApp
          </a>
          <a
            href={`mailto:${customerEmail || ""}?subject=${encodeURIComponent(`Your Greenpal payment link: ${title}`)}&body=${encodeURIComponent(message)}`}
            className={`${btn} bg-sand/10 text-sand hover:bg-sand/15`}
          >
            Email
          </a>
          <a href={url} target="_blank" rel="noopener noreferrer" className={`${btn} bg-sand/10 text-sand hover:bg-sand/15`}>
            Open ↗
          </a>
        </div>
        <p className="text-sand/40 text-[11px] mt-3 leading-relaxed">
          {cardFee
            ? "The customer picks debit card (no fee) or credit card (+ 2% card processing fee) on the page."
            : "No card fee: the customer pays with any debit or credit card."}
        </p>
      </div>
    </div>
  );
}
