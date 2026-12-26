import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { bird } from '@/app/storybook/samples.fixture';
import { DrawingImage } from '@/shared/components/DrawingImage';
import { about, editing, Held, onSurface } from '@/app/storybook/story.fixture';
import { FlipbookStrip } from './FlipbookStrip';

const meta = {
  title: 'Drawing app/Panels/Flipbook',
  component: FlipbookStrip,
  decorators: [onSurface],
  parameters: { ...about('Frames in time, along the bottom. The layers button shows the frames before and after faintly on the canvas.'), layout: 'fullscreen', surface: { pad: false } },
  args: { drawing: bird(), frame: 0, onFrame: fn(), onEdit: fn(), onion: true, onOnion: fn() },
  render: (args) => (
    <Held start={args.drawing}>{(drawing, setDrawing) => (
      <Held start={args.frame}>{(frame, setFrame) => (
        <Held start={args.onion}>{(onion, setOnion) => <>
          <div className="grid place-items-center bg-[var(--desk)] p-6">
            <DrawingImage drawing={drawing} width={480} frame={frame} onion={onion} label={`Frame ${frame + 1}`} className="w-[480px]" />
          </div>
          <FlipbookStrip {...{ drawing, frame, onion }} onFrame={setFrame} onOnion={setOnion} onEdit={editing(drawing, setDrawing)} />
        </>}</Held>
      )}</Held>
    )}</Held>
  ),
} satisfies Meta<typeof FlipbookStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Editing: Story = {
  play: async ({ canvas, userEvent }) => {
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    await click('Duplicate frame');
    await click('New frame');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(10);
    await click('Delete frame');
    await click('Faster');
    await click('Slower');
    await click('Loop');
    await click('Show frames before and after');
    await click('Last frame');
    await expect(canvas.getByRole('button', { name: 'Frame 9' })).toHaveAttribute('aria-current', 'true');
    await click('First frame');
    await click('Frame 2');
  },
};
export const Playing: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    // A busy renderer may advance several frames before the next assertion.
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Frame 1' }))
      .not.toHaveAttribute('aria-current', 'true'), { timeout: 3000 });
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible();
  },
};
