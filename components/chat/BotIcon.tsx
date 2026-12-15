/** The assistant's face. The eyes blink (see .chat-bot-eye in globals.css). */
export default function BotIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* bolt antenna */}
      <path d="M17.6 1.5 13 6.6h2.7L14.6 10 19 5h-2.6l1.2-3.5Z" fill="currentColor" />
      {/* ears */}
      <path d="M3 17v5M29 17v5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      {/* head */}
      <rect x="6" y="11" width="20" height="16" rx="6" stroke="currentColor" strokeWidth="2.4" />
      <circle className="chat-bot-eye" cx="12.3" cy="18" r="1.9" fill="currentColor" />
      <circle className="chat-bot-eye" cx="19.7" cy="18" r="1.9" fill="currentColor" />
      <path d="M13 22.6c1.8 1.3 4.2 1.3 6 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
