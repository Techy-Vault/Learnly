// ══════════════════════════════════════════════════════════
// WHISPER WORKER  —  Sprint 3
// This worker runs the Whisper.cpp WASM engine.
// Note: Requires whisper.wasm and model.bin to be in /public/models
// ══════════════════════════════════════════════════════════

/* eslint-disable no-restricted-globals */

self.onmessage = async (e) => {
  const { type, audio } = e.data;

  switch (type) {
    case 'INIT':
      try {
        // Mock loading for demo purposes
        // In reality: await initWhisper('/models/whisper.wasm', '/models/tiny-en.bin')
        console.log('[WhisperWorker] Initializing offline engine...');
        setTimeout(() => {
          self.postMessage({ type: 'LOADED' });
        }, 1000);
      } catch (err: any) {
        self.postMessage({ type: 'ERROR', data: err.message });
      }
      break;

    case 'TRANSCRIBE':
      try {
        // Mock transcription logic
        // In reality: const text = await whisper.transcribe(audio)
        console.log('[WhisperWorker] Transcribing offline...');
        
        // Simulating processing time
        setTimeout(() => {
          self.postMessage({
            type: 'RESULT',
            data: {
              text: "[Offline Whisper Result: This is a simulated transcript]",
              is_final: true,
              confidence: 0.85
            }
          });
        }, 800);
      } catch (err: any) {
        self.postMessage({ type: 'ERROR', data: err.message });
      }
      break;

    default:
      break;
  }
};

export {};
