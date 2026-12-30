import type { Preview } from '@storybook/react-vite';
import '@/app/styles/index.css';
import './docs.css';

export default {
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    options: { storySort: { order: [
      'Guides', ['Start here', 'Functional spec', 'Design guide', 'Drawing app', 'Interactions'],
      'Screens', [
        'Canvas and tools', 'Menu levels', 'Gallery and search', 'Gallery details and bin', 'Starting and paper', 'Brushes and colour', 'Layers and elements',
        'Trace and annotate', 'Flipbook', 'Focus', 'Buttons and layouts', 'Tablet', 'Phone', 'Later version',
      ],
      'Parts to build',
      'Drawing app', ['Controls', 'Bars', 'Panels', 'Windows', 'Pages', 'Gallery'], 'Primitives', 'Sketchbook',
    ] } },
  },
  tags: ['autodocs'],
} satisfies Preview;
