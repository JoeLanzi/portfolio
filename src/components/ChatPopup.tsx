"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import styles from "./ChatPopup.module.scss";
import { Icon, IconButton, Flex, Text } from "@/once-ui/components";
import { chat } from "../../portfolio.config";
import { sendChatMessage } from "@/features/chat/client";
import type { ChatMessageItem } from "@/features/chat/types";
import { useConversationStore } from "@/features/chat/store";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { baseURL, person } from "@/app/resources";

const INTERNAL_CHAT_HOSTS = new Set([
  baseURL,
  `www.${baseURL.replace(/^www\./, "")}`,
  "localhost:3000",
  "localhost:3001",
]);

function getChatErrorMessage(errorData: unknown): string {
  const fallback = "The chat ran into an error. Please try again in a moment.";

  if (!errorData || typeof errorData !== "object") {
    return fallback;
  }

  const message = typeof (errorData as { message?: unknown }).message === "string"
    ? (errorData as { message: string }).message
    : "";
  const code = typeof (errorData as { code?: unknown }).code === "string"
    ? (errorData as { code: string }).code
    : "";

  if (code === "insufficient_quota" || /quota|billing/i.test(message)) {
    return "The chat is temporarily unavailable because the OpenAI API quota has been exceeded. Please check billing or try again later.";
  }

  return message || fallback;
}

function getInternalHref(href?: string): string | null {
  if (!href) {
    return null;
  }

  if (href.startsWith("/")) {
    return href;
  }

  if (href.startsWith("#")) {
    return href;
  }

  try {
    const url = new URL(href);
    if (INTERNAL_CHAT_HOSTS.has(url.host)) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    return null;
  }

  return null;
}

function shouldOpenInNewTab(href?: string): boolean {
  if (!href) {
    return false;
  }

  if (href.startsWith("/")) {
    return href.toLowerCase().endsWith(".pdf");
  }

  try {
    const url = new URL(href);
    return INTERNAL_CHAT_HOSTS.has(url.host) && url.pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return false;
  }
}

