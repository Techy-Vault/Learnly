import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// ── CONSOLE SILENCER ──
// "Fix in such way that it never shows again"
const silentKeywords = [
  'SES Removing unpermitted intrinsics',
  'Download the React DevTools',
  '[WakeWordDetector]',
  'React Router Future Flag Warning',
  'lockdown-install.js'
];

const originalLog = console.log;
const originalWarn = console.warn;
const originalDebug = console.debug;

const shouldSilence = (args: any[]) => {
  const msg = args.join(' ');
  return silentKeywords.some(keyword => msg.includes(keyword));
};

console.log = (...args) => {
  if (shouldSilence(args)) return;
  originalLog(...args);
};

console.warn = (...args) => {
  if (shouldSilence(args)) return;
  originalWarn(...args);
};

console.debug = (...args) => {
  if (shouldSilence(args)) return;
  originalDebug(...args);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
