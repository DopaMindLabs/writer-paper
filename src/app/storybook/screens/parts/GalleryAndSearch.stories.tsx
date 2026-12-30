import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Gallery and search',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const GalleryHeader: Story = {
  name: 'Gallery heading', args: { screen: 'b-gallery', part: 'main > div:first-child' },
  parameters: { docs: { description: { story: 'Sort, import and choosing several.' } } },
};
export const SelectionHeader: Story = {
  name: 'Several canvases chosen', args: { screen: 'u2-tag-several-at-once', part: 'main > div:first-child' },
  parameters: { docs: { description: { story: 'Takes the place of the heading while canvases are chosen.' } } },
};
export const TagPicker: Story = {
  name: 'Tag picker', args: { screen: 'u2-tag-several-at-once', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'A dash shows a tag that only some of the chosen canvases have.' } } },
};
export const CanvasTags: Story = {
  name: 'Tags on a canvas', args: { screen: 'u3-tags-on-a-canvas', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'The same picker, opened from the More menu.' } } },
};
export const TagSheet: Story = {
  name: 'Tags sheet, phone', args: { screen: 's12-phone-tags', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'The same picker in a sheet.' } } },
};
export const TagPage: Story = {
  name: 'Canvases with one tag', args: { screen: 'u1-gallery-one-tag', part: 'main' },
  parameters: { docs: { description: { story: 'Chips narrow the list to canvases that also have another tag.' } } },
};
export const SearchStart: Story = {
  name: 'Search, before typing', args: { screen: 'w1-search-box-chosen', part: 'nav' },
  parameters: { docs: { description: { story: 'Recent searches, then colour, date and kind. No typing needed.' } } },
};
export const SearchCounts: Story = {
  name: 'Search, with results', args: { screen: 'w2-search-results-in-the-gallery', part: 'nav' },
  parameters: { docs: { description: { story: 'Counts say where the matches are.' } } },
};
export const SearchResults: Story = {
  name: 'Search results', args: { screen: 'w2-search-results-in-the-gallery', part: 'main' },
  parameters: { docs: { description: { story: 'Canvases first, then words inside drawings, elements and palettes.' } } },
};
export const SearchByLook: Story = {
  name: 'Search by look', args: { screen: 'w3-find-by-look-no-typing', part: 'main' },
  parameters: { docs: { description: { story: 'The heading says what was asked for.' } } },
};
export const SearchMisspelt: Story = {
  name: 'Search, misspelt', args: { screen: 'w5-search-misspelt', part: 'main' },
  parameters: { docs: { description: { story: 'Offers the closest match instead of an empty page.' } } },
};
export const SearchPhone: Story = {
  name: 'Search results, phone', args: { screen: 's15-phone-search', part: 'main' },
  parameters: { docs: { description: { story: 'One row for each result.' } } },
};
export const FindTool: Story = {
  name: 'Find a tool', args: { screen: 'w4-find-a-tool-inside-the-more-menu', part: 'section[role=dialog]' },
  parameters: { docs: { description: { story: 'Says where a tool lives, and can add it to a bar.' } } },
};
