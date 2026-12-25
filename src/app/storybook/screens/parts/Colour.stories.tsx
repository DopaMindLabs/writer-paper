import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Colour',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PaletteLibrary: Story = {
  name: 'Palette library', args: { screen: 'f5-palette-library' },
  parameters: { docs: { description: { story: 'Favourites, own palettes and ready-made collections.' } } },
};
export const NewPalette: Story = {
  name: 'New palette', args: { screen: 'f6-new-palette' },
  parameters: { docs: { description: { story: 'Colours come from this drawing, recent colours, a picture, or one by one.' } } },
};
export const PaletteSheet: Story = {
  name: 'Colour sheet, phone', args: { screen: 's8-phone-colour-palettes', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'The four colour views in a sheet, open at Palettes. Tap a palette to use it. The star keeps it in Favourites.' } } },
};
