import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { GuidesPanel } from './GuidesPanel';

const meta = {
  title: 'Drawing app/Panels/Guides',
  component: GuidesPanel,
  decorators: [onSurface],
  parameters: { ...about('Paper, rulers, perspective and symmetry in one place. Spacing and strength rest while the paper is blank.'), surface: { className: 'w-72 border-l border-rule' } },
  args: { paper: newCanvas().paper, onPaper: fn(), onGuide: fn(), compact:true, dpi: 96 },
  render: (args) => (
    <Held start={args.paper}>{(paper, set) => <GuidesPanel {...args} paper={paper} onPaper={set} />}</Held>
  ),
} satisfies Meta<typeof GuidesPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Blank: Story = {};
export const Dots: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('slider', { name: 'Spacing' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Dots' }));
    const spacing = canvas.getByRole('slider', { name: 'Spacing' });
    await fireEvent.change(spacing, { target: { value: '7.5' } });
    await expect(spacing).toHaveAttribute('aria-valuetext', '7.5 mm');
    await fireEvent.change(canvas.getByRole('slider', { name: 'Strength' }), { target: { value: '70' } });
    for (const toggle of canvas.getAllByRole('switch')) await userEvent.click(toggle);
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Symmetry' }));
    await expect(args.onGuide).toHaveBeenCalledWith('Symmetry');
  },
};
export const Preferences:Story={args:{compact:false,onGuide:undefined}};
export const PaperOnly: Story = {
  args: { onGuide: undefined, dpi: undefined },
  parameters: { surface: { touch: true, className: 'w-[390px]' } },
};
