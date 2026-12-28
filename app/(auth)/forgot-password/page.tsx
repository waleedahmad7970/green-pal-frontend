"use client";

// Forgot password: the customer types their email and gets a one-time link to choose a new password.
// The page says the same thing whether or not the email has an account.
import { useState } from "react";
import Link from "next/link";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { forgotPassword } from "@/lib/site/services/auth";

const schema = Yup.object({
  email: Yup.string().trim().email("Please enter a valid email address").required("Email is required"),
});

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (values: { email: string }, { setSubmitting }: any) => {
    setError("");
    try {
      await forgotPassword(values.email.trim());
      setSentTo(values.email.trim());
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
          <p className="font-body text-xs font-bold uppercase tracking-widest text-signal mb-2">Forgot password</p>
          <h1 className="font-display font-extrabold text-3xl tracking-tight text-ink dark:text-sand">Reset your password</h1>
        </div>

        {sentTo ? (
          <div className="font-body text-sm text-center space-y-4">
            <div className="p-4 rounded-2xl bg-signal/10 border border-signal/30 text-ink dark:text-sand">
              If an account exists for <strong className="break-all">{sentTo}</strong>, we&apos;ve sent a link to reset the
              password. Please check your inbox (and spam folder).
            </div>
            <p className="text-muted">The link works once and for 60 minutes.</p>
            <button type="button" onClick={() => setSentTo("")} className="text-signal font-medium hover:underline">
              Send the link again
            </button>
          </div>
        ) : (
          <>
            <p className="font-body text-sm text-muted text-center mb-6">
              Enter the email of your account and we&apos;ll send you a link to choose a new password.
            </p>
            {error && (
              <div className="mb-6 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-body text-center">
                {error}
              </div>
            )}
            <Formik initialValues={{ email: "" }} validationSchema={schema} onSubmit={handleSubmit}>
              {({ isSubmitting }) => (
                <Form className="space-y-5 font-body">
                  <div className="space-y-1">
                    <label htmlFor="email" className="text-[10px] text-muted font-body uppercase tracking-wider">
                      Email Address
                    </label>
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      className="w-full bg-surface border line-rule rounded-full px-5 py-3.5 text-ink dark:text-sand placeholder:text-muted text-sm font-body focus:border-signal outline-none transition-colors"
                    />
                    <ErrorMessage name="email" component="div" className="text-red-400 text-xs mt-1 pl-3" />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-4 rounded-full bg-signal text-ink font-display font-bold text-base hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg cursor-pointer"
                  >
                    {isSubmitting ? "Sending…" : "Send reset link"}
                  </button>
                </Form>
              )}
            </Formik>
          </>
        )}

        <p className="text-center font-body text-sm text-muted mt-8">
          Remembered it?{" "}
          <Link href="/login" className="font-bold text-ink dark:text-sand hover:text-signal transition-colors">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
