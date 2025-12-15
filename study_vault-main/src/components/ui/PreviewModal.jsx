import React from 'react';
import FilePreview from './FilePreview';

const PreviewModal = ({ isOpen, onClose, file, url, fileName }) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-4" onClick={handleBackdropClick}>
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-xs sm:max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <FilePreview 
            file={file}
            url={url}
            fileName={fileName}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
