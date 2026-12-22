import { format, parseISO } from 'date-fns';

/**
 * Safely formats a date string, Date object, or timestamp into an international format.
 * @param dateValue - The date to format (string, Date, number, null, or undefined)
 * @param formatStr - The date-fns format token (defaults to 'yyyy-MM-dd')
 * @returns The formatted date string, or an empty string if the input is invalid
 */
export const safeFormatDate = (
    dateValue: string | Date | number | null | undefined,
    formatStr: string = 'yyyy-MM-dd'
): string => {
    if (!dateValue) return '';

    try {
        // 1. If it's already a native Date object
        if (dateValue instanceof Date) {
            return isNaN(dateValue.getTime()) ? '' : format(dateValue, formatStr);
        }

        // 2. If it's a string (ISO or standard date string)
        if (typeof dateValue === 'string') {
            const parsed = parseISO(dateValue);
            if (!isNaN(parsed.getTime())) {
                return format(parsed, formatStr);
            }

            // Fallback for non-ISO string formats
            const nativeDate = new Date(dateValue);
            return isNaN(nativeDate.getTime()) ? '' : format(nativeDate, formatStr);
        }

        // 3. If it's a Unix timestamp (number)
        const fallbackDate = new Date(dateValue);
        return isNaN(fallbackDate.getTime()) ? '' : format(fallbackDate, formatStr);
    } catch (error) {
        console.error("Date formatting error:", error);
        return '';
    }
};

// Canadian / North American phone numbers, shown as (780) 555-1234.
// Every form with a phone field uses these, so they all behave the same.

export const CANADIAN_PHONE_PLACEHOLDER = "(780) 555-1234";
export const CANADIAN_PHONE_ERROR = "Enter a valid Canadian phone number, e.g. (780) 555-1234";

/** Formats while the user types or pastes: "7805551234", "+1 780-555-1234" → "(780) 555-1234" */
export const formatCanadianPhone = (raw: string) => {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("1")) digits = digits.slice(1); // drop the +1 country code
  digits = digits.slice(0, 10);
  if (digits.length < 4) return digits.length ? `(${digits}` : "";
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

/** 10 digits; area code and exchange cannot start with 0 or 1 */
export const isValidCanadianPhone = (value: string) =>
  /^[2-9]\d{2}[2-9]\d{6}$/.test(value.replace(/\D/g, ""));

/** The value saved by the backend: "(780) 555-1234" → "+1 (780) 555-1234" */
export const withCountryCode = (phone: string) => `+1 ${phone}`;
