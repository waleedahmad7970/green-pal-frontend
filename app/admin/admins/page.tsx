"use client";

import { useTableSort, SortTh, type SortAccessors } from "@/components/admin/sort";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { format, parseISO, isValid } from "date-fns";
import {
    PageHeader, PrimaryButton, AdminModal, FormField, inputClass, StatCard,
} from "@/components/admin/ui";
import { AdminUser, createAdmin, fetchUsers, updateAccess } from "@/lib/admin/services/users";
import { useAdminAuth } from "@/lib/admin/auth";
import { DEFAULT_ADMIN_SECTIONS, GRANTABLE, isAdminAccount, isSuperAdmin, type Role } from "@/lib/admin/permissions";

const AdminSchema = Yup.object().shape({
    name: Yup.string().required("Required"),
    email: Yup.string().email("Invalid email").required("Required"),
    password: Yup.string().min(6, "At least 6 characters").required("Required"),
});

const userSort: SortAccessors<AdminUser> = {
    name: (u) => u.name,
    email: (u) => u.email,
    role: (u) => u.role,
    added: (u) => new Date(u.createdAt).getTime(),
};

const roleLabel: Record<Role, string> = { user: "customer", admin: "admin", superadmin: "super admin" };
const roleStyle: Record<Role, string> = {
    user: "text-sky-300 bg-sky-400/10",
    admin: "text-amber-400 bg-amber-400/10",
    superadmin: "text-signal bg-signal/10",
};

const grantableKeys = GRANTABLE.map((s) => s.key);
// Only sections that can be handed out count (a hidden section is never ticked here)
const granted = (u: AdminUser) => (u.permissions || []).filter((k) => grantableKeys.includes(k));

/** Tick boxes for the Admin Panel sections. Do not put this inside FormField: that is a <label>,
 *  and a label around these boxes makes a click on its heading press "Select all". */
function SectionPicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
    const toggle = (key: string) => onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-body text-sand/50">
                    {value.length} of {GRANTABLE.length} sections
                </span>
                <span className="flex gap-3 text-xs font-body">
                    <button type="button" onClick={() => onChange(grantableKeys)} className="text-signal hover:underline">
                        Select all
                    </button>
                    <button type="button" onClick={() => onChange([])} className="text-sand/50 hover:underline">
                        Clear
                    </button>
                </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
                {GRANTABLE.map((s) => (
                    <label
                        key={s.key}
                        className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 cursor-pointer transition-colors ${
                            value.includes(s.key) ? "border-signal/50 bg-signal/5" : "border-sand/10 hover:border-sand/25"
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={value.includes(s.key)}
                            onChange={() => toggle(s.key)}
                            className="mt-0.5 h-4 w-4 accent-[#02d683] shrink-0"
                        />
                        <span className="min-w-0">
                            <span className="block text-sm font-body text-sand">{s.label}</span>
                            <span className="block text-[11px] font-body text-sand/45 leading-snug">{s.hint}</span>
                        </span>
                    </label>
                ))}
            </div>
            <p className="text-[11px] font-body text-sand/40 mt-2">
                A new admin starts with Inquiries and Contact Messages. The dashboard is always available.
            </p>
        </div>
    );
}

