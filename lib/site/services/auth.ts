import { normalize } from "@/lib/admin/services/utils";
import apiClient from "@/lib/apiClient";

export async function login(
  email: string,
  password: string,
): Promise<{ token: string; user?: any }> {
  const response = await apiClient.post("/users/login", { email, password });
  return normalize<{ token: string; user?: any }>(response as any);
}

// Parameter order fixed to (name, email, password) — this matches how
// RegisterPage.tsx actually calls it: register(values.name, values.email,
// values.password). It previously expected (email, name, password), so
// the two fields were being swapped in the request body: the typed name
// was sent as "email" and the typed email was sent as "name", which is why
// the backend's email-format check failed even for genuinely valid emails.
export async function register(
  name: string,
  email: string,
  password: string,
): Promise<{ token: string; user?: any }> {
  const response = await apiClient.post("/users/register", { name, email, password });
  return normalize<{ token: string; user?: any }>(response as any);
}

export async function getCurrentUser(): Promise<any> {
  const response = await apiClient.get("/auth/me");
  return normalize<any>(response as any);
}
// Forgot password: emails a one-time link (60 minutes). The answer is the same whether or not
// the email has an account.
export async function forgotPassword(email: string): Promise<void> {
  await apiClient.post("/users/forgot-password", { email });
}

// Sets the new password with the code from the emailed link (works once)
export async function resetPassword(code: string, password: string): Promise<void> {
  await apiClient.post("/users/reset-password", { code, password });
}
