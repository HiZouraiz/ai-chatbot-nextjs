"use client";

import { useEffect, useRef, useCallback } from "react";
import { useChatStore } from "@/stores/useChatStore";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ModelSelector } from "@/components/ModelSelector";
import { MessageSquare } from "lucide-react";

export default function Home() {
  const {
    conversations,
    activeConversationId,
    messages,
    isGenerating,
    selectedModel,
    addMessage,
    setMessages,
    setIsGenerating,
    createConversation,
  } = useChatStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  );

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async (content: string) => {
    if (!content.trim() || isGenerating) return;

    let conversationId = activeConversationId;
    if (!conversationId) {
      conversationId = createConversation(
        content.slice(0, 50) + (content.length > 50 ? "..." : "")
      );
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user" as const,
      content,
      timestamp: Date.now(),
    };

    addMessage(userMessage);
    setIsGenerating(true);

    const assistantMessage = {
      id: crypto.randomUUID(),
      role: "assistant" as const,
      content: "",
      timestamp: Date.now(),
    };

    addMessage(assistantMessage);

    try {
      abortControllerRef.current = new AbortController();

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          model: selectedModel,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response body");

      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("0:")) {
            try {
              const text = JSON.parse(line.slice(2));
              fullContent += text;
              const updatedMessages = useChatStore
                .getState()
                .messages.map((m) =>
                  m.id === assistantMessage.id
                    ? { ...m, content: fullContent }
                    : m
                );
              setMessages(updatedMessages);
            } catch {
              // skip malformed chunks
            }
          }
        }
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        // User cancelled — keep partial response
      } else {
        const errorContent =
          "Sorry, something went wrong. Please try again.";
        const updatedMessages = useChatStore
          .getState()
          .messages.map((m) =>
            m.id === assistantMessage.id
              ? { ...m, content: errorContent }
              : m
          );
        setMessages(updatedMessages);
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
    setIsGenerating(false);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-chat-border bg-chat-bg">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold truncate">
              {activeConversation?.title || "AI Chatbot"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ModelSelector />
            <ThemeToggle />
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto chat-scrollbar px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-600">
              <MessageSquare className="w-16 h-16 mb-4" />
              <h2 className="text-2xl font-semibold mb-2">
                Start a conversation
              </h2>
              <p className="text-sm text-center max-w-md">
                Choose a model and send a message to begin chatting with AI.
                Your conversation will be saved automatically.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-1">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <ChatInput
          onSend={handleSend}
          isGenerating={isGenerating}
          onStop={handleStopGeneration}
        />
      </main>
    </div>
  );
}