export default function AdminAdminsPage() {
    const me = useAdminAuth((s) => s.user);
    const superAdmin = isSuperAdmin(me);

    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [newPerms, setNewPerms] = useState<string[]>(DEFAULT_ADMIN_SECTIONS);
    const [roleFilter, setRoleFilter] = useState<"all" | "staff" | Role>("all");

    // Access editor (Super Admin)
    const [editing, setEditing] = useState<AdminUser | null>(null);
    const [editRole, setEditRole] = useState<Role>("admin");
    const [editPerms, setEditPerms] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        try {
            setUsers(await fetchUsers());
        } catch (e: any) {
            setError(e?.message || (typeof e === "string" ? e : "Failed to load users"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const staff = users.filter(isAdminAccount);
    const visible =
        roleFilter === "all" ? users : roleFilter === "staff" ? staff : users.filter((u) => u.role === roleFilter);
    const { sorted: sortedUsers, sort, toggle } = useTableSort(visible, userSort);

    const handleCreate = async (values: any, { resetForm, setStatus }: any) => {
        try {
            await createAdmin({ ...values, permissions: newPerms });
            setModalOpen(false);
            resetForm();
            setNewPerms(DEFAULT_ADMIN_SECTIONS);
            load();
        } catch (e: any) {
            setStatus(typeof e === "string" ? e : e?.response?.data?.message || e?.message || "Failed to create admin");
        }
    };

    const openEditor = (u: AdminUser) => {
        setEditing(u);
        setEditRole(u.role);
        // someone who is not an admin yet starts from the default sections
        setEditPerms(u.role === "admin" ? granted(u) : DEFAULT_ADMIN_SECTIONS);
    };

    const saveAccess = async () => {
        if (!editing || saving) return;
        setSaving(true);
        try {
            const updated = await updateAccess(editing._id, {
                role: editRole,
                permissions: editRole === "admin" ? editPerms : [],
            });
            setUsers((list) => list.map((u) => (u._id === editing._id ? { ...u, ...updated } : u)));
            toast.success(`Access updated for ${editing.name}`);
            setEditing(null);
        } catch {
            /* the API client already showed the error */
        } finally {
            setSaving(false);
        }
    };

    const accessText = (u: AdminUser) => {
        if (u.role === "superadmin") return "Everything";
        if (u.role !== "admin") return "—";
        const n = granted(u).length;
        return n === GRANTABLE.length ? "All sections" : n === 0 ? "Dashboard only" : `${n} of ${GRANTABLE.length} sections`;
    };

    return (
        <div>
            <PageHeader
                title="Users"
                description={
                    superAdmin
                        ? "Everyone with an account. As Super Admin you choose who is an admin and which sections each admin can use."
                        : "Everyone with an account: admins who manage this dashboard and customers."
                }
                action={
                    <div className="flex flex-wrap gap-3">
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
                            className="bg-transparent text-sm font-body border border-sand/15 rounded-lg px-3 py-2 outline-none cursor-pointer text-sand"
                        >
                            <option value="all" className="bg-ink">All users</option>
                            <option value="staff" className="bg-ink">Admins &amp; Super Admins</option>
                            <option value="superadmin" className="bg-ink">Super Admins</option>
                            <option value="admin" className="bg-ink">Admins</option>
                            <option value="user" className="bg-ink">Customers</option>
                        </select>
                        {superAdmin && <PrimaryButton onClick={() => setModalOpen(true)}>Add admin</PrimaryButton>}
                    </div>
                }
            />

            {!superAdmin && (
                <p className="text-sand/50 font-body text-sm mb-6">
                    Only a Super Admin can add admins or change what an admin can access.
                </p>
            )}
            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

            {loading ? (
                <p className="text-sand/40 font-body text-sm">Loading…</p>
            ) : (
                <>
                    <div className="grid sm:grid-cols-4 gap-4 mb-8">
                        <StatCard label="All users" value={String(users.length)} />
                        <StatCard label="Customers" value={String(users.length - staff.length)} />
                        <StatCard label="Admins" value={String(staff.filter((u) => u.role === "admin").length)} />
                        <StatCard label="Super Admins" value={String(staff.filter((u) => u.role === "superadmin").length)} />
                    </div>

                    <div className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
                        <table className="w-full text-sm font-body">
                            <thead>
                                <tr className="text-left text-sand/40 border-b border-sand/10">
                                    <SortTh label="Name" sortKey="name" sort={sort} onSort={toggle} />
                                    <SortTh label="Email" sortKey="email" sort={sort} onSort={toggle} />
                                    <SortTh label="Role" sortKey="role" sort={sort} onSort={toggle} />
                                    <th className="p-4 font-normal">Admin Panel access</th>
                                    <SortTh label="Added" sortKey="added" sort={sort} onSort={toggle} />
                                    {superAdmin && <th className="p-4 font-normal text-right">Manage</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {sortedUsers.map((u) => {
                                    const d = parseISO(u.createdAt);
                                    const isMe = !!me?._id && u._id === me._id;
                                    return (
                                        <tr key={u._id} className="border-b border-sand/5 last:border-0">
                                            <td className="p-4 text-sand">
                                                {u.name}
                                                {isMe && <span className="ml-2 text-[10px] text-sand/40">(you)</span>}
                                            </td>
                                            <td className="p-4 text-sand/70">{u.email}</td>
                                            <td className="p-4">
                                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${roleStyle[u.role] || roleStyle.user}`}>
                                                    {roleLabel[u.role] || "customer"}
                                                </span>
                                            </td>
                                            <td className="p-4 text-sand/60 text-xs whitespace-nowrap">{accessText(u)}</td>
                                            <td className="p-4 text-sand/50 text-xs whitespace-nowrap">
                                                {isValid(d) ? format(d, "dd MMM yyyy") : "—"}
                                            </td>
                                            {superAdmin && (
                                                <td className="p-4 text-right whitespace-nowrap">
                                                    {isMe ? (
                                                        <span className="text-xs text-sand/30" title="Another Super Admin must change your access">
                                                            —
                                                        </span>
                                                    ) : (
                                                        <button
                                                            onClick={() => openEditor(u)}
                                                            className="text-xs text-signal hover:underline"
                                                        >
                                                            Change access
                                                        </button>
                                                    )}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {visible.length === 0 && (
                            <p className="p-6 text-center text-sand/40 text-sm">No users found.</p>
                        )}
                    </div>
                </>
            )}

            {/* Super Admin: add an admin and choose their sections */}
            <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title="Add admin">
                <Formik
                    initialValues={{ name: "", email: "", password: "" }}
                    validationSchema={AdminSchema}
                    onSubmit={handleCreate}
                >
                    {({ isSubmitting, status }) => (
                        <Form>
                            <FormField label="Name">
                                <Field name="name" className={inputClass} />
                                <ErrorMessage name="name" component="div" className="text-red-400 text-xs mt-1" />
                            </FormField>
                            <FormField label="Email">
                                <Field name="email" type="email" className={inputClass} />
                                <ErrorMessage name="email" component="div" className="text-red-400 text-xs mt-1" />
                            </FormField>
                            <FormField label="Password">
                                <Field name="password" type="password" className={inputClass} />
                                <ErrorMessage name="password" component="div" className="text-red-400 text-xs mt-1" />
                            </FormField>
                            <div className="mb-4">
                                <span className="block text-sm text-sand/50 mb-1.5 font-body">Sections this admin can use</span>
                                <SectionPicker value={newPerms} onChange={setNewPerms} />
                            </div>
                            {status && <p className="text-red-400 text-sm mb-3">{status}</p>}
                            <PrimaryButton type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Creating..." : "Create admin"}
                            </PrimaryButton>
                        </Form>
                    )}
                </Formik>
            </AdminModal>

            {/* Super Admin: change a role and the sections */}
            <AdminModal open={!!editing} onClose={() => setEditing(null)} title={editing ? `Access for ${editing.name}` : "Access"}>
                {editing && (
                    <div>
                        <p className="text-xs font-body text-sand/50 mb-4">{editing.email}</p>
                        <FormField label="Role">
                            <select
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value as Role)}
                                aria-label="Role"
                                className={inputClass}
                            >
                                <option value="user" className="bg-ink">Customer (no Admin Panel)</option>
                                <option value="admin" className="bg-ink">Admin (only the sections below)</option>
                                <option value="superadmin" className="bg-ink">Super Admin (everything)</option>
                            </select>
                        </FormField>

                        {editRole === "admin" && (
                            <div className="mb-4">
                                <span className="block text-sm text-sand/50 mb-1.5 font-body">Sections this admin can use</span>
                                <SectionPicker value={editPerms} onChange={setEditPerms} />
                            </div>
                        )}
                        {editRole === "superadmin" && (
                            <p className="text-sm font-body text-amber-400/90 mb-4">
                                A Super Admin can use every section, add admins and change anyone&apos;s access, including yours.
                            </p>
                        )}
                        {editRole === "user" && editing.role !== "user" && (
                            <p className="text-sm font-body text-amber-400/90 mb-4">
                                This account will lose all access to the Admin Panel.
                            </p>
                        )}

                        <PrimaryButton onClick={saveAccess} disabled={saving}>
                            {saving ? "Saving..." : "Save access"}
                        </PrimaryButton>
                    </div>
                )}
            </AdminModal>
        </div>
    );
}
