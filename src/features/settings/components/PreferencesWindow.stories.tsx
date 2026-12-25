import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { standardTools } from '@/editor/tools';
import type { PaperPreferences } from '@/features/settings/data/preferences';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { PreferencesWindow } from './PreferencesWindow';

const standard: PaperPreferences = {
  paper: newCanvas().paper, opensWith: 'Last one used', penOnly: true, brushOutline: true, hand: 'Right',
  tools: standardTools, hideWhileDrawing: true,
  gestures: {
    'Two-finger tap': 'Undo', 'Three-finger tap': 'Redo', 'Touch and hold': 'Pick colour',
    'Pen double tap': 'Eraser', 'Pen button': 'Quick menu',
  },
};

const meta = {
  title: 'Drawing app/Windows/Preferences',
  component: PreferencesWindow,
  decorators: [onSurface],
  parameters: { ...about('Changes apply at once. The tool list has buttons for moving and removing, so nothing depends on dragging.'), surface: { className: 'float' } },
  args: { value: standard, onChange: fn(), onClose: fn() },
  render: (args) => (
    <Held start={args.value}>{(value, set) => (
      <PreferencesWindow {...args} value={value} onChange={(fields) => { set({ ...value, ...fields }); }} />
    )}</Held>
  ),
} satisfies Meta<typeof PreferencesWindow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Canvas: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('switch', { name: 'Snap to the lines' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Grid' }));
    await fireEvent.change(canvas.getByRole('slider', { name: 'Spacing' }), { target: { value: '5' } });
    await fireEvent.change(canvas.getByRole('slider', { name: 'Strength' }), { target: { value: '60' } });
    await userEvent.click(canvas.getByRole('button', { name: 'Blue lines' }));
    for (const control of canvas.getAllByRole('switch')) await userEvent.click(control);
    await userEvent.click(canvas.getByRole('button', { name: 'Nothing' }));
    await expect(canvas.getByRole('slider', { name: 'Spacing' })).toHaveAttribute('aria-valuetext', '5 mm');
    await expect(canvas.getByRole('switch', { name: 'Snap to the lines' })).toBeChecked();
  },
};
export const ButtonsAndMenus: Story = {
  args: { section: 'Buttons and menus' },
  play: async ({ canvas, userEvent }) => {
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    await click('Left');
    await click('Add Annotate');
    await expect(canvas.queryByRole('button', { name: 'Add Annotate' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Add Move canvas' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Add Layers' })).toBeNull();
    await click('Move Annotate earlier');
    await userEvent.click(canvas.getByRole('switch', { name: 'Hide while drawing' }));
    for (const name of ['Eraser', 'Select', 'Shapes', 'Fill', 'Text', 'Annotate']) await click(`Remove ${name}`);
    await expect(canvas.getByRole('button', { name: 'Remove Brush' })).toBeDisabled();
  },
};
export const PenAndTouch: Story = {
  args: { section: 'Pen and touch' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Pen button' }), 'Eraser');
    await expect(canvas.getByRole('combobox', { name: 'Pen button' })).toHaveValue('Eraser');
    for (const control of canvas.getAllByRole('switch')) await userEvent.click(control);
  },
};
export const Dark: Story = { args: { section: 'Pen and touch' }, parameters: { surface: { theme: 'dark', className: 'float' } } };
