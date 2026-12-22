import type { Meta, StoryObj } from '@storybook/react-vite';
import { defaultBrushes } from '../brushes/index.js';
import { createDocument } from '../core/index.js';
import { Paper } from './Paper.js';
import { PaperToolbar } from './PaperToolbar.js';
import './styles.css';

const meta = {
  title: 'Paper/Handwriting',
  component: Paper,
  parameters: { layout: 'fullscreen' },
  args: { label: 'Sketchbook', fingerDrawing: true, theme: 'light', readOnly: false },
  argTypes: {
    theme: { control: 'select', options: ['light', 'dark', 'hc-light', 'hc-dark'] },
  },
  render: (props) => (
    <div style={{ height: '80vh', minHeight: 420 }}>
      <Paper {...props}><PaperToolbar /></Paper>
    </div>
  ),
} satisfies Meta<typeof Paper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Draw: Story = {};
export const HighContrast: Story = { args: { theme: 'hc-dark' } };
export const ReadOnly: Story = {
  args: {
    readOnly: true,
    initialDocument: {
      ...createDocument(),
      strokes: [{
        id: 'wave', order: 0, brush: 'pen', style: defaultBrushes.pen,
        points: Array.from({ length: 100 }, (_, i) => ({
          x: i * 2 - 100, y: Math.sin(i / 10) * 28,
        })),
      }],
    },
  },
};
