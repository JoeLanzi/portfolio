import "server-only";

import { sources } from "../../../../portfolio.config";
import type { PageContext } from "@/features/chat/types";

type ChatLogInput = {
  message: string;
  pageContext?: PageContext;
  previousResponseId?: string;
  request: Request;
};

export async function logChatQuestion({
  message,
  pageContext,
  previousResponseId,
  request,
}: ChatLogInput): Promise<void> {
  const CHAT_LOG_WEBHOOK_URL = sources.chatLogWebhook.trim();

  if (!CHAT_LOG_WEBHOOK_URL) {
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1_500);

  try {
    const response = await fetch(CHAT_LOG_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        message,
        page: pageContext?.pathname || "",
        title: pageContext?.title || "",
        continuedConversation: Boolean(previousResponseId),
        referrer: request.headers.get("referer") || "",
        userAgent: request.headers.get("user-agent") || "",
      }),
    });

    if (!response.ok) {
      throw new Error(`Chat log webhook failed with status ${response.status}`);
    }
  } catch (error) {
    console.error("Unable to write chat question log:", error);
  } finally {
    clearTimeout(timeoutId);
  }
}
