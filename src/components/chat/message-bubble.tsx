import { formatDistanceToNow } from "date-fns";
import type { ChatMessage } from "@shared/schema";

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isBot = message.role === "bot";
  const timestamp = message.timestamp ? new Date(message.timestamp) : new Date();

  return (
    <div className={`flex items-start space-x-3 animate-fade-in-up ${!isBot ? 'justify-end' : ''}`}>
      {isBot && (
        <div className="avatar-container w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm">🤖</span>
        </div>
      )}
      
      <div className={`flex-1 ${!isBot ? 'flex justify-end' : ''}`}>
        <div className={`
          ${isBot 
            ? 'message-gradient-bot text-gray-800 rounded-2xl rounded-tl-md' 
            : 'message-gradient-user text-white rounded-2xl rounded-tr-md'
          } 
          px-4 py-3 shadow-lg max-w-md whitespace-pre-wrap
        `} data-testid={`message-${message.role}`}>
          <p>{message.content}</p>
        </div>
        <p className={`text-xs text-gray-400 mt-1 ${isBot ? 'ml-2' : 'mr-2'}`}>
          {formatDistanceToNow(timestamp, { addSuffix: true })}
        </p>
      </div>

      {!isBot && (
        <div className="w-8 h-8 bg-gradient-to-br from-orange-300 to-teal-400 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm font-bold">U</span>
        </div>
      )}
    </div>
  );
}
