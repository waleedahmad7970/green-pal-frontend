// The only place the chat window gets its answers from.
//
// Today: the built-in answers (builtInAnswers.ts), no AI and no cost.
// To use an AI (Claude, OpenAI, Gemini, anything): add POST /chat to our own backend, call the
// provider there, and set NEXT_PUBLIC_CHAT_API=on. The AI key stays in the backend .env and must
// never be put in this project, because everything here is visible in the browser.
//
//   request:  { message: string, history: { role: "user" | "assistant", content: string }[] }
//   response: { data: { text: string, links?: { label: string, href: string }[] } }
import { builtInAnswer } from "./builtInAnswers";
import type { ChatMessage, ChatReply } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const USE_API = process.env.NEXT_PUBLIC_CHAT_API === "on";
const HISTORY_LIMIT = 10;

async function askApi(message: string, history: ChatMessage[]): Promise<ChatReply> {
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      history: history.slice(-HISTORY_LIMIT).map((m) => ({ role: m.role, content: m.text })),
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`Chat answered ${res.status}`);
  const reply = (await res.json())?.data;
  if (typeof reply?.text !== "string" || !reply.text.trim()) throw new Error("Chat sent an empty answer");
  return { text: reply.text, links: Array.isArray(reply.links) ? reply.links : undefined };
}

/** `history` is the conversation before `message` */
export async function askChat(message: string, history: ChatMessage[]): Promise<ChatReply> {
  if (USE_API) {
    try {
      return await askApi(message, history);
    } catch (err) {
      console.error("Chat API failed, using the built-in answers:", err);
    }
  }
  return builtInAnswer(message);
}
