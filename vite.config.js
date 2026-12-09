import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createContactHandler } from './server/contact.js';

export default defineConfig(({ mode }) => {
  // Read credentials on the server only. No VITE_ prefix or client definitions.
  const { EMAIL_USER, EMAIL_PASS, SMTP_HOST, SMTP_PORT } = loadEnv(mode, process.cwd(), '');
  const contact = createContactHandler({ env: { EMAIL_USER, EMAIL_PASS, SMTP_HOST, SMTP_PORT } });
  const configureContact = (server) => {
    server.middlewares.use('/api/contact', (req, res) => void contact(req, res));
  };
  return {
    plugins: [react(), { name: 'portfolio-contact', configureServer: configureContact, configurePreviewServer: configureContact }],
    build: { chunkSizeWarningLimit: 600 },
  };
});
