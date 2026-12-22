import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { ThemeProvider } from '@/hooks/useTheme';
import { LanguageProvider } from '@/i18n';
import { SiteDataProvider } from '@/data/store';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
        <SiteDataProvider>
          <MotionConfig reducedMotion="user">
            <App />
          </MotionConfig>
        </SiteDataProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
