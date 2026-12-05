import apiClient from "@/lib/apiClient";
import type { Role } from "@/lib/admin/permissions";

const unwrap = (res: any) => res?.data?.data ?? res?.data ?? res;

export interface AdminUser {
    _id: string;
    name: string;
    email: string;
    role: Role;
    permissions?: string[];
    createdAt: string;
}

export async function fetchUsers(): Promise<AdminUser[]> {
    const v = unwrap(await apiClient.get("/users"));
    return Array.isArray(v) ? v : [];
}

/** Super Admin only */
export async function createAdmin(body: { name: string; email: string; password: string; permissions?: string[] }) {
    return unwrap(await apiClient.post("/users/admin", body));
}

/** Super Admin only: change a role and/or the sections an Admin may use */
export async function updateAccess(id: string, body: { role?: Role; permissions?: string[] }): Promise<AdminUser> {
    return unwrap(await apiClient.patch(`/users/${id}/access`, body));
}
