// Sections of the Admin Panel. A Super Admin ticks which of these an Admin may use.
// The keys must stay the same as in the backend file src/constants/permissions.js.
// This file only decides what is SHOWN; the server checks every request again.

export type Role = "user" | "admin" | "superadmin";

export interface AdminAccount {
  _id?: string;
  name?: string;
  email?: string;
  role?: Role;
  permissions?: string[];
}

export interface Section {
  key: string;
  label: string;
  href: string;
  /** What the admin can do with it, shown next to the checkbox */
  hint: string;
  /** Not in the menu and cannot be handed out: Super Admin only */
  hidden?: boolean;
}

export const SECTIONS: Section[] = [
  { key: "products", label: "Products", href: "/admin/product", hint: "Add, edit and delete products" },
  { key: "planTiers", label: "Plan Tiers", href: "/admin/plan-tiers", hint: "Investment packages and their payment links" },
  { key: "plans", label: "Plans", href: "/admin/plans", hint: "Add, edit and delete plans" },
  { key: "orders", label: "Orders", href: "/admin/orders", hint: "See and update customer orders" },
  { key: "inquiries", label: "Inquiries", href: "/admin/inquiries", hint: "Answer inquiries and send checkout links" },
  { key: "contacts", label: "Contact Messages", href: "/admin/contacts", hint: "Read contact form messages" },
  { key: "deposits", label: "Deposits", href: "/admin/deposits", hint: "See and update deposits" },
  { key: "paymentLinks", label: "Payment Links", href: "/admin/payment-links", hint: "Create and cancel payment links" },
  { key: "locations", label: "Locations", href: "/admin/locations", hint: "Add, edit and delete locations" },
  { key: "purchases", label: "Purchases", href: "/admin/purchases", hint: "Customer purchases", hidden: true },
  { key: "invoices", label: "Invoices", href: "/admin/invoices", hint: "Create and update invoices" },
  { key: "reports", label: "Reports", href: "/admin/reports", hint: "Sales numbers and reports" },
  { key: "users", label: "Users", href: "/admin/admins", hint: "See the list of customers and admins" },
  { key: "failedEmails", label: "Failed Emails", href: "/admin/failed-emails", hint: "Retry or delete emails that failed" },
  { key: "settings", label: "Settings", href: "/admin/settings", hint: "Tax & fee settings and their history" },
];

/** What an Admin starts with until a Super Admin gives more (same as the backend) */
export const DEFAULT_ADMIN_SECTIONS = ["inquiries", "contacts"];

/** Sections a Super Admin can hand out to an Admin */
export const GRANTABLE = SECTIONS.filter((s) => !s.hidden);

export const isSuperAdmin = (u?: AdminAccount | null) => u?.role === "superadmin";
export const isAdminAccount = (u?: AdminAccount | null) => u?.role === "admin" || u?.role === "superadmin";

/** May this account use the section? */
export function can(u: AdminAccount | null | undefined, key: string): boolean {
  if (!u) return false;
  if (u.role === "superadmin") return true;
  if (u.role !== "admin") return false;
  // A server from before this feature sends no list: every admin had full access then
  if (!Array.isArray(u.permissions)) return true;
  return u.permissions.includes(key);
}

/** The section a page belongs to (null = dashboard or a page that is not a section) */
export function sectionForPath(pathname: string): Section | null {
  const path = pathname.replace(/\/+$/, "") || "/admin";
  return (
    SECTIONS.filter((s) => path === s.href || path.startsWith(s.href + "/")).sort(
      (a, b) => b.href.length - a.href.length,
    )[0] || null
  );
}

/** May this account open this Admin Panel page? */
export function canOpen(u: AdminAccount | null | undefined, pathname: string): boolean {
  if (!isAdminAccount(u)) return false;
  const path = pathname.replace(/\/+$/, "") || "/admin";
  if (path === "/admin") return true; // dashboard: every admin
  const section = sectionForPath(path);
  if (!section) return isSuperAdmin(u); // pages that are not a section
  if (section.hidden) return isSuperAdmin(u);
  return can(u, section.key);
}
