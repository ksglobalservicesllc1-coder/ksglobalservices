"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  RefreshCw,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EVENTS_CATEGORIES } from "@/lib/constants/event-categories";
import { FORMS_MAP } from "@/lib/form-category";
import { createSlug } from "@/lib/slug";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "How do I schedule a consultation?",
  "Which immigration and USCIS forms do you help with?",
  "What tax and business services do you offer?",
  "Where is your office located and how can I contact you?",
];

const OFFICE_PHONE = "+1 (407) 325-4909";
const OFFICE_PHONE_TEL = "tel:+14073254909";
const OFFICE_EMAIL_MAILTO = "mailto:Ksglobalservicesllc1@gmail.com";

const ALLOWED_ROUTES = new Set<string>([
  "/#hero",
  "/about",
  "/contact",
  "/client/bookings",
  OFFICE_PHONE_TEL,
  OFFICE_EMAIL_MAILTO,
  ...EVENTS_CATEGORIES.map((category) => `/admins/${createSlug(category)}`),
  ...Object.entries(FORMS_MAP).flatMap(([slug, entry]) => [
    `/forms/${slug}`,
    ...Object.keys(entry.subForms ?? {}).map(
      (subKey) => `/forms/${slug}?form=${subKey}`
    ),
  ]),
]);

/**
 * Validates that a link target belongs strictly to the approved internal directory.
 */
function isAllowedRoute(url: string): boolean {
  const target = url.trim();
  if (target.startsWith("//") || target.toLowerCase().includes("javascript:")) {
    return false;
  }
  return ALLOWED_ROUTES.has(target);
}

/**
 * Safely parses inline markdown (bold text, links, phone numbers)
 * without ever using dangerouslySetInnerHTML.
 */
