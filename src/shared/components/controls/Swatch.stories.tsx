import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, dark, Held, onSurface } from '@/app/storybook/story.fixture';
import { Swatch } from '@dopamindlabs/writer-ui/Swatch';

const meta = {
  title: 'Drawing app/Controls/Swatch',
  component: Swatch,
  decorators: [onSurface],
  parameters: { ...about('Flat and square, with no shading that could change how a colour looks.') },
  args: { colour: '#a85c44', label: 'Rust', selected: false, onSelect: fn() },
} satisfies Meta<typeof Swatch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Row: Story = {
  render: () => (
    <Held start="#a85c44">{(chosen, set) => (
      <div role="group" aria-label="Colours" className="flex gap-3">
        {[['#a85c44', 'Rust'], ['#566a8c', 'Slate blue'], ['#5f7347', 'Moss'], ['transparent', 'Clear']].map(([colour, label]) => (
          <Swatch key={colour} colour={colour} label={label} selected={colour === chosen} onSelect={() => { set(colour); }} />
        ))}
      </div>
    )}</Held>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Moss' }));
    await expect(canvas.getByRole('button', { name: 'Moss' })).toHaveAttribute('aria-pressed', 'true');
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const White: Story = { args: { colour: '#ffffff', label: 'White', selected: true } };
export const Black: Story = { args: { colour: '#111111', label: 'Black', selected: true }, parameters: dark };
