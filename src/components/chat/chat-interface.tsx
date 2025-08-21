import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { FileUploadZone } from "./file-upload-zone";
import { MessageBubble } from "./message-bubble";
import { TypingIndicator } from "./typing-indicator";
import { FloatingAvatar } from "./floating-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Paperclip, Send } from "lucide-react";
import type { ChatMessage, UploadedFile } from "@shared/schema";

export function ChatInterface() {
  const [inputValue, setInputValue] = useState("");
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  // Fetch messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/messages"],
  });

  // Fetch uploaded files
  const { data: files = [] } = useQuery<UploadedFile[]>({
    queryKey: ["/api/files"],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { content: string; fileId?: string | null }) => {
      const response = await apiRequest("POST", "/api/chat", data);
      return response.json();
    },
    onMutate: () => {
      setIsTyping(true);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setInputValue("");
      setIsTyping(false);
      scrollToBottom();
    },
    onError: (error) => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    sendMessageMutation.mutate({
      content: inputValue.trim(),
      fileId: selectedFileId,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue]);

  const handleFileUploadSuccess = (file: UploadedFile) => {
    setSelectedFileId(file.id);
    queryClient.invalidateQueries({ queryKey: ["/api/files"] });
    toast({
      title: "Success",
      description: `${file.originalName} uploaded successfully!`,
    });
  };

  const handleFileRemove = async (fileId: string) => {
    try {
      await apiRequest("DELETE", `/api/files/${fileId}`);
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      if (selectedFileId === fileId) {
        setSelectedFileId(null);
      }
      toast({
        title: "Success",
        description: "File removed successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove file",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 rounded-t-2xl mt-4 mx-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="avatar-container w-12 h-12 rounded-full flex items-center justify-center shadow-lg animate-gentle-pulse">
            <span className="text-white text-xl font-bold">🤖</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-800">AI Assistant</h1>
            <p className="text-sm text-gray-500">Ready to help with your PDFs</p>
          </div>
          <div className="ml-auto flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-500">Online</span>
          </div>
        </div>
      </header>

      {/* File Upload Zone */}
      <div className="mx-4 mt-4">
        <FileUploadZone 
          onUploadSuccess={handleFileUploadSuccess}
          uploadedFiles={files}
          onFileRemove={handleFileRemove}
          selectedFileId={selectedFileId}
          onFileSelect={setSelectedFileId}
        />
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messagesLoading ? (
          <div className="text-center text-gray-500">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="flex items-start space-x-3 animate-fade-in-up">
            <div className="avatar-container w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">🤖</span>
            </div>
            <div className="flex-1">
              <div className="message-gradient-bot text-gray-800 rounded-2xl rounded-tl-md px-4 py-3 shadow-lg max-w-md">
                <p>Hello! I'm your AI assistant. Upload a PDF and I'll help you find information from it. How can I assist you today?</p>
              </div>
              <p className="text-xs text-gray-400 mt-1 ml-2">Just now</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}

        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm p-4 rounded-b-2xl mx-4 mb-4">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about your uploaded PDF..."
              className="min-h-[48px] px-4 py-3 border border-gray-300 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all duration-200 bg-white/60 backdrop-blur-sm"
              rows={1}
              data-testid="input-message"
            />
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              // Trigger the file input in the upload zone
              const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
              fileInput?.click();
            }}
            className="p-3 text-gray-500 hover:text-teal-400 transition-colors rounded-xl"
            data-testid="button-attachment"
          >
            <Paperclip className="w-5 h-5" />
          </Button>

          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || sendMessageMutation.isPending}
            className="send-button p-3 bg-gradient-to-r from-teal-400 to-orange-300 text-white rounded-2xl hover:shadow-lg transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 animate-glow-pulse disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>

        {/* Input Actions */}
        <div className="flex items-center justify-between mt-2 px-1">
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            {selectedFileId && files.find(f => f.id === selectedFileId) && (
              <span>📄 {files.find(f => f.id === selectedFileId)?.originalName} ready</span>
            )}
          </div>
          <div className="text-xs text-gray-400">
            <span>{inputValue.length}</span>/2000
          </div>
        </div>
      </div>

      <FloatingAvatar />
    </div>
  );
}
