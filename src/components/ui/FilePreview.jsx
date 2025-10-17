import React, { useState, useEffect } from 'react';
import { Document, Page } from 'react-pdf';
import { pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const FilePreview = ({ file, url, fileName, onClose }) => {
  const [previewContent, setPreviewContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [showAllPages, setShowAllPages] = useState(false);
  const maxPreviewPages = 3;
  const largeDocumentThreshold = 20;

  useEffect(() => {
    generatePreview();
  }, [file, url]);

  const generatePreview = async () => {
    setLoading(true);
    setError(null);

    try {
      const fileType = file?.type || getFileTypeFromUrl(url);
      
      if (fileType.startsWith('image/')) {
        setPreviewContent({
          type: 'image',
          content: file ? URL.createObjectURL(file) : url
        });
      } else if (fileType === 'application/pdf') {
        setPreviewContent({
          type: 'pdf',
          content: file ? file : url,
          pages: maxPreviewPages
        });
      } else if (fileType.startsWith('text/')) {
        if (file) {
          const text = await file.text();
          setPreviewContent({
            type: 'text',
            content: text.slice(0, 1000) + (text.length > 1000 ? '...' : '')
          });
        } else {
          setPreviewContent({
            type: 'text',
            content: 'Text preview not available for uploaded files'
          });
        }
      } else {
        setPreviewContent({
          type: 'unsupported',
          content: fileType
        });
      }
    } catch (err) {
      console.error('Preview generation error:', err);
      setError('Failed to generate preview');
    } finally {
      setLoading(false);
    }
  };

  const getFileTypeFromUrl = (url) => {
    const extension = url?.split('.').pop()?.toLowerCase();
    const typeMap = {
      'pdf': 'application/pdf',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'txt': 'text/plain',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    return typeMap[extension] || 'application/octet-stream';
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    console.log('PDF loaded successfully, pages:', numPages);
    setNumPages(numPages);
  };

  const onDocumentLoadError = (error) => {
    console.error('Failed to load PDF:', error);
    setError('Failed to load PDF document. Please try downloading the file.');
  };

  const handleLoadAllPages = () => {
    setShowAllPages(true);
  };

  const getPagesToDisplay = () => {
    if (!numPages) return maxPreviewPages;
    return showAllPages ? numPages : Math.min(numPages, maxPreviewPages);
  };

  const renderPreviewContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-48 sm:h-96">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-cyan-500"></div>
          <span className="ml-2 text-sm sm:text-base text-gray-600">Loading preview...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-48 sm:h-96">
          <div className="text-center px-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
              </svg>
            </div>
            <p className="text-red-600 mb-2 text-sm sm:text-base">{error}</p>
            <p className="text-gray-500 text-xs sm:text-sm">You can still download the file to view it.</p>
          </div>
        </div>
      );
    }

    switch (previewContent?.type) {
      case 'image':
        return (
          <div className="flex justify-center">
            <img 
              src={previewContent.content} 
              alt="Preview" 
              className="max-w-full max-h-48 sm:max-h-96 object-contain rounded-lg shadow-md"
            />
          </div>
        );

      case 'pdf':
        const pagesToDisplay = getPagesToDisplay();
        const hasMorePages = numPages > maxPreviewPages;
        const isLargeDocument = numPages > largeDocumentThreshold;

        return (
          <div className="space-y-3 sm:space-y-4">
            {/* Warning for large documents */}
            {isLargeDocument && !showAllPages && (
              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 sm:p-4 flex items-start gap-3">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="text-yellow-800 text-xs sm:text-sm font-semibold">Large Document Warning</p>
                  <p className="text-yellow-700 text-xs sm:text-sm mt-1">
                    This PDF has {numPages} pages. Loading all pages may take some time and consume significant memory.
                  </p>
                </div>
              </div>
            )}

            <div className="pdf-container flex flex-col items-center">
              <Document
                file={previewContent.content}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="flex items-center justify-center h-32 sm:h-48">
                    <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-cyan-500"></div>
                    <span className="ml-2 text-sm sm:text-base text-gray-600">Loading PDF...</span>
                  </div>
                }
                error={
                  <div className="text-center py-6 sm:py-8 px-4">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
                      </svg>
                    </div>
                    <p className="text-red-600 text-sm sm:text-base">Failed to load PDF</p>
                    <p className="text-gray-500 text-xs sm:text-sm">Please download the file to view it</p>
                  </div>
                }
              >
                {numPages && Array.from(
                  new Array(pagesToDisplay),
                  (el, index) => (
                    <div key={`page_${index + 1}`} className="mb-3 sm:mb-4 border rounded-lg overflow-hidden shadow-sm">
                      <Page
                        pageNumber={index + 1}
                        width={Math.min(window.innerWidth > 640 ? 600 : window.innerWidth - 60, 600)}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                      <div className="bg-gray-50 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-600 text-center">
                        Page {index + 1} of {numPages}
                      </div>
                    </div>
                  ),
                )}
              </Document>
            </div>
            
            {/* Load All Pages Button */}
            {hasMorePages && !showAllPages && (
              <div className="flex justify-center">
                <button
                  onClick={handleLoadAllPages}
                  className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2.5 sm:py-3 px-6 sm:px-8 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Load All {numPages} Pages
                </button>
              </div>
            )}

            {/* Info message */}
            {!showAllPages && hasMorePages && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                <p className="text-blue-800 text-xs sm:text-sm">
                  <strong>Preview Limitation:</strong> Currently showing the first {maxPreviewPages} pages. 
                  This document has {numPages} pages total. Click the button above to load all pages.
                </p>
              </div>
            )}

            {/* Success message after loading all pages */}
            {showAllPages && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 flex items-start gap-3">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-green-800 text-xs sm:text-sm">
                  All {numPages} pages loaded successfully. Scroll down to view the complete document.
                </p>
              </div>
            )}
          </div>
        );

      case 'text':
        return (
          <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Text Preview</h3>
            <pre className="whitespace-pre-wrap text-xs sm:text-sm text-gray-700 font-mono overflow-x-auto">
              {previewContent.content}
            </pre>
          </div>
        );

      case 'unsupported':
        return (
          <div className="text-center py-6 sm:py-8 px-4">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <svg className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">Preview Not Available</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              File type: {previewContent.content}
            </p>
            <p className="text-xs sm:text-sm text-gray-500">
              Download the file to view its contents.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">File Preview</h2>
        <button
          onClick={onClose}
          className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
        <div className="mb-3 sm:mb-4">
          <p className="text-xs sm:text-sm text-gray-600">
            <strong>File:</strong> {fileName || 'Selected file'}
          </p>
        </div>
        
        {renderPreviewContent()}
      </div>
    </div>
  );
};

export default FilePreview;