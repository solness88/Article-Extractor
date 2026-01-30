import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';

const manifest = {
  manifest_version: 3,
  name: "Focus Reader Simple",
  version: "1.0",
  permissions: ["activeTab", "scripting", "sidePanel"],
  background: {
    service_worker: "src/background.ts",
    type: "module"
  },
  side_panel: {
    default_path: "index.html",
  },
  action: {
    default_title: "読み取り開始",
  },
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/content.ts"],
    },
  ],
};

export default defineConfig({
  plugins: [react(), crx({ manifest })],
});