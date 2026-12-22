import type { Meta, StoryObj } from '@storybook/react-vite';
import { Paper } from './Paper.js';
import { PaperToolbar } from './PaperToolbar.js';
import './styles.css';

const meta = {
  title: 'Paper/Toolbar',
  component: PaperToolbar,
  parameters: {
    layout: 'fullscreen',
    docs: { description: {
      component: 'Mount PaperToolbar inside Paper. Use labels to translate controls. The toolbar follows the active controller and exposes brush fields, drawing actions, zoom and keyboard-operable movement. Read-only mode retains navigation.',
    } },
  },
  render: args => (
    <div style={{height: '80vh', minHeight: 420}}>
      <Paper label="Toolbar example" fingerDrawing><PaperToolbar {...args}/></Paper>
    </div>
  ),
} satisfies Meta<typeof PaperToolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CustomLabels: Story = {
  args: { labels: { fit: 'Fit drawing', off: 'Plain paper', resetZoom: 'Actual size' } },
};
export const NavigationOnly: Story = {
  render: args => (
    <div style={{height: '60vh'}}>
      <Paper label="Read-only page" readOnly><PaperToolbar {...args}/></Paper>
    </div>
  ),
};
