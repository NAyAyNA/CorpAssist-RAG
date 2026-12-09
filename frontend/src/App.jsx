
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

import Sidebar from "./components/Sidebar";
import Landing from "./components/Landing";
import ChatMessages from "./components/ChatMessages";

import {
  makeAssistantMessage,
  makeUserMessage,
} from "./data";

export default function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState("");

  const inputRef = useRef(null);
  const requestControllerRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];

  const appendMessage = (chatId, message) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [...chat.messages, message],
              updated: "Now",
            }
          : chat,
      ),
    );
  };

  // Send question to the RAG backend
  const send = async (text) => {
    const question = text.trim();

    if (!question || isTyping) return;

    let chatId = activeChatId;

    // Create a new conversation if none is active
    if (!chatId) {
      chatId = `chat-${Date.now()}`;

      const newChat = {
        id: chatId,
        title:
          question.length > 38
            ? `${question.slice(0, 38).trimEnd()}…`
            : question,
        updated: "Now",
        messages: [makeUserMessage(question)],
      };

      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(chatId);
    } else {
      appendMessage(chatId, makeUserMessage(question));
    }

    setInput("");
    setIsTyping(true);

    const controller = new AbortController();
    requestControllerRef.current = controller;

    const backendURL = `${import.meta.env.VITE_API_URL}/api/chat`;

    try {
      const response = await fetch(
        backendURL,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ question }),
          signal: controller.signal,
        },
      );

      const data = await response.json();
      console.log("Chat API response:", data);

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Something went wrong.",
        );
      }

      if (!data.answer) {
        throw new Error("The server returned an empty response.");
      }

      const answer = data.answer
        .replace(/\n*Source:\s*[\s\S]*$/i, "")
        .trim();

      const assistantMessage = {
        ...makeAssistantMessage(answer),
        sources: data.sources || [],
      };

      appendMessage(chatId, assistantMessage);

    } catch (error) {
      if (error.name === "AbortError") return;

      console.error("Chat API error:", error);

      appendMessage(
        chatId,
        makeAssistantMessage(
          error.message || "Unable to connect to the server. Please try again.",
        ),
      );

    } finally {
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsTyping(false);
      }
    }
  };

  // Cancel an ongoing request
  const cancelPendingRequest = () => {
    if (requestControllerRef.current) {
      requestControllerRef.current.abort();
      requestControllerRef.current = null;
    }

    setIsTyping(false);
  };

  useEffect(() => {
    return () => {
      requestControllerRef.current?.abort();
    };
  }, []);

  // Start a fresh conversation
  const startNewChat = () => {
    cancelPendingRequest();

    setActiveChatId(null);
    setInput("");

    inputRef.current?.focus();
  };

  const submit = () => send(input);

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const selectChat = (id) => {
    cancelPendingRequest();
    setActiveChatId(id);
  };

  return (
    <div className="app">
      <Sidebar 
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={startNewChat}
        onSelectChat={selectChat} />

      <main className="app-main">
        <header className="topbar">
          <span className="topbar-title">
            {"CorpAssist"}
          </span>

          <span className="topbar-sub">
            {"Your company policy assistant"}
          </span>

        </header>

        {messages.length === 0 && !isTyping ? (
          <Landing onAsk={send} />
        ) : (
          <div className="chat">
            <ChatMessages
              messages={messages}
              isTyping={isTyping}
            />
          </div>
        )}

        <div className="composer-wrap">
          <div className="composer">
            <textarea
              ref={inputRef}
              className="composer-input"
              rows={1}
              placeholder="Ask about any company policy…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
            />

            <button
              className="composer-send"
              onClick={submit}
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <ArrowUp size={17} strokeWidth={2.5} />
            </button>
          </div>

          <div className="composer-hint">
            Press <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for
            a new line
          </div>
        </div>
      </main>
    </div>
  );
}
