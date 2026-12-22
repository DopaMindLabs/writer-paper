import type { Preview } from '@storybook/react-vite';
import '../src/index.css';

export default {
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    options: { storySort: { order: ['Guides', ['Start here', 'Foundations', 'Interactions'], 'Primitives', 'Paper', 'Sketchbook'] } },
  },
  tags: ['autodocs'],
} satisfies Preview;
