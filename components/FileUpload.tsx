import React, { useCallback } from 'react';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        onFilesSelected(files);
      }
    },
    [onFilesSelected]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      onFilesSelected(files);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="w-full h-56 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 hover:bg-white hover:border-[#A05CFF] transition-all duration-300 flex flex-col items-center justify-center p-6 cursor-pointer group"
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input
        type="file"
        id="fileInput"
        multiple
        accept="image/jpeg,image/png,image/jpg,application/pdf"
        className="hidden"
        onChange={handleFileInput}
      />
      <div className="bg-white p-4 rounded-full mb-4 shadow-md group-hover:scale-110 transition-transform duration-300 border border-gray-100">
         <div className="bg-purple-50 p-3 rounded-full">
            <Upload className="w-8 h-8 text-[#A05CFF]" />
         </div>
      </div>
      <h3 className="text-xl font-semibold text-[#2f2f2f] text-center">
        Upload <span className="text-[#A05CFF]">Bills, Receipts, Invoices</span> or Multi-Page PDFs
      </h3>
      <p className="text-sm text-[#494949] mt-2 opacity-60 text-center max-w-md">
        AI Detection Enabled: Checks for forged figures, date validity, and synthetic artifacts across all pages.
      </p>
    </div>
  );
};

export default FileUpload;