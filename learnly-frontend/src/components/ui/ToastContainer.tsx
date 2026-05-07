import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useToastStore, type ToastType } from '../../store/toastStore';

const TOAST_ICONS: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="h-5 w-5 text-green" />,
  error: <AlertCircle className="h-5 w-5 text-red-500" />,
  warning: <AlertTriangle className="h-5 w-5 text-amber" />,
  info: <Info className="h-5 w-5 text-near-black" />,
};

const TOAST_STYLES: Record<ToastType, string> = {
  success: 'bg-white border-l-4 border-green',
  error: 'bg-white border-l-4 border-red-500',
  warning: 'bg-white border-l-4 border-amber',
  info: 'bg-white border-l-4 border-border',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-center gap-3 min-w-[300px] max-w-md p-4 rounded-2xl border shadow-lg backdrop-blur-md ${TOAST_STYLES[toast.type]}`}
          >
            <div className="flex-shrink-0">{TOAST_ICONS[toast.type]}</div>
            <p className="flex-1 text-sm font-medium text-neutral-800">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 p-1 hover:bg-black/5 rounded-full transition-colors"
            >
              <X className="h-4 w-4 text-neutral-400" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
