"use client";

// Reset password: opened from the emailed link (/reset-password?code=...). The customer chooses a
// new password; the link works once and for 60 minutes.
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { resetPassword } from "@/lib/site/services/auth";

const schema = Yup.object({
  password: Yup.string().min(6, "Password must be at least 6 characters long").max(128).required("Password is required"),
  confirm: Yup.string()
    .oneOf([Yup.ref("password")], "The passwords do not match")
    .required("Please type the password again"),
});

const inputClass =
  "w-full bg-surface border line-rule rounded-full px-5 py-3.5 text-ink dark:text-sand placeholder:text-muted text-sm font-body focus:border-signal outline-none transition-colors";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  // The code from the link is kept here; the address bar no longer shows it (see below)
  const [code] = useState(() => searchParams.get("code") || "");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  // Take the code out of the address bar, and so out of the browser history
  useEffect(() => {
    if (window.location.search.includes("code=")) window.history.replaceState(null, "", "/reset-password");
  }, []);

  const validLink = /^[a-f0-9]{64}$/.test(code);

  const handleSubmit = async (values: { password: string; confirm: string }, { setSubmitting }: any) => {
    setError("");
    try {
      await resetPassword(code, values.password);
      setDone(true);
    } catch (err: any) {
      setError(typeof err === "string" ? err : err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center px-4 py-28 md:py-36">
      <div className="w-full max-w-md bg-card border line-rule rounded-3xl p-8 md:p-10 shadow-2xl">
        <div className="mb-8 text-center">
          <p className="font-body text-xs font-bold uppercase tracking-widest text-signal mb-2">Reset password</p>
          <h1 className="font-display font-extrabold text-3xl tracking-tight text-ink dark:text-sand">Choose a new password</h1>
        </div>

        {done ? (
          <div className="font-body text-sm text-center space-y-6">
            <div className="p-4 rounded-2xl bg-signal/10 border border-signal/30 text-ink dark:text-sand">
              Your password has been changed. You can sign in now.
            </div>
            <Link
              href="/login"
              className="inline-block w-full py-4 rounded-full bg-signal text-ink font-display font-bold text-base hover:scale-[1.02] transition-transform shadow-lg"
            >
              Sign in
            </Link>
          </div>
        ) : !validLink ? (
          <div className="font-body text-sm text-center space-y-6">
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500">
              This reset link is not complete or not valid. Please ask for a new one.
            </div>
            <Link href="/forgot-password" className="text-signal font-medium hover:underline">
              Send me a new link
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-6 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-body text-center">
                {error}
                {/expired|already used|not valid/i.test(error) && (
                  <Link href="/forgot-password" className="block mt-2 text-signal font-medium hover:underline">
                    Send me a new link
                  </Link>
                )}
              </div>
            )}
            <Formik initialValues={{ password: "", confirm: "" }} validationSchema={schema} onSubmit={handleSubmit}>
              {({ isSubmitting }) => (
                <Form className="space-y-5 font-body">
                  <div className="space-y-1">
                    <label htmlFor="password" className="text-[10px] text-muted font-body uppercase tracking-wider">
                      New password
                    </label>
                    <Field id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" className={inputClass} />
                    <ErrorMessage name="password" component="div" className="text-red-400 text-xs mt-1 pl-3" />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="confirm" className="text-[10px] text-muted font-body uppercase tracking-wider">
                      Type it again
                    </label>
                    <Field id="confirm" name="confirm" type="password" autoComplete="new-password" placeholder="••••••••" className={inputClass} />
                    <ErrorMessage name="confirm" component="div" className="text-red-400 text-xs mt-1 pl-3" />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-4 rounded-full bg-signal text-ink font-display font-bold text-base hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg cursor-pointer"
                  >
                    {isSubmitting ? "Saving…" : "Save new password"}
                  </button>
                </Form>
              )}
            </Formik>
          </>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-surface flex items-center justify-center">
          <p className="text-muted font-body text-sm animate-pulse">Loading...</p>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