function parseInlineFormatting(text: string): React.ReactNode[] {
  const regex =
    /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|(?:\+1\s*)?\(\d{3}\)\s*\d{3}-\d{4})/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    const token = match[0];

    if (token.startsWith("[") && token.includes("](")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = linkMatch[1];
        const href = linkMatch[2];
        if (isAllowedRoute(href)) {
          if (href.startsWith("tel:") || href.startsWith("mailto:")) {
            parts.push(
              <a
                key={match.index}
                href={href}
                className="font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-700"
              >
                {label}
              </a>
            );
          } else {
            parts.push(
              <Link
                key={match.index}
                href={href}
                className="font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-700"
              >
                {label}
              </Link>
            );
          }
        } else {
          parts.push(label);
        }
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={match.index} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.includes("325-4909")) {
      parts.push(
        <a
          key={match.index}
          href={OFFICE_PHONE_TEL}
          className="inline-flex items-center gap-1 font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-700"
        >
          <Phone className="inline size-3" />
          {token}
        </a>
      );
    } else {
      parts.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

/**
 * Formats multi-line text with safe paragraphs and bullet points.
 */
function FormattedAssistantMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul
          key={`ul-${elements.length}`}
          className="my-1.5 list-disc space-y-1 pl-5"
        >
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      const itemText = trimmed.slice(2);
      currentList.push(
        <li
          key={`li-${index}`}
          className="text-xs leading-relaxed text-slate-700 sm:text-sm"
        >
          {parseInlineFormatting(itemText)}
        </li>
      );
    } else if (trimmed === "") {
      flushList();
    } else {
      flushList();
      elements.push(
        <p
          key={`p-${index}`}
          className="mb-1.5 text-xs leading-relaxed text-slate-700 last:mb-0 sm:text-sm"
        >
          {parseInlineFormatting(trimmed)}
        </p>
      );
    }
  });

  flushList();

  return <div className="space-y-1">{elements}</div>;
}

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasOpenedRef = useRef(false);

  // Auto-scroll to bottom of chat
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom(isLoading ? "auto" : "smooth");
    }
  }, [messages, isLoading, isOpen, scrollToBottom]);

  // Handle opening and closing dialog focus without stealing focus on initial mount
  useEffect(() => {
    if (isOpen) {
      hasOpenedRef.current = true;
      inputRef.current?.focus();
    } else if (hasOpenedRef.current) {
      buttonRef.current?.focus();
    }
  }, [isOpen]);

  // Close on Escape key & Focus Trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusableElements = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const sendMessage = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: trimmed.slice(0, 1000),
    };

    const nextMessages = [...messages, userMessage].slice(-20);
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    const assistantMessageId = `ast-${Date.now()}`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        let errText = `I apologize, but I am unable to connect right now. Please try again or call our office at ${OFFICE_PHONE}.`;
        try {
          const errData = await response.json();
          if (errData?.error) {
            errText = errData.error;
          }
        } catch {
          // Use default error text
        }
        setErrorMessage(errText);
        setIsLoading(false);
        return;
      }

      if (!response.body) {
        throw new Error("No response body received");
      }

      // Prepare empty assistant message for streaming
      setMessages((prev) => [
        ...prev,
        { id: assistantMessageId, role: "assistant", content: "" },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        streamedContent += chunk;

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: streamedContent }
              : msg
          )
        );
      }

      const trailing = decoder.decode();
      if (trailing) {
        streamedContent += trailing;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: streamedContent }
              : msg
          )
        );
      }
    } catch {
      setErrorMessage(
        `We experienced a network connection problem. Please try again shortly or contact our office directly at ${OFFICE_PHONE}.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleChipClick = (question: string) => {
    sendMessage(question);
  };

  const handleResetConversation = () => {
    setMessages([]);
    setErrorMessage(null);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <Button
          ref={buttonRef}
          onClick={() => setIsOpen(true)}
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex size-12 cursor-pointer items-center justify-center rounded-full border border-blue-800/40 bg-blue-700 p-0 text-white shadow-2xl transition-all duration-200 hover:scale-105 hover:bg-blue-800 active:scale-95 sm:right-6 sm:bottom-6 sm:size-14"
          aria-label="Open Virtual Assistant"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls="ai-support-panel"
        >
          <MessageCircle className="size-6 text-white" />
          <span className="sr-only">Open Virtual Assistant</span>
        </Button>
      )}

      {/* Chat Panel / Mobile Full-screen Sheet */}
      {isOpen && (
        <div
          ref={panelRef}
          id="ai-support-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-assistant-heading"
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white transition-all duration-200 sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[620px] sm:max-h-[calc(100dvh-3rem)] sm:w-[420px] sm:rounded-2xl sm:border sm:border-slate-200 sm:shadow-2xl"
        >
          {/* Header */}
          <div className="flex select-none items-center justify-between border-b border-blue-800 bg-blue-900 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white sm:pt-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-blue-700 bg-blue-800 text-blue-100">
                <Sparkles className="size-4" />
              </div>
              <div className="min-w-0">
                <h2
                  id="ai-assistant-heading"
                  className="text-sm font-semibold leading-none tracking-wide text-white"
                >
                  KS Global Virtual Assistant
                </h2>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] leading-none text-blue-200">
                    Customer Support
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleResetConversation}
                  title="Clear conversation"
                  aria-label="Start new conversation"
                  className="size-10 text-blue-100 hover:bg-blue-800 hover:text-white sm:size-6"
                >
                  <RefreshCw className="size-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setIsOpen(false)}
                aria-label="Close Virtual Assistant"
                className="size-10 text-blue-100 hover:bg-blue-800 hover:text-white sm:size-6"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {/* Messages Body */}
          <div
            className="flex-1 space-y-3.5 overflow-y-auto bg-slate-50 p-4"
            role="log"
            aria-live="polite"
          >
            {/* Initial Welcome Greeting */}
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <Sparkles className="size-3.5" />
              </div>
              <div className="max-w-[90%] min-w-0 break-words rounded-2xl rounded-tl-xs border border-slate-200 bg-white p-3.5 text-xs text-slate-700 shadow-xs sm:text-sm">
                <p className="mb-1 font-semibold text-slate-900">
                  Welcome to KS Global Services!
                </p>
                <p className="leading-relaxed text-slate-700">
                  How can I help you today? I can answer questions about
                  immigration &amp; USCIS support, tax and business services,
                  free online forms, or scheduling a consultation.
                </p>
              </div>
            </div>

            {/* Suggested Question Chips (Shown on first open) */}
            {messages.length === 0 && (
              <div className="pt-2 pl-0 sm:pl-9">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Suggested inquiries:
                </p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => handleChipClick(question)}
                      aria-label={`Ask: ${question}`}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 shadow-2xs transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Conversation Messages */}
            {messages.map((message) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={message.id}
                  className={`flex items-start gap-2.5 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <Sparkles className="size-3.5" />
                    </div>
                  )}

                  <div
                    className={`min-w-0 break-words rounded-2xl p-3 text-xs shadow-xs sm:text-sm ${
                      isUser
                        ? "max-w-[85%] rounded-br-xs bg-blue-700 text-white"
                        : "max-w-[90%] rounded-tl-xs border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {message.content}
                      </p>
                    ) : (
                      <FormattedAssistantMessage content={message.content} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading &&
              (messages.length === 0 ||
                messages[messages.length - 1]?.role === "user" ||
                messages[messages.length - 1]?.content === "") && (
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div className="rounded-2xl rounded-tl-xs border border-slate-200 bg-white px-4 py-3 shadow-xs">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="size-1.5 animate-bounce rounded-full bg-blue-600"
                        style={{ animationDelay: "0ms" }}
                      />
                      <span
                        className="size-1.5 animate-bounce rounded-full bg-blue-600"
                        style={{ animationDelay: "150ms" }}
                      />
                      <span
                        className="size-1.5 animate-bounce rounded-full bg-blue-600"
                        style={{ animationDelay: "300ms" }}
                      />
                      <span className="sr-only">
                        Virtual assistant is thinking...
                      </span>
                    </div>
                  </div>
                </div>
              )}

            {/* Error Message Fallback */}
            {errorMessage && (
              <div className="rounded-xl border border-destructive bg-destructive/10 p-3 text-xs leading-relaxed text-destructive">
                <p>{errorMessage}</p>
                <div className="mt-2 flex items-center justify-between border-t border-destructive/20 pt-2">
                  <a
                    href={OFFICE_PHONE_TEL}
                    className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80"
                  >
                    <Phone className="size-3" /> Call {OFFICE_PHONE}
                  </a>
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="cursor-pointer text-xs text-destructive/80 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form & Footer */}
          <div className="border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about consultations, forms, or services..."
                maxLength={1000}
                disabled={isLoading}
                aria-label="Ask the virtual assistant"
                className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              />
              <Button
                type="submit"
                size="default"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="shrink-0 rounded-xl bg-blue-700 text-white hover:bg-blue-800"
              >
                <Send className="size-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>

            {/* Small Footer Note */}
            <p className="select-none pt-2 text-center text-[11px] text-slate-400">
              Virtual assistant. Not legal or tax advice.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