export const PopChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [panelWidth, setPanelWidth] = useState(420);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [message, setMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const { chatMessages, setChatMessages, resetConversation } = useConversationStore();

  const chatContentRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const update = () => {
      setIsMobile(media.matches);
      setViewportWidth(window.innerWidth);
      setPanelWidth((width) => Math.min(width, window.innerWidth));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.setProperty("--portfolio-chat-width", `${panelWidth}px`);
  }, [isOpen, panelWidth]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle(
      styles.fullWidthChat,
      isOpen && !isMobile && viewportWidth > 0 && panelWidth >= viewportWidth,
    );
    return () => root.classList.remove(styles.fullWidthChat);
  }, [isOpen, isMobile, panelWidth, viewportWidth]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add(styles.siteWithChat);
    if (window.matchMedia("(min-width: 1024px)").matches) {
      inputRef.current?.focus();
    } else {
      panelRef.current?.focus();
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        requestAnimationFrame(() => launcherRef.current?.focus());
      }
      if (event.key === "Tab" && window.matchMedia("(max-width: 1023px)").matches) {
        const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove(styles.siteWithChat);
      document.body.classList.remove(styles.resizing);
      document.body.style.removeProperty("--portfolio-chat-width");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isMobile || !panelRef.current) return;
    const siblings = Array.from(document.body.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== panelRef.current,
    );
    const previous = siblings.map((element) => element.inert);
    siblings.forEach((element) => { element.inert = true; });
    return () => siblings.forEach((element, index) => { element.inert = previous[index]; });
  }, [isOpen, isMobile]);

  useEffect(() => {
    if (chatContentRef.current) {
      chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
    }
  }, [chatMessages, followUps, isSending]);

  useEffect(() => {
    if (chatMessages.length > 0) {
      return;
    }

    const initialAssistantMessage: ChatMessageItem = {
      type: "message",
      role: "assistant",
      content: [{ type: "output_text", text: chat.initialMessage }],
    };

    setChatMessages([initialAssistantMessage]);
  }, [chatMessages.length, setChatMessages]);

  const handleClose = () => {
    setIsOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
  };

  const resizePanel = (width: number) => {
    setPanelWidth(Math.max(320, Math.min(window.innerWidth, width)));
  };

  const handleSendMessage = async (input = message) => {
    const text = input.trim();
    if (text && !isSending) {
      setIsSending(true);
      setFollowUps([]);
      // Create a copy of the current messages first
      const currentMessages = [...chatMessages];
      
      // Create user message
      const userMessage: ChatMessageItem = {
        type: "message",
        role: "user",
        content: [{ type: "input_text", text }],
      };
      
      // Add user message to our local copy
      const updatedMessages = [...currentMessages, userMessage];
      
      // Update state with the new array
      setChatMessages(updatedMessages);
      setMessage("");
      setIsSearching(true); // Set searching state to true when sending message
  
      try {
        // Send message to API
        await sendChatMessage(text, (data) => {
          const { event, data: eventData } = data;
          if (event === "response.follow_ups") {
            setFollowUps(eventData.questions);
            return;
          }

          // Stop the loading state once text starts streaming or the response finishes.
          if (
            event === "error" ||
            event === "response.failed" ||
            event === "response.incomplete" ||
            event === "response.output_text.delta" ||
            event === "response.completed" ||
            event === "done"
          ) {
            setIsSearching(false);
          }
  
          // Always work with a fresh copy of the current state
          const latestMessages = [...useConversationStore.getState().chatMessages];
  
          if (event === "response.output_text.delta" || event === "response.output_text.annotation.added") {
            const { delta, item_id, annotation } = eventData;
            const partial = typeof delta === "string" ? delta : "";
            
            // Find existing assistant message with this ID
            const assistantIndex = latestMessages.findIndex(
              msg => msg.type === "message" && msg.role === "assistant" && msg.id === item_id
            );
            
            if (assistantIndex === -1) {
              // No matching message found, create new one
              latestMessages.push({
                type: "message",
                role: "assistant",
                id: item_id,
                content: [{ type: "output_text", text: partial }],
              });
            } else {
              // Update existing message
              const contentItem = latestMessages[assistantIndex].content[0];
              if (contentItem && contentItem.type === "output_text") {
                contentItem.text += partial;
                if (annotation) {
                  contentItem.annotations = [...(contentItem.annotations ?? []), annotation];
                }
              }
            }
            
            // Update state with the new array
            setChatMessages([...latestMessages]);
          } else if (event === "response.output_item.added") {
            const { item } = eventData;
            if (item && item.content && item.content.text) {
              latestMessages.push({
                type: "message",
                role: "assistant",
                id: item.id,
                content: [{ type: "output_text", text: item.content.text }],
              });
              setChatMessages([...latestMessages]);
            }
          } else if (event === "error" || event === "response.failed" || event === "response.incomplete") {
            const errorText = getChatErrorMessage(eventData);
            const lastMessage = latestMessages[latestMessages.length - 1];

            if (
              lastMessage?.type === "message" &&
              lastMessage.role === "assistant" &&
              lastMessage.content?.[0]?.text === errorText
            ) {
              return;
            }

            latestMessages.push({
              type: "message",
              role: "assistant",
              content: [{ type: "output_text", text: errorText }],
            });
            setChatMessages([...latestMessages]);
          } else if (event === "response.output_item.done") {
            const { item } = eventData;
            const index = latestMessages.findIndex(msg => msg.id === item.id);
            if (index !== -1) {
              latestMessages[index].done = true;
              setChatMessages([...latestMessages]);
            }
            setIsSearching(false);
          }
          
        }, {
          pathname: window.location.pathname,
          title: document.title,
        });
      } catch (error) {
        console.error("Error sending message:", error);
        setChatMessages([
          ...updatedMessages,
          {
            type: "message",
            role: "assistant",
            content: [{ type: "output_text", text: "An error occurred." }],
          },
        ]);
        setIsSearching(false);
      } finally {
        setIsSending(false);
        setIsSearching(false);
      }
    }
  };

  const renderMessageText = (message: ChatMessageItem) => {
    const text =
      message.content &&
      Array.isArray(message.content) &&
      message.content[0] &&
      typeof message.content[0].text === "string"
        ? message.content[0].text
        : "";

    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            (() => {
              if (shouldOpenInNewTab(href)) {
                return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {children}
                  </a>
                );
              }

              const internalHref = getInternalHref(href);

              if (internalHref) {
                if (internalHref.startsWith("#")) {
                  return <a href={internalHref}>{children}</a>;
                }

                return <Link href={internalHref}>{children}</Link>;
              }

              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {children}
                </a>
              );
            })()
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    );
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={`${styles.launcher} ${isOpen ? styles.launcherOpen : ""}`}
        onClick={() => isOpen ? handleClose() : setIsOpen(true)}
        aria-expanded={isOpen}
        aria-controls="portfolio-chat"
      >
        <Icon name="chat" size="s" />
        <span>Ask about {person.firstName}</span>
      </button>

      {isOpen && (
      <section
        ref={panelRef}
        id="portfolio-chat"
        className={styles.chatPanel}
        role="dialog"
        aria-label="Portfolio chat"
        aria-modal={isMobile || undefined}
        tabIndex={-1}
      >
        {!isMobile && (
          <div
            className={styles.resizeHandle}
            role="separator"
            aria-label="Resize chat"
            title="Drag to resize"
            aria-orientation="vertical"
            aria-valuemin={320}
            aria-valuemax={viewportWidth}
            aria-valuenow={panelWidth}
            tabIndex={0}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              document.body.classList.add(styles.resizing);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                resizePanel(window.innerWidth - event.clientX);
              }
            }}
            onPointerUp={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
              document.body.classList.remove(styles.resizing);
            }}
            onPointerCancel={() => document.body.classList.remove(styles.resizing)}
            onLostPointerCapture={() => document.body.classList.remove(styles.resizing)}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 80 : 20;
              if (event.key === "ArrowLeft") resizePanel(panelWidth + step);
              else if (event.key === "ArrowRight") resizePanel(panelWidth - step);
              else if (event.key === "Home") resizePanel(320);
              else if (event.key === "End") resizePanel(window.innerWidth);
              else return;
              event.preventDefault();
            }}
          />
        )}
        <div className={styles.header}>
          <IconButton
            type="button"
            icon="newChat"
            size="s"
            variant="ghost"
            aria-label="New chat"
            title="New chat"
            disabled={isSending}
            onClick={() => {
              resetConversation();
              setMessage("");
              setFollowUps([]);
              inputRef.current?.focus();
            }}
          />
          <IconButton
            icon="close"
            onClick={handleClose}
            size="s"
            variant="ghost"
            aria-label="Close chat"
            className={styles.closeButton}
          />
        </div>
          <div className={styles.chatContent} ref={chatContentRef}>
            {chatMessages.length === 1 && !isSending && (
              <div className={styles.emptyState}>
                <p>What can I help you explore?</p>
              </div>
            )}
            {chatMessages.slice(1).map((msg, index) => (
              <Flex key={index} style={{ justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }} fillWidth>
                <div className={msg.role === "user" ? styles.userMessage : styles.replyMessage}>
                  {renderMessageText(msg)}
                </div>
              </Flex>
            ))}
            {isSearching && (
              <div className={styles.searchingIndicator} role="status">
                <Text>Thinking</Text>
                <div className={styles.searchingDot}></div>
                <div className={styles.searchingDot}></div>
                <div className={styles.searchingDot}></div>
              </div>
            )}
          </div>
          {!isSending && (chatMessages.length === 1 || followUps.length > 0) && (
            <div className={styles.suggestions} aria-label="Suggested questions">
              {(chatMessages.length === 1 ? [
                `What has ${person.firstName} built?`,
                `What is ${person.firstName}'s experience?`,
                `What are ${person.firstName}'s key skills?`,
              ] : followUps).map((question) => (
                <button type="button" key={question} onClick={() => handleSendMessage(question)}>
                  {question}
                </button>
              ))}
            </div>
          )}
          <form className={styles.inputContainer} onSubmit={(event) => { event.preventDefault(); handleSendMessage(); }}>
            <div className={styles.composer}>
              <input
              ref={inputRef}
              id="chat-input"
              className={styles.input}
              aria-label="Message"
              placeholder="Ask a question..."
              value={message}
              onChange={handleInputChange}
              />
              <button
                type="submit"
                className={styles.sendButton}
                aria-label="Send message"
                disabled={isSending || !message.trim()}
              >
                <Icon name="send" size="s" />
              </button>
            </div>
          </form>
      </section>
      )}
    </>
  );
};

export default PopChat;
