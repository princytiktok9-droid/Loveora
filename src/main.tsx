import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Two-tier Google Maps Platform Demo Key quota & auth monitoring
const notifyGmpQuotaExceeded = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const win = window as Window & { gm_authFailure?: () => void };
const prevAuthFailure = win.gm_authFailure;
win.gm_authFailure = () => {
  notifyGmpQuotaExceeded();
  if (typeof prevAuthFailure === 'function') {
    prevAuthFailure();
  }
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const text = args.map((a) => String(a)).join(' ');
  if (
    text.includes('OverQuotaMapError') ||
    text.includes('QuotaExceededError') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('RESOURCE_EXHAUSTED')
  ) {
    notifyGmpQuotaExceeded();
  }
};

createRoot(document.getElementById('root')!).render(<App />);
