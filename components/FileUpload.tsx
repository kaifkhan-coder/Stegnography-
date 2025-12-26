
import React, { useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  label?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, label = "Upload Image" }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="relative group">
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept="image/png, image/jpeg"
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="w-full h-40 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center hover:border-blue-500 hover:bg-blue-500/5 transition-all group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 group-hover:text-blue-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="text-sm font-medium text-slate-400 group-hover:text-blue-300">{label}</span>
        <span className="text-xs text-slate-500 mt-1">PNG or JPG supported</span>
      </button>
    </div>
  );
};

export default FileUpload;
