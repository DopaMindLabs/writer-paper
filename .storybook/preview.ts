import type { Preview } from '@storybook/react-vite';
import '../src/index.css';
import './docs.css';

export default {
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    options: { storySort: { order: ['Guides', ['Start here', 'Drawing app', 'Foundations', 'Interactions'], 'Drawing app', ['Canvas', 'Controls', 'Bars', 'Panels', 'Windows', 'Gallery'], 'Primitives', 'Paper', 'Sketchbook'] } },
  },
  tags: ['autodocs'],
} satisfies Preview;
