// @ts-check
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

// https://astro.build/config
// SITE and BASE can be set at build time (defaults: https://ai-employee.nuumx.ai served at /, as on Vercel).
// Without them it builds for ai-employee.nuumx.ai (Vercel, custom domain) at the root.
const env = /** @type {any} */ (globalThis).process?.env ?? {};

export default defineConfig({
  site: env.SITE || 'https://ai-employee.nuumx.ai',
  base: env.BASE || '/',
  integrations: [
    icon({
      include: {
        'material-symbols': [
          'call-outline', 'call-end', 'chat-outline', 'close', 'database-outline', 'notifications-outline',
          'dialpad', 'done-all', 'mail-outline', 'mic-outline', 'mic-off-outline', 'search', 'sms-outline',
          'volume-up-outline', 'chevron-left', 'chevron-right', 'arrow-forward', 'play-arrow-rounded', 'pause-rounded', 'replay', 'location-on'
        ]
      }
    })
  ],
  build: { inlineStylesheets: 'auto' }
});
