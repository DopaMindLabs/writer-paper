import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Gallery and search',
  component: Screen,
  parameters: asDrawn('Search starts in the box on the left. Results take the place of the canvases beside it, never a pop-up.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = { name: 'B · Gallery', args: { screen: 'b-gallery' } };
export const GalleryTag: Story = { name: 'U1 · Gallery, one tag', args: { screen: 'u1-gallery-one-tag' } };
export const GallerySelect: Story = { name: 'U2 · Tag several at once', args: { screen: 'u2-tag-several-at-once' } };
export const GalleryDeleted: Story = { name: 'U4 · Canvas deleted, with a way back', args: { screen: 'u4-canvas-deleted-with-a-way-back' } };
export const SearchOpen: Story = { name: 'W1 · Search, box chosen', args: { screen: 'w1-search-box-chosen' } };
export const SearchResults: Story = { name: 'W2 · Search, results in the gallery', args: { screen: 'w2-search-results-in-the-gallery' } };
export const SearchLook: Story = { name: 'W3 · Find by look, no typing', args: { screen: 'w3-find-by-look-no-typing' } };
export const SearchClose: Story = { name: 'W5 · Search, misspelt', args: { screen: 'w5-search-misspelt' } };
export const SearchTools: Story = { name: 'W4 · Find a tool, inside the More menu', args: { screen: 'w4-find-a-tool-inside-the-more-menu' } };
export const Tags: Story = { name: 'U3 · Tags on a canvas', args: { screen: 'u3-tags-on-a-canvas' } };
