import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { cell } from '../samples.fixture';
import { about, onSurface } from '../story.fixture';
import { ExportWindow } from './ExportWindow';

const meta = {
  title: 'Drawing app/Windows/Export',
  component: ExportWindow,
  decorators: [onSurface],
  parameters: { ...about('Traced pictures are left out unless asked for. If saving fails, the window stays open and says what to do.'), surface: { className: 'float' } },
  args: { drawing: cell(), layer: 3, onExport: fn(() => Promise.resolve()), onClose: fn() },
} satisfies Meta<typeof ExportWindow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^PSD/ }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Clear background' }));
    await userEvent.click(canvas.getByRole('button', { name: 'This layer' }));
    await userEvent.click(canvas.getByRole('button', { name: '2×' }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Leave out traced pictures' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(args.onExport).toHaveBeenCalledWith({ format: 'psd', scale: 2, transparent: true, includeTraces: true, layers: [3] });
  },
};
export const SolidFormat: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^JPEG/ }));
    await expect(canvas.getByRole('switch', { name: 'Clear background' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
  },
};
export const Failed: Story = {
  args: { onExport: fn(() => Promise.reject(new Error('Simulated export error'))) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Nothing was lost');
  },
};
export const Selection: Story = {
  args:{selection:[0]},
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Selection'}));
    await expect(canvas.getByRole('img',{name:'Selection preview'})).toBeVisible();
  },
};
