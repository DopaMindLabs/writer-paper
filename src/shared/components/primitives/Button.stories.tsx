import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonKind, type ButtonSize } from '@dopamindlabs/writer-ui/Button';

const meta = {
  title: 'Primitives/Button',
  component: Button,
  parameters: { docs: { description: {
    component: 'Use a primary button for the main action. Use secondary for alternatives, ghost for quiet actions and bare inside custom toolbars. Require confirmation before deleting pages. Button defaults to type="button".',
  } } },
  args: { children: 'Open page' },
  argTypes: {
    kind: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'ghost', 'dangerous', 'bare'],
    },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'none'] },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { kind: 'primary', children: 'New page' } };
export const Secondary: Story = { args: { kind: 'secondary', children: 'Import JSON' } };
export const Ghost: Story = { args: { kind: 'ghost', children: 'Open page' } };
export const Dangerous: Story = { args: { kind: 'dangerous', children: 'Delete page' } };

export const Bare: Story = { args: { kind: 'bare', size: 'none', children: 'Cancel' } };

const kinds: ButtonKind[] = ['primary', 'secondary', 'ghost', 'dangerous', 'bare'];
const sizes: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'none'];

export const Matrix: Story = {
  render: () => (
    <table className="border-separate border-spacing-4">
      <thead>
        <tr>
          <th />
          {sizes.map((s) => (
            <th key={s} className="font-mono text-[10px] uppercase text-ink-3">
              {s}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {kinds.map((k) => (
          <tr key={k}>
            <th className="text-left font-mono text-[10px] uppercase text-ink-3">
              {k}
            </th>
            {sizes.map((s) => (
              <td key={s}>
                <Button kind={k} size={s}>
                  Save
                </Button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const Disabled: Story = {
  args: { kind: 'primary', disabled: true, children: 'Export' },
};
