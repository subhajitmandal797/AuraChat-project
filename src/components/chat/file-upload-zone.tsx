import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, X } from "lucide-react";
import type { UploadedFile } from "@shared/schema";

interface FileUploadZoneProps {
  onUploadSuccess: (file: UploadedFile) => void;
  uploadedFiles: UploadedFile[];
  onFileRemove: (fileId: string) => void;
  selectedFileId: string | null;
  onFileSelect: (fileId: string) => void;
}

export function FileUploadZone({ 
  onUploadSuccess, 
  uploadedFiles, 
  onFileRemove, 
  selectedFileId, 
  onFileSelect 
}: FileUploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      onUploadSuccess(data);
    },
    onError: (error) => {
      toast({
        title: "Upload Error",
        description: error instanceof Error ? error.message : "Failed to upload file",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    
    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid File Type",
        description: "Please select a PDF file",
        variant: "destructive",
      });
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "File size exceeds 10MB limit",
        variant: "destructive",
      });
      return;
    }
    
    uploadMutation.mutate(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div>
      <div
        className={`file-drop-zone bg-white/60 backdrop-blur-sm border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center transition-all duration-300 hover:border-teal-400 ${
          isDragOver ? "dragover" : ""
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        data-testid="file-drop-zone"
      >
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-teal-400 to-orange-300 rounded-full flex items-center justify-center">
            <Upload className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-gray-600 font-medium">
              {uploadMutation.isPending ? "Uploading..." : "Drop your PDF here or"}
            </p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="mt-2 px-6 py-2 bg-gradient-to-r from-teal-400 to-orange-300 text-white rounded-full font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105"
              data-testid="button-browse-files"
            >
              Browse Files
            </Button>
          </div>
          <p className="text-xs text-gray-400">Supports PDF files up to 10MB</p>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          data-testid="input-file"
        />
      </div>

      {/* Uploaded Files Display */}
      {uploadedFiles.length > 0 && (
        <div className="mt-3 space-y-2">
          {uploadedFiles.map((file) => (
            <div
              key={file.id}
              className={`bg-white/80 backdrop-blur-sm rounded-xl p-3 flex items-center space-x-3 shadow-sm cursor-pointer transition-all duration-200 ${
                selectedFileId === file.id 
                  ? "ring-2 ring-teal-400 bg-teal-50/80" 
                  : "hover:bg-gray-50/80"
              }`}
              onClick={() => onFileSelect(file.id)}
              data-testid={`file-${file.id}`}
            >
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{file.originalName}</p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(parseInt(file.size))} • Uploaded successfully
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onFileRemove(file.id);
                }}
                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                data-testid={`button-remove-${file.id}`}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
