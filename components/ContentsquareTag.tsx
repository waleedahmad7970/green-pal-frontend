"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

// Contentsquare (Hotjar) tracking: heatmaps and session recordings.
// Loaded on the public site, login and register pages only (not Admin).
// Never loaded during local work, so no local sessions are recorded:
// not with `npm run dev`, and not on a local address (localhost,
// 127.x, ::1, 0.0.0.0, 10.x, 172.16-31.x, 192.168.x, *.local).
const CONTENTSQUARE_TAG_URL = "https://t.contentsquare.net/uxa/78b3dac275376.js";

function isLocalHost(host: string) {
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "0.0.0.0" ||
    host === "[::1]" ||
    host === "::1" ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  );
}

export default function ContentsquareTag() {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    setLoad(!isLocalHost(window.location.hostname));
  }, []);

  if (!load) return null;
  return <Script id="contentsquare-tag" src={CONTENTSQUARE_TAG_URL} strategy="afterInteractive" />;
}
