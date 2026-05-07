import React from 'react';
import { useLumiStore } from '../../store/lumiStore';
import { Download, Brain, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export const OfflineAiManager: React.FC = () => {
  const { localAIStatus, localAIProgress, downloadLocalModel, initLocalAI } = useLumiStore();

  const getStatusContent = () => {
    switch (localAIStatus) {
      case 'idle':
        return {
          icon: <Brain className="w-6 h-6 text-emerald-500" />,
          title: "Offline Brain Ready",
          description: "Download the local AI model (2.2GB) to chat with Lumi even without internet.",
          action: (
            <button
              onClick={downloadLocalModel}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
            >
              <Download className="w-5 h-5" />
              Download Model
            </button>
          )
        };
      case 'downloading':
        return {
          icon: <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />,
          title: "Downloading Lumi's Brain",
          description: "This might take a while depending on your connection. Keep this tab open.",
          progress: localAIProgress,
          action: null
        };
      case 'loading':
        return {
          icon: <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />,
          title: "Loading Engine",
          description: "Waking up Lumi's local brain...",
          action: null
        };
      case 'ready':
        return {
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />,
          title: "Lumi is Offline-Ready!",
          description: "The local model is downloaded and ready to use whenever you're offline.",
          action: (
            <div className="text-emerald-600 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Active
            </div>
          )
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-6 h-6 text-red-500" />,
          title: "Download Failed",
          description: "Something went wrong. Please check your storage and try again.",
          action: (
            <button
              onClick={downloadLocalModel}
              className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition-all"
            >
              <RefreshCw className="w-5 h-5" />
              Retry Download
            </button>
          )
        };
      default:
        return null;
    }
  };

  const content = getStatusContent();
  if (!content) return null;

  return (
    <div className="bg-white border-2 border-emerald-50 rounded-[2.5rem] p-8 relative overflow-hidden group shadow-sm hover:shadow-md transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 bg-emerald-50 rounded-[1.5rem] flex items-center justify-center flex-shrink-0">
            {content.icon}
          </div>
          <div>
            <h3 className="text-xl font-black text-emerald-900 tracking-tight">{content.title}</h3>
            <p className="text-emerald-900/60 font-medium leading-relaxed mt-1 max-w-md">
              {content.description}
            </p>
            {content.progress !== undefined && (
              <div className="mt-4 space-y-2">
                <div className="w-full h-3 bg-emerald-50 rounded-full overflow-hidden border border-emerald-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${content.progress}%` }}
                    className="h-full bg-emerald-500"
                  />
                </div>
                <p className="text-xs font-black text-emerald-600 uppercase tracking-widest">
                  {content.progress}% Downloaded
                </p>
              </div>
            )}
          </div>
        </div>
        {content.action}
      </div>

      {/* Decorative background element */}
      <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-emerald-50/50 rounded-full blur-3xl group-hover:bg-emerald-100/50 transition-colors" />
    </div>
  );
};
