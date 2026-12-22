"use client";

import { useId } from "react";
import type { FormikProps } from "formik";
import * as Yup from "yup";
import {
  CANADIAN_PHONE_ERROR,
  CANADIAN_PHONE_PLACEHOLDER,
  formatCanadianPhone,
  isValidCanadianPhone,
  withCountryCode,
} from "@/lib/helpers/helper";

// Name, email and phone for visitors who send an inquiry without logging in.
// Logged-in customers don't see these: their account details are used instead.
export type GuestContact = { name: string; email: string; phone: string };
export type InquiryValues = GuestContact & { message: string };

export const emptyGuest: GuestContact = { name: "", email: "", phone: "" };

/** Inquiry form rules: a message always; name and email too when the visitor is not logged in */
export const inquirySchema = (isGuest: boolean) =>
  Yup.object({
    message: Yup.string().trim().required("Please write a short message.").max(3000, "Please keep the message under 3000 characters."),
    ...(isGuest
      ? {
          name: Yup.string().trim().required("Please enter your name.").max(100, "Name is too long."),
          email: Yup.string()
            .trim()
            .required("Please enter your email so we can reply.")
            .email("Please enter a valid email.")
            .max(200, "Email is too long."),
          // optional, but when given it must be a Canadian number
          phone: Yup.string()
            .trim()
            .test("canadian-phone", CANADIAN_PHONE_ERROR, (v) => !v || isValidCanadianPhone(v)),
        }
      : {}),
  });

/** The guest details to send with the inquiry (trimmed), or nothing for a logged-in customer */
export const guestPayload = (v: GuestContact, isGuest: boolean): Partial<GuestContact> =>
  isGuest
    ? { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() ? withCountryCode(v.phone.trim()) : "" }
    : {};

const FIELDS: { key: keyof GuestContact; label: string; type: string; autoComplete: string; optional?: boolean }[] = [
  { key: "name", label: "Your name", type: "text", autoComplete: "name" },
  { key: "email", label: "Email", type: "email", autoComplete: "email" },
  { key: "phone", label: "Phone (Canada)", type: "tel", autoComplete: "tel-national", optional: true },
];

export default function GuestContactFields<T extends GuestContact>({
  formik,
  inputClassName,
  labelClassName = "block font-body text-xs uppercase tracking-wider text-muted mb-2",
  loginHref,
}: {
  formik: FormikProps<T>;
  inputClassName: string;
  labelClassName?: string;
  /** Link to the login page, shown as "Have an account? Log in" */
  loginHref?: string;
}) {
  const id = useId();

  return (
    <div className="space-y-3">
      {FIELDS.map(({ key, label, type, autoComplete, optional }) => {
        const error = formik.touched[key] && (formik.errors[key] as string | undefined);
        return (
          <div key={key}>
            <label htmlFor={`${id}-${key}`} className={labelClassName}>
              {label}
              {optional && <span className="normal-case tracking-normal"> (optional)</span>}
            </label>
            <input
              id={`${id}-${key}`}
              type={type}
              autoComplete={autoComplete}
              aria-required={!optional}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-${key}-error` : undefined}
              {...formik.getFieldProps(key)}
              {...(key === "phone" && {
                inputMode: "tel" as const,
                placeholder: CANADIAN_PHONE_PLACEHOLDER,
                onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                  formik.setFieldValue("phone", formatCanadianPhone(e.target.value)),
              })}
              className={`${inputClassName} ${error ? "!border-red-500" : ""}`}
            />
            {error && (
              <p id={`${id}-${key}-error`} className="mt-1.5 font-body text-xs text-red-500">
                {error}
              </p>
            )}
          </div>
        );
      })}
      {loginHref && (
        <p className="font-body text-xs text-muted">
          Have an account?{" "}
          <a href={loginHref} className="font-bold underline underline-offset-2 hover:text-[#02a868]">
            Log in
          </a>{" "}
          to track your inquiry in your profile.
        </p>
      )}
    </div>
  );
}
