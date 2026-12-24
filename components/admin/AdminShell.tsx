"use client";

import { useEffect, useRef, useState } from "react";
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

  // Dashboard is for every admin; the rest are the sections this account may use.
  // Settings (Tax & fee settings) is for Super Admins only.
  const navItems = [
    { label: "Dashboard", href: "/admin" },
    ...GRANTABLE.filter((s) => can(user, s.key)).map((s) => ({ label: s.label, href: s.href })),
    ...(isSuperAdmin(user) ? [{ label: "Settings", href: "/admin/settings" }] : []),
  ];

  // Phones and tablets: the sidebar is a slide-out menu
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const current = navItems.find((item) => item.href === pathname)?.label;

  return (
    <div className="admin-root min-h-screen flex flex-col lg:flex-row bg-ink text-sand">
      <header className="lg:hidden sticky top-0 z-30 h-14 flex items-center gap-3 px-4 border-b border-sand/10 bg-ink">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          className="-ml-2 w-10 h-10 flex items-center justify-center rounded-lg hover:bg-sand/10"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
        <GPMark className="w-7 h-5 text-signal" />
        <span className="font-display font-extrabold text-base tracking-tight">GREENPAL</span>
        {current && <span className="ml-auto font-body text-xs text-sand/50 truncate">{current}</span>}
      </header>

      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60" onClick={() => setMenuOpen(false)} aria-hidden />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] shrink-0 border-r border-sand/10 flex flex-col bg-ink transition-[transform,visibility] duration-200 lg:static lg:z-auto lg:visible lg:translate-x-0 ${
          menuOpen ? "translate-x-0 visible" : "-translate-x-full invisible"
        }`}
      >
        <div className="h-14 lg:h-20 shrink-0 flex items-center gap-2.5 px-6 border-b border-sand/10">
          <GPMark className="w-7 h-5 text-signal" />
          <span className="font-display font-extrabold text-base tracking-tight">GREENPAL</span>
          <span
            className={`ml-auto text-[10px] font-body border rounded px-1.5 py-0.5 whitespace-nowrap ${
              isSuperAdmin(user) ? "text-signal border-signal/40" : "text-sand/40 border-sand/20"
            }`}
          >
            {isSuperAdmin(user) ? "super admin" : "admin"}
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="lg:hidden -mr-3 w-9 h-9 flex items-center justify-center text-2xl leading-none text-sand/60 hover:text-sand"
          >
            ×
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain py-3 lg:py-6 px-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`shrink-0 font-body text-sm px-3 py-2.5 rounded-lg transition-colors duration-200 ${active ? "bg-signal text-ink font-medium" : "text-sand/70 hover:bg-sand/10 hover:text-sand"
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
        <main ref={mainRef} className="admin-main p-4 sm:p-6 lg:p-10 max-w-[1400px]">{children}</main>
      </div>
    </div>
  );
}
