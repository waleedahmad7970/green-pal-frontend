"use client";

// Admin > Settings layout: the settings on the left, the History column on the right running the
// full height of the page (it scrolls on its own when it is long). On phones the History comes last.
import { useState } from "react";
import PaymentChargesSettings from "@/components/admin/PaymentChargesSettings";
import ChargesHistory from "@/components/admin/ChargesHistory";

/** children: the other settings boxes, shown under Tax & fee settings */
export default function SettingsWithHistory({ children }: { children?: React.ReactNode }) {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-stretch max-w-6xl">
      <div className="grid gap-6 min-w-0 content-start">
        <PaymentChargesSettings onSaved={() => setRefreshKey((k) => k + 1)} />
        {children}
      </div>
      {/* the column stretches to the page height; the card fills it and its list scrolls inside */}
      <aside className="relative min-h-[320px]">
        <div className="lg:absolute lg:inset-0">
          <ChargesHistory refreshKey={refreshKey} />
        </div>
      </aside>
    </div>
  );
}
