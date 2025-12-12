import React, { useRef } from 'react';
import { UploadCloud, Music } from 'lucide-react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, isProcessing }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onFilesSelected(Array.from(event.target.files));
      // Reset input so same file can be selected again if needed
      event.target.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Explicitly type f as File because Array.from on FileList might infer unknown[]
      const audioFiles = Array.from(e.dataTransfer.files).filter((f: File) => f.type.startsWith('audio/'));
      if (audioFiles.length > 0) {
        onFilesSelected(audioFiles);
      }
    }
  };

  return (
    <div 
      className={`relative group border-2 border-dashed rounded-2xl p-8 transition-all duration-200 ease-in-out text-center ${
        isProcessing 
          ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-70' 
          : 'border-indigo-200 bg-indigo-50/50 hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer'
      }`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => !isProcessing && fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="audio/*"
        multiple
        disabled={isProcessing}
      />
      
      <div className="flex flex-col items-center justify-center gap-3">
        <div className={`p-4 rounded-full transition-transform duration-300 ${isProcessing ? 'bg-slate-200' : 'bg-white shadow-sm group-hover:scale-110'}`}>
          {isProcessing ? (
             <div className="animate-spin h-8 w-8 border-4 border-slate-400 border-t-transparent rounded-full" />
          ) : (
            <UploadCloud className="w-8 h-8 text-indigo-600" />
          )}
        </div>
        
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            {isProcessing ? 'Analyzing recordings...' : 'Upload Call Recordings'}
          </h3>
          <p className="text-sm text-slate-500 max-w-xs mx-auto">
            {isProcessing 
              ? 'Please wait while Gemini analyzes the conversation details.' 
              : 'Drag and drop MP3 files here, or click to browse.'}
          </p>
        </div>

        {!isProcessing && (
          <div className="flex gap-2 mt-2">
             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
               <Music className="w-3 h-3 mr-1" />
               MP3 / WAV
             </span>
          </div>
        )}
      </div>
    </div>
  );
};