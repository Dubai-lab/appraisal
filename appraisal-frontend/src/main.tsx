import React from 'react';
import ReactDOM from 'react-dom/client';
import { Providers } from './context/providers';
import { AppRoutes } from './routes/AppRoutes';
import './index.css';

// Find the root element
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found. Make sure index.html has a div with id="root"');
}

// Render the application
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <Providers>
      <AppRoutes />
    </Providers>
  </React.StrictMode>,
);
