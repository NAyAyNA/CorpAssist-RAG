import { useEffect, useRef } from "react";
import { FileText, Info } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";


function AssistantMessage({ message }) {
  return (
    <div className="message">
      <div className="message-avatar assistant">CA</div>

      <div className="message-body">
        <div className="message-meta">
          <span className="message-author">CorpAssist</span>
          {message.time && (
            <span className="message-time">{message.time}</span>
          )}
        </div>

        <div className="answer-card">
          <div className="answer-card-header">
            <Info size={13} />
            Answer
          </div>

          <div className="answer-card-section">
            <div className="message-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content
                  ?.replace(/\\([*_])/g, "$1")
                  .replace(/\\-/g, "-")}
              </ReactMarkdown>
            </div>
          </div>

          {message.note && (
            <div className="answer-card-section">
              <div className="notice info">
                <Info size={14} />
                <span>{message.note}</span>
              </div>
            </div>
          )}
        </div>

        {message.sources?.length > 0 && (
          <div className="sources">
            <div className="sources-header">
              <FileText size={13} />
              Sources
            </div>

            <div className="source-list">
            {[
              ...new Map(
                message.sources.map((source) => [
                  source.documentName,
                  source,
                ])
              ).values(),
            ].map((source) => (
              <div key={source.documentName} className="source-chip">
                <span>{source.documentName}</span>
              </div>
            ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatMessages({ messages, isTyping }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isTyping]);

  return (
    <div className="chat-messages">
      <div className="chat-inner">
        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="message">
              <div className="message-avatar user">U</div>

              <div className="message-body">
                <div className="message-meta">
                  <span className="message-author">You</span>

                  {message.time && (
                    <span className="message-time">
                      {message.time}
                    </span>
                  )}
                </div>

                <div className="user-message-bubble">
                  <div className="message-content">
                    {message.content}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <AssistantMessage
              key={message.id}
              message={message}
            />
          )
        )}

        {isTyping && (
          <div className="message">
            <div className="message-avatar assistant">PP</div>

            <div className="message-body">
              <div className="message-meta">
                <span className="message-author">PolicyPilot</span>
                <span className="message-time">typing…</span>
              </div>

              <div className="typing">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  );
}
