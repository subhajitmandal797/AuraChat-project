export function FloatingAvatar() {
  return (
    <div className="fixed bottom-6 right-6 z-50" data-testid="floating-avatar">
      <div className="avatar-container w-14 h-14 rounded-full flex items-center justify-center shadow-2xl cursor-pointer animate-gentle-pulse hover:scale-110 transition-transform duration-300">
        <span className="text-white text-xl">🤖</span>
      </div>
      {/* Status indicator */}
      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
    </div>
  );
}
