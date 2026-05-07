import { useOfflineStore } from '../store/offlineStore';

export const initOfflineSync = () => {
  if (typeof window === 'undefined') return;

  const sync = () => {
    if (navigator.onLine) {
      console.log('🌐 Online! Triggering offline sync...');
      useOfflineStore.getState().syncMessages();
    }
  };

  window.addEventListener('online', sync);
  
  // Initial check
  if (navigator.onLine) {
    sync();
  }

  return () => window.removeEventListener('online', sync);
};
