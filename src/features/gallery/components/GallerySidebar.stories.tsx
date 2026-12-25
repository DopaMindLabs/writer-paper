import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SearchFilters, type SearchFilter } from './SearchFilters';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { GallerySidebar } from './GallerySidebar';

const meta = {
  title: 'Drawing app/Gallery/Side list',
  component: GallerySidebar,
  decorators: [onSurface],
  parameters: { ...about('Search happens in this box. While there are words in it, filters take the place of albums and tags.'), surface: { className: 'float h-[720px]' } },
  args: {
    albums: [{ name: 'Thesis figures', count: 3 }, { name: 'Field sketches', count: 3 }],
    tags: [{ name: 'anatomy', count: 2 }, { name: 'field work', count: 3 }, { name: 'to finish', count: 3 }],
    canvases: 9, elements: 18, current: 'All canvases', query: '', onOpen: fn(), onQuery: fn(), onAction: fn(),
  },
  render: (args) => (
    <Held start={args.query}>{(query, setQuery) => (
      <Held<SearchFilter> start={{ colour: null, when: 'Any time', kind: 'Any' }}>{(filter, setFilter) => (
        <GallerySidebar {...args} query={query} onQuery={setQuery} filters={<SearchFilters value={filter} onChange={setFilter} />} />
      )}</Held>
    )}</Held>
  ),
} satisfies Meta<typeof GallerySidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^anatomy/ }));
    await expect(args.onOpen).toHaveBeenCalledWith('anatomy');
    for (const name of ['New canvas', 'New album', 'New tag', 'Preferences']) {
      await userEvent.click(canvas.getByRole('button', { name }));
      await expect(args.onAction).toHaveBeenLastCalledWith(name);
    }
  },
};
export const Searching: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Search' }), 'cell');
    const blue = canvas.getByRole('button', { name: 'Blue' });
    await userEvent.click(blue);
    await expect(blue).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(blue);
    await userEvent.click(canvas.getByRole('button', { name: 'This week' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Flipbook' }));
  },
};
export const Cleared: Story = {
  args: { query: 'cell' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(canvas.getByRole('heading', { name: /Albums/ })).toBeVisible();
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'float h-[720px]' } } };
