import { Plus, Sparkles, MessageSquare } from "lucide-react";

export default function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">
          <Sparkles size={16} strokeWidth={2.2} />
        </span>
        <span className="brand-name">CorpAssist</span>
      </div>

      <button className="sidebar-new-chat" onClick={onNewChat}>
        <Plus size={16} strokeWidth={2.5} />
        New Chat
      </button>

      <div className="sidebar-section">
        <div className="sidebar-label">Recent Chats</div>

        {chats.map((chat) => (
          <button
            key={chat.id}
            className={`sidebar-item ${
              activeChatId === chat.id ? "active" : ""
            }`}
            onClick={() => onSelectChat(chat.id)}
          >
            <MessageSquare size={15} />
            <span className="sidebar-item-title">{chat.title}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <span className="avatar">U</span>
          <span className="sidebar-user-info">
            <span className="sidebar-user-name">Guest User</span>
            <span className="sidebar-user-role">
              Company Policy Assistant
            </span>
          </span>
        </div>
      </div>
    </aside>
  );
}