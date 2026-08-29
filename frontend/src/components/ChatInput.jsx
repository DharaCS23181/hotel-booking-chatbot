import { useState } from 'react';
import { Send } from 'lucide-react';

export default function ChatInput({ onSendMessage, disabled }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSendMessage(text);
      setText('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 relative max-w-4xl mx-auto">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="E.g. Find me a 4-star hotel in Goa under ₹7000"
        className="flex-1 bg-bg-elevated text-text-primary rounded-full py-3 px-6 pr-14 focus:outline-none focus:ring-2 focus:ring-brand-red focus:bg-bg-secondary transition-all shadow-inner"
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-red-cta text-white rounded-full hover:bg-brand-red-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        aria-label="Send message"
      >
        <Send size={18} />
      </button>
    </form>
  );
}
