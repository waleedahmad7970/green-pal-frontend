"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowUp, ArrowUpRight, ChevronRight, HandCoins, MapPin, PlugZap, RotateCcw, Smartphone, Store, X } from "lucide-react";
import { SHOW_FRANCHISE } from "@/lib/site/features";
import { askChat } from "@/lib/site/chat/chatService";
import type { ChatLink, ChatMessage } from "@/lib/site/chat/types";
import BotIcon from "./BotIcon";

const MAX_LENGTH = 500;
const HINT_DELAY = 4000;
const HINT_SEEN_KEY = "greenpal-chat-hint-seen";

const SUGGESTIONS = [
  { icon: Smartphone, text: "How does renting work?" },
  { icon: MapPin, text: "Where are your stations?" },
  ...(SHOW_FRANCHISE ? [{ icon: Store, text: "How much is the license fee?" }] : []),
  { icon: HandCoins, text: "What are the Co-Invest plans?" },
  { icon: PlugZap, text: "Which EV chargers do you have?" },
];

const EASE = [0.16, 1, 0.3, 1] as const;
const CHIP =
  "inline-flex items-center gap-1 rounded-full bg-signal/25 px-3.5 py-2 font-body text-[13px] font-semibold transition-colors sm:text-sm hover:bg-signal hover:text-ink";
// lighter glass on top of the window's glass (both are in globals.css)
const TINT = "chat-glass-inner";
const HEADER_BTN =
  "flex h-10 w-10 items-center justify-center rounded-full text-sand/80 transition-colors hover:bg-sand/15 hover:text-sand";

/** Answers may come from an AI later, so only these kinds of link are ever made clickable */
const isSafeLink = (l: ChatLink) =>
  typeof l?.label === "string" && typeof l?.href === "string" && /^(\/(?!\/)|https:\/\/|tel:|mailto:)/.test(l.href);

