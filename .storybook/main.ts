import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';
import { webIconDirectory } from '#web-icons';

const fonts = ['geist', 'source-serif-4', 'caveat'].map((family) => ({
  from: `../node_modules/@fontsource/${family}/files`, to: `/screens/fonts/${family}`,
}));

const config: StorybookConfig = {
  staticDirs: [
    webIconDirectory(),
    { from: '../src/app/storybook/screens/html', to: '/screens/html' },
    { from: '../src/app/storybook/screens/images', to: '/screens/images' },
    ...fonts,
  ],
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      resolve: {
        alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) },
      },
    }),
};

export default config;
