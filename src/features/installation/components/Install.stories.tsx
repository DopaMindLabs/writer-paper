import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Install } from './Install';
import '@/app/styles/app.css';

const meta = {
  title: 'Sketchbook/Installation',
  component: Install,
  args: { status: 'ready', installed: false },
  parameters: {
    docs: { description: {
      component: 'The web edition shows installation and offline status in Pages. These examples simulate browser events without installing a worker. Open the production build over HTTPS to test the real install menu.',
    } },
  },
  decorators: [
    Story => <div className="studio" style={{height: 'auto', width: 'min(370px, 85vw)'}}><Story/></div>,
  ],
} satisfies Meta<typeof Install>;
export default meta;
type Story = StoryObj<typeof meta>;

export const BrowserPrompt: Story = {
  args: { prompt: fn(async () => undefined) },
  play: async ({canvas, userEvent, args}) => {
    await userEvent.click(canvas.getByRole('button', {name:'Install Writer Paper'}));
    await expect(args.prompt).toHaveBeenCalledOnce();
  },
};
export const ManualInstallation: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByText('How to install'));
    await expect(canvas.getByText(/On iPhone/)).toBeVisible();
  },
};
export const Preparing: Story = { args: {status:'preparing'} };
export const Installed: Story = { args: {installed:true} };
export const UpdateReady: Story = { args: {installed:true, status:'update'} };
export const Unavailable: Story = { args: {status:'unavailable'} };
