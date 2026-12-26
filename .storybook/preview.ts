import type { Preview } from '@storybook/react-vite';
import '@/app/styles/index.css';
import './docs.css';

export default {
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    options: { storySort: { order: [
      'Guides', ['Start here', 'Functional spec', 'Design guide', 'Drawing app', 'Foundations', 'Interactions'],
      'Screens', [
        'Canvas and tools', 'Gallery and search', 'Starting and paper', 'Brushes and colour', 'Layers and elements',
        'Trace and annotate', 'Flipbook', 'Focus', 'Buttons and layouts', 'Tablet', 'Phone', 'Later version',
      ],
      'Parts to build',
      'Drawing app', ['Canvas', 'Controls', 'Bars', 'Panels', 'Windows', 'Gallery'], 'Primitives', 'Paper', 'Sketchbook',
    ] } },
  },
  tags: ['autodocs'],
} satisfies Preview;
