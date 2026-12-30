import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Screens/Gallery details and bin',
  component: Screen,
  parameters: asDrawn('Details beside the list, quick view over it, and the bin with its number of days.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const GalleryList: Story = { name: 'AA1 · Gallery as a list, details open', args: { screen: 'aa1-gallery-as-a-list-details-open' } };
export const QuickView: Story = { name: 'AA2 · Quick view of a canvas', args: { screen: 'aa2-quick-view-of-a-canvas' } };
export const GalleryDetails: Story = { name: 'AA5 · Gallery as pictures, details open', args: { screen: 'aa5-gallery-as-pictures-details-open' } };
export const ElementsList: Story = { name: 'AA3 · Elements as a list, details open', args: { screen: 'aa3-elements-as-a-list-details-open' } };
export const ElementView: Story = { name: 'AA4 · Quick view of an element', args: { screen: 'aa4-quick-view-of-an-element' } };
export const Bin: Story = { name: 'AA6 · Bin', args: { screen: 'aa6-bin' } };
export const BinEmpty: Story = { name: 'AA7 · Empty the bin, asks first', args: { screen: 'aa7-empty-the-bin-asks-first' } };
export const BinDays: Story = { name: 'AA8 · Settings, storage, days in the bin', args: { screen: 'aa8-settings-storage-days-in-the-bin' } };
export const TabletList: Story = { name: 'R40 · Tablet, gallery as a list, details open', args: { screen: 'r40-tablet-gallery-as-a-list-details-open' } };
export const TabletView: Story = { name: 'R41 · Tablet, quick view of a canvas', args: { screen: 'r41-tablet-quick-view-of-a-canvas' } };
export const TabletElementsList: Story = { name: 'R42 · Tablet, elements as a list, details open', args: { screen: 'r42-tablet-elements-as-a-list-details-open' } };
export const TabletElementView: Story = { name: 'R43 · Tablet, quick view of an element', args: { screen: 'r43-tablet-quick-view-of-an-element' } };
export const TabletListUpright: Story = { name: 'R44 · Tablet upright, details under the list', args: { screen: 'r44-tablet-upright-details-under-the-list' } };
export const TabletBin: Story = { name: 'R45 · Tablet, bin', args: { screen: 'r45-tablet-bin' } };
export const TabletBinDays: Story = { name: 'R46 · Tablet, settings, days in the bin', args: { screen: 'r46-tablet-settings-days-in-the-bin' } };
export const PhoneSide: Story = { name: 'S41 · Phone, albums, tags and bin', args: { screen: 's41-phone-albums-tags-and-bin' } };
export const PhoneList: Story = { name: 'S33 · Phone, gallery as a list', args: { screen: 's33-phone-gallery-as-a-list' } };
export const PhoneDetails: Story = { name: 'S34 · Phone, canvas details', args: { screen: 's34-phone-canvas-details' } };
export const PhoneView: Story = { name: 'S35 · Phone, quick view of a canvas', args: { screen: 's35-phone-quick-view-of-a-canvas' } };
export const PhoneElementsList: Story = { name: 'S36 · Phone, elements as a list', args: { screen: 's36-phone-elements-as-a-list' } };
export const PhoneElementDetails: Story = { name: 'S37 · Phone, element details', args: { screen: 's37-phone-element-details' } };
export const PhoneElementView: Story = { name: 'S38 · Phone, quick view of an element', args: { screen: 's38-phone-quick-view-of-an-element' } };
export const PhoneBin: Story = { name: 'S39 · Phone, bin', args: { screen: 's39-phone-bin' } };
export const PhoneBinDays: Story = { name: 'S40 · Phone, settings, days in the bin', args: { screen: 's40-phone-settings-days-in-the-bin' } };
