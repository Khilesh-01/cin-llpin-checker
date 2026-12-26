import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';

interface LocalFontSpec {
  family: string;
  filename: string;
  format: 'truetype' | 'opentype' | 'woff2';
  weight: string;
}

const LOCAL_PERSONAL_FONTS: LocalFontSpec[] = [
  {
    family: 'Bunch Blossoms',
    filename: 'BunchBlossomsPersonalUse-0nA4.ttf',
    format: 'truetype',
    weight: '400 900',
  },
  {
    family: 'Yosarosa Cursive Tattoo',
    filename: 'YosarosaCursiveTattoo-V49n6.otf',
    format: 'opentype',
    weight: '400 700',
  },
  {
    family: 'Bakula',
    filename: 'BakulaRegular-PVwMP.otf',
    format: 'opentype',
    weight: '400 700',
  },
  {
    family: 'Cyber Horizon',
    filename: 'CyberHorizon-ARAvL.ttf',
    format: 'truetype',
    weight: '400 700',
  },
];

/**
 * Injects `@font-face` rules ONLY for unmodified personal-use font files present
 * in the gitignored `public/fonts/local/` directory. Public clones without those
 * files emit zero broken `@font-face` URLs and fall back cleanly to open fonts.
 */
function conditionalLocalFontsPlugin(baseUrl: string): Plugin {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  return {
    name: 'conditional-local-fonts',
    transformIndexHtml() {
      const localDir = resolve(process.cwd(), 'public', 'fonts', 'local');
      const rules: string[] = [];
      const preloadTags = [];

      for (const spec of LOCAL_PERSONAL_FONTS) {
        const diskPath = resolve(localDir, spec.filename);
        if (!existsSync(diskPath)) continue;

        const href = `${normalizedBase}fonts/local/${spec.filename}`;
        rules.push(
          `@font-face {\n  font-family: '${spec.family}';\n  src: url('${href}') format('${spec.format}');\n  font-weight: ${spec.weight};\n  font-style: normal;\n  font-display: swap;\n}`,
        );
        preloadTags.push({
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            href,
            crossorigin: 'anonymous',
          },
          injectTo: 'head' as const,
        });
      }

      if (rules.length === 0) return [];

      return [
        ...preloadTags,
        {
          tag: 'style',
          attrs: { id: 'local-personal-fonts' },
          children: rules.join('\n'),
          injectTo: 'head' as const,
        },
      ];
    },
  };
}

const resolvedBase = process.env.VITE_BASE_PATH || './';

export default defineConfig({
  base: resolvedBase,
  plugins: [react(), tailwindcss(), conditionalLocalFontsPlugin(resolvedBase)],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts'],
    css: true,
  },
});