function ReplyLink({ link, onNavigate }: { link: ChatLink; onNavigate: () => void }) {
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} onClick={onNavigate} className={CHIP}>
        {link.label}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );
  }
  const newTab = link.href.startsWith("https:");
  return (
    <a href={link.href} className={CHIP} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {link.label}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

export default function ChatBot() {
  const pathname = usePathname() || "";
  const isAdmin = pathname.startsWith("/admin");
  // On phones the button would cover the payment notes and buttons of the cart, checkout and pay pages
  const moneyPage = /^\/(cart|checkout|pay)(\/|$)/.test(pathname);
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);

  const nextId = useRef(1);
  // goes up on "start again", so an answer still on its way for the old chat is dropped
  const chatNumber = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const dismissHint = useCallback(() => {
    setHint(false);
    try {
      sessionStorage.setItem(HINT_SEEN_KEY, "1");
    } catch {
      // storage blocked: the hint may show again, nothing else breaks
    }
  }, []);

  const openChat = () => {
    dismissHint();
    setOpen(true);
  };

  const closeChat = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  // On phones the window covers most of the page, so close it when a link is followed
  const closeOnPhone = () => {
    if (window.innerWidth < 640) setOpen(false);
  };

  useEffect(() => {
    if (isAdmin) return;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(HINT_SEEN_KEY);
    } catch {}
    if (seen) return;
    const timer = setTimeout(() => setHint(true), HINT_DELAY);
    return () => clearTimeout(timer);
  }, [isAdmin]);

  useEffect(() => {
    if (!open) return;
    // not on touch screens: focusing would push the keyboard up over the suggestions
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeChat();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeChat]);

  useEffect(() => {
    const list = listRef.current;
    if (open && list && messages.length) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [open, messages, waiting]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || waiting) return;
    const chat = chatNumber.current;
    const history = messages;
    setMessages((prev) => [...prev, { id: nextId.current++, role: "user", text }]);
    setInput("");
    setWaiting(true);
    // a short minimum wait, so the typing dots don't just flash
    const [reply] = await Promise.all([askChat(text, history), new Promise((r) => setTimeout(r, 600))]);
    if (chat !== chatNumber.current) return;
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: "assistant", text: reply.text, links: reply.links?.filter(isSafeLink) },
    ]);
    setWaiting(false);
  };

  const restart = () => {
    chatNumber.current++;
    setMessages([]);
    setInput("");
    setWaiting(false);
  };

  const closedTransform = reduceMotion ? "none" : "translateY(16px) scale(0.94)";

  // the admin panel has its own tools; the button would cover the tables there
  if (isAdmin) return null;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            key="window"
            id="greenpal-chat"
            role="dialog"
            aria-label="Greenpal assistant"
            // one `transform` string (not y + scale): the browser can then run it off the main
            // thread, which keeps it smooth on phones
            initial={{ opacity: 0, transform: closedTransform }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={{ opacity: 0, transform: closedTransform, transition: { duration: 0.13, ease: "easeIn" } }}
            transition={{ duration: 0.22, ease: EASE }}
            className="chat-glass fixed bottom-24 right-4 z-[1050] flex h-[min(470px,calc(100dvh-7rem))] w-[min(320px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl will-change-transform sm:right-6 sm:h-[min(620px,calc(100dvh-7.5rem))] sm:w-[400px]"
          >
            <div className="flex shrink-0 items-center gap-2 bg-ink/80 sm:gap-3 py-2 pl-4 pr-2 text-sand">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-signal text-ink">
                <BotIcon className="h-7 w-7" />
              </span>
              <p className="min-w-0 flex-1 truncate font-display text-[15px] font-bold sm:text-base leading-tight">Greenpal assistant</p>
              {messages.length > 0 && (
                <button type="button" onClick={restart} aria-label="Start again" title="Start again" className={`${HEADER_BTN} -mr-3`}>
                  <RotateCcw className="h-[18px] w-[18px]" />
                </button>
              )}
              <button type="button" onClick={closeChat} aria-label="Close chat" title="Close" className={HEADER_BTN}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              ref={listRef}
              data-lenis-prevent
              role="log"
              aria-live="polite"
              className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4"
            >
              {messages.length === 0 && (
                <div className="my-auto">
                  <h2 className="px-1 font-display text-[22px] font-bold sm:text-[26px] leading-tight tracking-tight">
                    Hi, how can we help?
                  </h2>
                  <p className="mt-1 px-1 font-body text-sm opacity-80 sm:mt-1.5 sm:text-[15px]">Pick a question or type your own.</p>
                  <div className={`mt-4 overflow-hidden sm:mt-5 rounded-2xl ${TINT}`}>
                    {SUGGESTIONS.map(({ icon: Icon, text }, i) => (
                      <button
                        key={text}
                        type="button"
                        onClick={() => send(text)}
                        className={`group flex w-full items-center gap-3 px-3.5 py-2.5 text-left font-body text-sm sm:px-4 sm:py-3.5 sm:text-[15px] transition-colors hover:bg-signal/15 ${
                          i ? "border-t border-[rgb(var(--fg)/0.1)]" : ""
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                        <span className="flex-1">{text}</span>
                        <ChevronRight
                          className="text-muted h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className={`flex max-w-[86%] flex-col gap-2.5 ${m.role === "user" ? "self-end" : "self-start"}`}
                >
                  <p
                    className={`whitespace-pre-line break-words rounded-[20px] px-4 py-2.5 font-body text-sm leading-relaxed sm:text-[15px] ${
                      m.role === "user" ? "rounded-br-md bg-signal text-ink" : `rounded-bl-md ${TINT}`
                    }`}
                  >
                    {m.text}
                  </p>
                  {!!m.links?.length && (
                    <div className="flex flex-wrap gap-2">
                      {m.links.map((l) => (
                        <ReplyLink key={l.href + l.label} link={l} onNavigate={closeOnPhone} />
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}

              {waiting && (
                <div className={`flex items-center gap-1.5 self-start rounded-[20px] rounded-bl-md px-4 py-4 ${TINT}`}>
                  <span className="sr-only">Writing an answer</span>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="chat-dot h-2 w-2 rounded-full bg-signal-dim" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="shrink-0 px-3 pb-3 pt-1"
            >
              <div className={`flex items-center rounded-full p-1.5 outline outline-2 outline-transparent transition-colors focus-within:outline-signal ${TINT}`}>
                {/* 16px text: anything smaller makes iPhones zoom the page in */}
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={MAX_LENGTH}
                  placeholder="Type your question"
                  aria-label="Your question"
                  autoComplete="off"
                  enterKeyHint="send"
                  className="h-10 min-w-0 flex-1 bg-transparent pl-3.5 pr-2 font-body text-base placeholder:text-[rgb(var(--fg)/0.75)] focus-visible:!outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || waiting}
                  aria-label="Send"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-signal text-ink transition-all duration-300 hover:scale-105 active:scale-90 disabled:scale-100 disabled:opacity-40"
                >
                  <ArrowUp className="h-5 w-5" strokeWidth={2.5} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`fixed bottom-6 right-4 z-[900] flex items-center gap-3 sm:right-6 ${moneyPage && !open ? "max-sm:hidden" : ""}`}>
        <AnimatePresence>
          {hint && !open && (
            <motion.div
              key="hint"
              initial={{ opacity: 0, x: 16, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 10, scale: 0.95 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="flex origin-right items-center rounded-full border line-rule bg-card pl-4 pr-1 shadow-lg shadow-ink/10"
            >
              <button type="button" onClick={openChat} className="py-2.5 font-body text-sm font-semibold">
                Need help? Ask me
              </button>
              <button
                type="button"
                onClick={dismissHint}
                aria-label="Hide this message"
                className="text-muted flex h-9 w-9 items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={buttonRef}
          type="button"
          onClick={open ? closeChat : openChat}
          aria-label={open ? "Close chat" : "Chat with the Greenpal assistant"}
          aria-expanded={open}
          aria-controls={open ? "greenpal-chat" : undefined}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-signal text-ink shadow-lg shadow-ink/25 focus-visible:!rounded-full"
        >
          {!open && <span className="chat-ring absolute inset-0 rounded-full bg-signal" aria-hidden="true" />}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "close" : "bot"}
              initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.09 }}
              className="relative"
            >
              {open ? <X className="h-7 w-7" strokeWidth={2.5} /> : <BotIcon className="h-8 w-8" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
