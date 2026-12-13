/*
  ENTRY POINT
  -----------
  This is the first file Vite loads (see the <script> tag in index.html).
  It finds the #root element and tells React to render <App /> inside it.

  StrictMode is a development helper: it runs extra checks and warns about
  common mistakes. It doesn't render anything visible and is removed in
  production builds.
*/
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
