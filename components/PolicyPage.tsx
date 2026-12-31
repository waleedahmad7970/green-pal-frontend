// Shared layout for the policy pages (privacy, terms, refund and return).

import { Fragment } from "react";

export const POLICY_EMAIL = "info@thegreenpal.ca";

export function PolicyPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-surface pt-28 md:pt-32 pb-20">
      <div className="container-edit max-w-3xl">
        <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight">{title}</h1>
        <p className="font-body text-sm text-muted mt-3">Last Updated {updated}</p>
        <div className="mt-8 border-t line-rule">{children}</div>
      </div>
    </main>
  );
}

export function PolicySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-9 border-b line-rule">
      <h2 className="font-display font-bold text-2xl md:text-[28px] tracking-tight">{title}</h2>
      <div className="mt-4 space-y-4 font-body text-[15px] md:text-base leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export function PolicySub({ title }: { title: string }) {
  return <h3 className="font-display font-semibold text-lg text-ink [html[data-theme=dark]_&]:text-sand pt-3">{title}</h3>;
}

export function PolicyList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-2 pl-1">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PolicyEmail() {
  return (
    <a href={`mailto:${POLICY_EMAIL}`} className="font-semibold text-signal-dim hover:underline">
      {POLICY_EMAIL}
    </a>
  );
}

// A block is a paragraph (string), a sub-heading, or a bullet list.
export type PolicyBlock = string | { sub: string } | { list: string[] };
export type PolicySectionData = { title: string; blocks: PolicyBlock[] };

// Shows the contact email inside a sentence as a link.
function PolicyText({ text }: { text: string }) {
  const parts = text.split(POLICY_EMAIL);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && <PolicyEmail />}
        </Fragment>
      ))}
    </>
  );
}

export function PolicyBlocks({ blocks }: { blocks: PolicyBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (typeof b === "string") return <p key={i}><PolicyText text={b} /></p>;
        if ("sub" in b) return <PolicySub key={i} title={b.sub} />;
        return <PolicyList key={i} items={b.list.map((item, j) => <PolicyText key={j} text={item} />)} />;
      })}
    </>
  );
}
