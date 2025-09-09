import { pdfjs } from 'react-pdf';

// Configure PDF.js worker for Vite
const configurePDFWorker = () => {
  if (typeof window !== 'undefined') {
    // For development and production
    pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
  }
};

export default configurePDFWorker;
