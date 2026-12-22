import type { Preview } from '@storybook/react-vite';
import '../src/index.css';

export default {
  parameters: { layout: 'centered', a11y: { test: 'error' } },
  tags: ['autodocs'],
} satisfies Preview;
