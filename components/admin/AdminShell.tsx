"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GPMark from "@/components/GPMark";
import { useAdminAuth } from "@/lib/admin/auth";
import { GRANTABLE, can, isSuperAdmin } from "@/lib/admin/permissions";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout, user } = useAdminAuth();

  // Long tables scroll inside their own box. Each box gets the height that is left below it on the
  // screen, so it ends at the bottom of the window (globals.css has the scroll and sticky header rules).
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const boxes = [...main.querySelectorAll<HTMLElement>(":is(div, section):has(> table)")];
        // read every position first, then write, so the browser lays out the page only once
        const tops = boxes.map((box) => box.getBoundingClientRect().top + window.scrollY);
        boxes.forEach((box, i) => {
          const h = `${Math.max(320, Math.round(window.innerHeight - tops[i] - 24))}px`;
          if (box.style.maxHeight !== h) box.style.maxHeight = h;
        });
      });
    };
    fit();
    window.addEventListener("resize", fit);
    // pages load their data after opening, and forms open and close above the table: both change main's size
    const watch = new ResizeObserver(fit);
    watch.observe(main);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      watch.disconnect();
    };
  }, [pathname]);

  // Dashboard is for every admin; the rest are the sections this account may use
  const navItems = [
    { label: "Dashboard", href: "/admin" },
    ...GRANTABLE.filter((s) => can(user, s.key)).map((s) => ({ label: s.label, href: s.href })),
  ];

  return (
    <div className="min-h-screen flex bg-ink text-sand">
      <aside className="w-64 shrink-0 border-r border-sand/10 flex flex-col bg-ink">
        <div className="h-20 flex items-center gap-2.5 px-6 border-b border-sand/10">
          <GPMark className="w-7 h-5 text-signal" />
          <span className="font-display font-extrabold text-base tracking-tight">GREENPAL</span>
          <span
            className={`ml-auto text-[10px] font-body border rounded px-1.5 py-0.5 whitespace-nowrap ${
              isSuperAdmin(user) ? "text-signal border-signal/40" : "text-sand/40 border-sand/20"
            }`}
          >
            {isSuperAdmin(user) ? "super admin" : "admin"}
          </span>
        </div>

        <nav className="flex-1 py-6 px-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-body text-sm px-3 py-2.5 rounded-lg transition-colors duration-200 ${active ? "bg-signal text-ink font-medium" : "text-sand/70 hover:bg-sand/10 hover:text-sand"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sand/10">
          {user?.email && (
            <p className="font-body text-xs text-sand/40 px-3 pb-2 truncate" title={user.email}>
              {user.name || user.email}
            </p>
          )}
          <Link
            href="/"
            className="block font-body text-sm text-sand/50 hover:text-sand px-3 py-2 transition-colors"
          >
            ← Back to site
          </Link>
          <button
            onClick={logout}
            className="w-full text-left font-body text-sm text-sand/50 hover:text-sand px-3 py-2 transition-colors"
          >
            Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 bg-[#08150F]">
        <main ref={mainRef} className="admin-main p-6 md:p-10 max-w-[1400px]">{children}</main>
      </div>
    </div>
  );
}
