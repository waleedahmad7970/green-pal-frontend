"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import axios from "axios";
import { useAdminAuth } from "@/lib/admin/auth";
import { canOpen, isAdminAccount } from "@/lib/admin/permissions";
import AdminShell from "@/components/admin/AdminShell";
import AdminLogin from "./(auth)/login/page";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function Notice({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display font-bold text-2xl text-sand mb-3">{title}</h1>
        <p className="font-body text-sm text-sand/60 mb-6">{text}</p>
        {children}
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/admin";
  const { isAuthed, token, user, setUser, logout } = useAdminAuth();
  // The role and permissions are read from the server, never trusted from the browser's saved copy
  const [checked, setChecked] = useState(false);

  const isAuthPage = pathname.includes("/admin/register") || pathname.includes("/admin/login");

  useEffect(() => {
    if (!isAuthed || !token) {
      setChecked(false);
      return;
    }
    let alive = true;
    const load = async () => {
      try {
        // plain axios: the shared client would show an error toast on every failed check
        const res = await axios.get(`${API_URL}/users/profile`, { headers: { Authorization: `Bearer ${token}` } });
        if (alive) setUser(res.data?.data ?? res.data);
      } catch (e: any) {
        if (alive && e?.response?.status === 401) logout(); // token expired or account removed
      } finally {
        if (alive) setChecked(true);
      }
    };
    load();
    // Pick up access changes made by a Super Admin when the tab is looked at again
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed, token]);

  // Login and register pages render freely, without the shell
  if (isAuthPage) return <>{children}</>;
  if (!isAuthed) return <AdminLogin />;

  if (!checked) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="font-body text-sm text-sand/50 animate-pulse">Checking your access…</p>
      </div>
    );
  }

  // A customer account that is logged in on the website
  if (!isAdminAccount(user)) {
    return (
      <div className="min-h-screen bg-ink">
        <Notice title="No admin access" text="This account is not an admin. Sign in with an admin account to open the Admin Panel.">
          <div className="flex items-center justify-center gap-3">
            <Link href="/" className="px-5 py-2.5 rounded-lg border border-sand/20 text-sand font-body text-sm hover:bg-sand/10">
              Back to site
            </Link>
            <button onClick={logout} className="px-5 py-2.5 rounded-lg bg-signal text-ink font-body text-sm font-medium">
              Sign in as admin
            </button>
          </div>
        </Notice>
      </div>
    );
  }

  return (
    <AdminShell>
      {canOpen(user, pathname) ? (
        children
      ) : (
        <Notice
          title="You do not have access to this page"
          text="A Super Admin decides which sections each admin can use. Ask a Super Admin to enable this one for you."
        >
          <Link href="/admin" className="inline-block px-5 py-2.5 rounded-lg bg-signal text-ink font-body text-sm font-medium">
            Go to dashboard
          </Link>
        </Notice>
      )}
    </AdminShell>
  );
}
