import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface WebcamPreviewProps {
  className?: string;
  isActive: boolean;
  onStreamReady?: (stream: MediaStream) => void;
}

export function WebcamPreview({ className = '', isActive, onStreamReady }: WebcamPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isActive]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      onStreamReady?.(mediaStream);
      setError(null);
    } catch (err) {
      console.error('Error accessing webcam:', err);
      setError('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl ${className}`}>
      <AnimatePresence mode="wait">
        {isActive && !error ? (
          <motion.video
            key="webcam"
            ref={videoRef}
            autoPlay
            playsInline
            muted
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full object-cover"
          />
        ) : (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex h-full w-full flex-col items-center justify-center space-y-4 text-neutral-500"
          >
            {error ? (
              <>
                <CameraOff className="h-12 w-12 text-red-500" />
                <p className="px-4 text-center text-sm">{error}</p>
              </>
            ) : (
              <>
                <Monitor className="h-12 w-12" />
                <p className="text-sm">Webcam is off</p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlays */}
      <div className="absolute bottom-4 left-4 flex items-center space-x-2">
        <div className={`h-2 w-2 rounded-full ${isActive ? 'animate-pulse bg-red-500' : 'bg-neutral-500'}`} />
        <span className="text-[10px] font-medium uppercase tracking-wider text-white/70">
          {isActive ? 'Live' : 'Preview'}
        </span>
      </div>
      
      <div className="absolute right-4 top-4">
        <div className="rounded-lg bg-black/40 p-2 backdrop-blur-md">
          <Camera className={`h-4 w-4 ${isActive ? 'text-green' : 'text-white/50'}`} />
        </div>
      </div>
    </div>
  );
}
