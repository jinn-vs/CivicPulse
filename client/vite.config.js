// FILE:    civic_pulse/client/vite.config.js
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: Vite build/dev config for the React app (runs on port 5173)

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
