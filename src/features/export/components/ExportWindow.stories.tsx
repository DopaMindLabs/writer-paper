import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { cell } from '@/app/storybook/samples.fixture';
import { about, onSurface } from '@/app/storybook/story.fixture';
import { ExportWindow } from './ExportWindow';

const meta = {
  title: 'Drawing app/Windows/Export',
  component: ExportWindow,
  decorators: [onSurface],
  parameters: { ...about('Traced pictures are left out unless asked for. If export fails, the window stays open and says what to do.'), surface: { className: 'float' } },
  args: { drawing: cell(), layer: 3, onExport: fn(() => Promise.resolve()), onClose: fn() },
} satisfies Meta<typeof ExportWindow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^PSD/ }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Clear background' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Chosen layers' }));
    await userEvent.click(canvas.getByRole('button', { name: '2×' }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Leave out traced pictures' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    await expect(args.onExport).toHaveBeenCalledWith({ format: 'psd', scale: 2, transparent: true, includeTraces: true, layers: [3] });
  },
};
export const SeveralLayers:Story={
  play:async ({canvas,userEvent,args})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Chosen layers'}));
    const rows=canvas.getAllByRole('checkbox');
    await userEvent.click(rows[0]);
    await userEvent.click(rows[1]);
    await userEvent.click(rows[3]);
    await userEvent.click(canvas.getByRole('button',{name:'Export'}));
    await expect(args.onExport).toHaveBeenCalledWith(expect.objectContaining({layers:[0,1]}));
  },
};
export const SolidFormat: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^JPEG/ }));
    await expect(canvas.getByRole('switch', { name: 'Clear background' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
  },
};
export const Failed: Story = {
  args: { onExport: fn(() => Promise.reject(new DOMException('Full','QuotaExceededError'))) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Not enough space to export');
    await userEvent.click(canvas.getByRole('button',{name:'Try again'}));
  },
};
export const Selection: Story = {
  args:{selection:[0]},
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Selection'}));
    await expect(canvas.getByRole('img',{name:'Selection preview'})).toBeVisible();
  },
};
export const Share:Story={
  args:{onShare:fn(()=>Promise.resolve())},
  play:async ({canvas,userEvent,args})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Share'}));
    await expect(args.onShare).toHaveBeenCalled();
  },
};
export const TabletPage: Story = {
  args: { page: true },
  parameters: { layout: 'fullscreen', surface: { touch: true, pad: false, className: 'h-dvh' } },
};
export const PhonePage: Story = {
  args: { page: true },
  parameters: { layout: 'fullscreen', surface: { phone: true, pad: false, className: 'h-dvh w-[390px] max-w-full' } },
};
