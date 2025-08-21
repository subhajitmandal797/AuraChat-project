export function TypingIndicator() {
  return (
    <div className="flex items-start space-x-3 animate-fade-in-up" data-testid="typing-indicator">
      <div className="avatar-container w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 animate-gentle-pulse">
        <span className="text-white text-sm">🤖</span>
      </div>
      <div className="flex-1">
        <div className="bg-white/80 backdrop-blur-sm text-gray-600 rounded-2xl rounded-tl-md px-4 py-3 shadow-lg max-w-md">
          <div className="typing-dots flex space-x-1">
            <div className="dot w-2 h-2 bg-gray-400 rounded-full animate-bounce-dot"></div>
            <div className="dot w-2 h-2 bg-gray-400 rounded-full animate-bounce-dot"></div>
            <div className="dot w-2 h-2 bg-gray-400 rounded-full animate-bounce-dot"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
