export default function TypingIndicator() {
  return (
    <div className="flex items-center space-x-1 p-4 bg-bg-secondary rounded-2xl rounded-tl-none border border-border-main shadow-sm self-start max-w-[fit-content]">
      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
    </div>
  );
}
