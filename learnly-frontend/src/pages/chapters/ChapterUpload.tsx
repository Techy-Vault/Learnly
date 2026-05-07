import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { 
  UploadCloud, 
  Sparkles, 
  BookOpen, 
  Headphones, 
  ChevronRight, 
  CheckCircle2, 
  X,
  FileText,
  Mic2,
  Globe
} from 'lucide-react';
import { chaptersApi } from '../../api/chapters.api';
import { useAuthStore } from '../../store/authStore';
import { INDIAN_LANGUAGES } from '../../utils/helpers';

const SUBJECTS = [
  "Science", "Mathematics", "Social Science", "English", 
  "Hindi", "History", "Geography", "Biology", "Chemistry", "Physics"
];

export const ChapterUpload: React.FC = () => {
  const navigate = useNavigate();
  const { student } = useAuthStore();
  const [files, setFiles] = useState<File[]>([]);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [title, setTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles]);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
      'application/pdf': ['.pdf']
    }
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError("Please select at least one image of your chapter.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const result = await chaptersApi.upload(files, subject, title || "Untitled Chapter", student?.preferred_language || 'en');
      navigate(`/chapters/processing/${result.chapter_id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-12"
      >
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pale border border-green/10 text-green text-[12px] font-bold uppercase tracking-widest mb-4">
            <Sparkles size={14} className="animate-pulse" />
            AI Audio Studio
          </div>
          <h1 className="text-4xl md:text-5xl font-bold font-display italic text-near-black">
            Create Your <span className="text-green">Audiobook.</span>
          </h1>
          <p className="text-muted text-lg max-w-md mx-auto leading-relaxed">
            Upload textbook pages, and Lumi will transform them into an immersive, narrated experience.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Chapter Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Introduction to Photosynthesis"
            className="w-full p-4 rounded-xl border-2 bg-white outline-none transition-all focus:border-green"
            style={{ borderColor: 'var(--border)' }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full p-4 rounded-xl border-2 bg-white outline-none transition-all focus:border-green"
              style={{ borderColor: 'var(--border)' }}
            >
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Language
            </label>
            <div className="w-full p-4 rounded-xl border-2 bg-pale flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
              <Globe className="w-5 h-5 text-green" />
              <span className="font-medium text-near-black">
                {INDIAN_LANGUAGES.find(l => l.code === student?.preferred_language)?.name || 'English'}
              </span>
              <span className="text-[10px] ml-auto px-2.5 py-1 bg-white rounded-lg border border-green/10 font-bold uppercase tracking-wider text-green">
                Auto-Selected
              </span>
            </div>
          </div>
        </div>

        <div
          {...getRootProps()}
          className={`relative p-16 border-2 border-dashed rounded-[2.5rem] transition-all cursor-pointer flex flex-col items-center justify-center text-center group
            ${isDragActive 
              ? 'border-green bg-pale scale-[0.99] ring-8 ring-green/5' 
              : 'border-border hover:border-green/50 hover:bg-white hover:shadow-xl hover:-translate-y-1'
            }`}
        >
          <input {...getInputProps()} />
          <div className="w-20 h-20 rounded-[2rem] bg-pale flex items-center justify-center mb-6 text-green group-hover:scale-110 transition-transform">
            <UploadCloud size={32} />
          </div>
          <h3 className="text-xl font-bold text-near-black mb-2">
            {isDragActive ? "Drop the pages here" : "Upload Textbook Pages"}
          </h3>
          <p className="text-muted max-w-xs leading-relaxed">
            Drag and drop your photos or PDFs here to start the magic.
          </p>
          <div className="mt-6 flex gap-3">
            {['JPG', 'PNG', 'PDF', 'WebP'].map(ext => (
              <span key={ext} className="px-3 py-1 bg-white border border-border rounded-lg text-[10px] font-bold text-muted uppercase tracking-wider">{ext}</span>
            ))}
          </div>
        </div>

        {/* File Preview */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
            >
              {files.map((file, index) => (
                <motion.div
                  key={index}
                  layout
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative group aspect-square rounded-xl overflow-hidden border bg-white"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute top-1 right-1 p-1 bg-white/80 backdrop-blur rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 rounded-xl bg-red-50 text-red-600 text-sm font-medium border border-red-100"
          >
            {error}
          </motion.div>
        )}

        <button
          onClick={handleUpload}
          disabled={isUploading || files.length === 0}
          className="w-full py-5 rounded-2xl font-bold text-lg text-white transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:hover:translate-y-0"
          style={{
            background: 'var(--green)',
            boxShadow: '0 8px 30px rgba(45,106,79,0.3)',
          }}
        >
          {isUploading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Uploading...</span>
            </div>
          ) : (
            "Start AI Processing"
          )}
        </button>
      </motion.div>
    </div>
  );
};
