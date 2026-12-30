import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Screens/Menu levels',
  component: Screen,
  parameters: asDrawn('What each layout keeps on screen, what a button opens and what waits in More.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Levels: Story = { name: 'O11 · Menu levels, computer and tablet', args: { screen: 'o11-menu-levels-computer-and-tablet' } };
export const LevelsPhone: Story = { name: 'O12 · Menu levels, phone', args: { screen: 'o12-menu-levels-phone' } };
export const MinimalMore: Story = { name: 'O13 · Minimal, More menu', args: { screen: 'o13-minimal-more-menu' } };
export const Sketching: Story = { name: 'O14 · Sketching layout in use', args: { screen: 'o14-sketching-layout-in-use' } };
export const SketchingMore: Story = { name: 'O15 · Sketching, More menu', args: { screen: 'o15-sketching-more-menu' } };
export const PaintingMore: Story = { name: 'O16 · Painting, More menu', args: { screen: 'o16-painting-more-menu' } };
export const Diagrams: Story = { name: 'O17 · Diagrams, Shapes open', args: { screen: 'o17-diagrams-shapes-open' } };
export const SketchingSize: Story = { name: 'O18 · Sketching, Brush open', args: { screen: 'o18-sketching-brush-open' } };
export const MinimalPicked: Story = { name: 'O19 · Minimal, Shapes picked from More', args: { screen: 'o19-minimal-shapes-picked-from-more' } };
export const ShapeSettings: Story = { name: 'O22 · Settings of each shape', args: { screen: 'o22-settings-of-each-shape' } };
export const PaintingBrush: Story = { name: 'O20 · Painting, Brush open', args: { screen: 'o20-painting-brush-open' } };
export const MinimalPen: Story = { name: 'O21 · Minimal, Pen open', args: { screen: 'o21-minimal-pen-open' } };
export const TabletSketchingMore: Story = { name: 'R35 · Tablet, Sketching, More menu', args: { screen: 'r35-tablet-sketching-more-menu' } };
export const TabletPaintingMore: Story = { name: 'R36 · Tablet, Painting, More menu', args: { screen: 'r36-tablet-painting-more-menu' } };
export const TabletDiagrams: Story = { name: 'R37 · Tablet, Diagrams, Shapes open', args: { screen: 'r37-tablet-diagrams-shapes-open' } };
export const PhoneMinimalMore: Story = { name: 'S26 · Phone, Minimal, More menu', args: { screen: 's26-phone-minimal-more-menu' } };
export const PhoneSketching: Story = { name: 'S27 · Phone, Sketching layout', args: { screen: 's27-phone-sketching-layout' } };
export const PhoneSketchingMore: Story = { name: 'S28 · Phone, Sketching, More menu', args: { screen: 's28-phone-sketching-more-menu' } };
export const PhonePainting: Story = { name: 'S29 · Phone, Painting layout', args: { screen: 's29-phone-painting-layout' } };
export const PhonePaintingMore: Story = { name: 'S30 · Phone, Painting, More menu', args: { screen: 's30-phone-painting-more-menu' } };
export const PhoneDiagrams: Story = { name: 'S31 · Phone, Diagrams layout', args: { screen: 's31-phone-diagrams-layout' } };
export const PhoneShapes: Story = { name: 'S42 · Phone, Diagrams, Shapes open', args: { screen: 's42-phone-diagrams-shapes-open' } };
export const PhoneTools: Story = { name: 'S32 · Phone, Diagrams, More tools open', args: { screen: 's32-phone-diagrams-more-tools-open' } };
export const InWriterMinimal: Story = { name: 'Q2 · Inside Writer, Minimal', args: { screen: 'q2-inside-writer-minimal' } };
export const InWriterMore: Story = { name: 'Q3 · Inside Writer, Minimal, More menu', args: { screen: 'q3-inside-writer-minimal-more-menu' } };
