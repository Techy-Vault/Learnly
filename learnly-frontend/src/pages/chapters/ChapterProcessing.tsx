import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { ProcessingStatus } from '../../types';
import { chaptersApi } from '../../api/chapters.api';

export function ChapterProcessing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<ProcessingStatus>('pending');

  useEffect(() => {
    if (!id) return;

    const timer = setInterval(async () => {
      try {
        const data = await chaptersApi.getStatus(id);
        setStatus(data.status);
        
        if (data.status === 'ready') {
          navigate(`/chapters/${id}`);
        }
      } catch {
        // Silent fail for now
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [id, navigate]);

  const steps = [
    { stage: 'pending', label: 'Queued for processing' },
    { stage: 'uploading', label: 'Reading textbook pages' },
    { stage: 'processing', label: 'Creating audiobook' },
    { stage: 'ready', label: 'Adding Lumi context' },
  ];

  const statusOrder: ProcessingStatus[] = ['pending', 'uploading', 'processing', 'ready'];
  const currentStepIdx = statusOrder.indexOf(status);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-6">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-near-black mb-8 text-center font-heading">
          Creating your audiobook...
        </h1>

        <div className="space-y-4">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.3 }}
              className="flex items-center gap-4"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  idx <= currentStepIdx
                    ? 'bg-green text-white'
                    : 'bg-border text-muted'
                }`}
              >
                {idx + 1}
              </div>
              <span className="text-body">{step.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="text-muted text-sm">Processing chapter {id}...</div>
    </div>
  );
}
