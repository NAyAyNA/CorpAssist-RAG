import {
  CalendarDays,
  Laptop,
  Receipt,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";

import { suggestions } from "../data";

const icons = {
  calendar: CalendarDays,
  laptop: Laptop,
  receipt: Receipt,
  heart: HeartPulse,
};

export default function Landing({ onAsk }) {
  return (
    <div className="landing">
      <div className="landing-icon">
        <ShieldCheck size={26} strokeWidth={2} />
      </div>

      <h1 className="landing-title">
        How can I help you today?
      </h1>

      <p className="landing-subtitle">
        Ask me anything about company policies - time off, remote work,
        expenses, benefits and more. I answer using relevant information
        from official company policy documents.
      </p>

      <div className="landing-grid">
        {suggestions.map((s) => {
          const Icon = icons[s.icon];

          if (!Icon) return null;

          return (
            <button
              key={s.question}
              className="suggestion-card"
              onClick={() => onAsk(s.question)}
            >
              <span className="suggestion-icon">
                <Icon size={16} />
              </span>

              <span className="suggestion-title">
                {s.question}
              </span>
            </button>
          );
        })}
      </div>

      <div className="landing-note">
        <ShieldCheck size={14} />
        Answers are grounded in official company policy documents.
      </div>
    </div>
  );
}
