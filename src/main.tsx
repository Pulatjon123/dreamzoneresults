import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { ThemeProvider } from '@/hooks/useTheme';
import { SiteDataProvider } from '@/data/store';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <SiteDataProvider>
          <MotionConfig reducedMotion="user">
            <App />
          </MotionConfig>
        </SiteDataProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
