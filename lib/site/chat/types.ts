export interface ChatLink {
  label: string;
  /** A page on this site ("/license-fee"), or a tel:, mailto: or https: link */
  href: string;
}

export interface ChatReply {
  text: string;
  links?: ChatLink[];
}

export interface ChatMessage extends ChatReply {
  id: number;
  role: "user" | "assistant";
}
