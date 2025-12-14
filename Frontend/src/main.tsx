import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { STORAGE_KEYS } from './utils/constants';

// Initialize theme before React renders
const initTheme = () => {
  const theme = (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark') || 'dark';
  document.documentElement.classList.add(theme);
};

initTheme();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
