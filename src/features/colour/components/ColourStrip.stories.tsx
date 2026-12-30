import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { palettes } from '@dopamindlabs/writer-paper/drawing';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { ColourStrip } from './ColourStrip';

const meta = {
  title: 'Drawing app/Bars/Colour strip',
  component: ColourStrip,
  decorators: [onSurface],
  parameters: { ...about('A palette in one row. It can also sit beside the drawing as its own bar.') },
  args: { name: palettes[0].name, colours: palettes[0].colours, value: '#0072b2', onChange: fn(), className: 'w-72' },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <ColourStrip {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof ColourStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const swatch = canvas.getByRole('button', { name: '#e69f00', pressed: false });
    await expect(swatch).toHaveAttribute('title', '#e69f00');
    await userEvent.click(swatch);
    await expect(swatch).toHaveAttribute('aria-pressed', 'true');
    await expect(swatch).toHaveFocus();
    await expect(canvas.getByRole('button', { name: '#0072b2' })).toHaveAttribute('aria-pressed', 'false');
  },
};
