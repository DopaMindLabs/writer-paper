import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Layers and elements',
  component: Screen,
  parameters: asDrawn('Layers, reusable elements, colour changes and export.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Layers: Story = { name: 'G · Layers', args: { screen: 'g-layers' } };
export const LayersDrag: Story = { name: 'G2 · Dragging one into a group', args: { screen: 'g2-layers-dragging-one-into-a-group' } };
export const LayersSeveral: Story = { name: 'G3 · Several chosen', args: { screen: 'g3-layers-several-chosen' } };
export const SaveElement: Story = { name: 'Y1 · Save layers as an element', args: { screen: 'y1-save-layers-as-an-element' } };
export const Elements: Story = { name: 'Y2 · Elements beside the canvas', args: { screen: 'y2-elements-beside-the-canvas' } };
export const ElementsLibrary: Story = { name: 'Y3 · Elements library', args: { screen: 'y3-elements-library' } };
export const Adjust: Story = { name: 'H · Adjust colour', args: { screen: 'h-adjust-colour' } };
export const ExportLayers: Story = { name: 'Y4 · Export chosen layers', args: { screen: 'y4-export-chosen-layers' } };
export const Export: Story = { name: 'N · Export', args: { screen: 'n-export' } };
export const ExportFailed: Story = { name: 'N2 · Export, not enough space', args: { screen: 'n2-export-not-enough-space' } };
export const PhoneLayers: Story = { name: 'S43 · Phone, layers', args: { screen: 's43-phone-layers' } };
export const PhoneLayerMenu: Story = { name: 'S44 · Phone, menu of a layer', args: { screen: 's44-phone-menu-of-a-layer' } };
export const PhoneSaveElement: Story = { name: 'S45 · Phone, save as element', args: { screen: 's45-phone-save-as-element' } };
