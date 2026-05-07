import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from './Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from './Logo';

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Show the install button if not dismissed in this session
      const isDismissed = sessionStorage.getItem('pwa-dismissed');
      if (!isDismissed) {
        setIsVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    // Show the prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('pwa-dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-24 left-6 right-6 md:left-auto md:right-6 md:w-96 z-[9998]"
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-border p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="flex gap-3">
              <div className="w-12 h-12 rounded-btn bg-green flex items-center justify-center shrink-0 shadow-inner overflow-hidden">
                <Logo variant="icon" className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-near-black">Install Learnly App</h3>
                <p className="text-xs text-body">Access your audiobooks and quizzes offline, faster than ever.</p>
              </div>
            </div>
            <button onClick={handleDismiss} className="p-1 hover:bg-black/5 rounded-full">
              <X className="h-5 w-5 text-neutral-400" />
            </button>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={handleInstall} className="flex-1 text-xs">
              <Download className="mr-2 h-4 w-4" /> Install Now
            </Button>
            <Button variant="secondary" onClick={handleDismiss} className="text-xs px-4">
              Later
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
