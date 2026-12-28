"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

/**
 * Certification trust strip under the product name: a small shield, the certificates
 * as bold text separated by dots, and a thin line under them with a shimmer.
 * "CSA SPE-1000, CE, FCC, RoHS" -> CSA SPE-1000 · CE · FCC · RoHS.
 * Animations are off for "reduce motion".
 */
export default function CertificationBadge({ value }: { value: string }) {
  const reduce = useReducedMotion();
  const certs = value
    .split(/[,/]/)
    .map((c) => c.trim())
    .filter(Boolean);
  if (!certs.length) return null;

  return (
    <motion.div
      role="group"
      aria-label={`Certified: ${certs.join(", ")}`}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className="mt-4 inline-flex max-w-full flex-col self-start"
    >
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-[#02a868] dark:text-[#02d683]" strokeWidth={2.2} aria-hidden="true" />
        <ul className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-display text-sm font-bold tracking-tight text-[rgb(var(--fg))]">
          {certs.map((c, i) => (
            <motion.li
              key={c}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.35 }}
              className="flex items-center gap-1.5"
            >
              {i > 0 && <span className="text-muted opacity-60" aria-hidden="true">·</span>}
              <span className="rounded-[3px] bg-[#02a868] px-1 py-px text-white">{c}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* thin line with a shimmer that runs along it */}
      <span aria-hidden="true" className="relative mt-2 ml-[28px] block h-px overflow-hidden bg-[rgb(var(--line))]">
        {!reduce && (
          <motion.span
            className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#02d683] to-transparent"
            initial={{ x: "-100%" }}
            animate={{ x: "300%" }}
            transition={{ duration: 1.92, repeat: Infinity, repeatDelay: 1.28, ease: "easeInOut", delay: 0.8 }}
          />
        )}
      </span>

      <p className="mt-1.5 ml-[28px] font-body text-xs font-semibold text-[#02a868] dark:text-[#02d683]">Certified for safety and compliance</p>
    </motion.div>
  );
}
