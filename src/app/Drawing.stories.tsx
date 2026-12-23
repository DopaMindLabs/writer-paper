import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { DeviceContext } from '../editor/useWorkspace';
import { firstCanvas } from './firstCanvas';
import { bird, cell, hills } from '../workspace/samples.fixture';
import { StoryPages, studio, notes, study } from './storyPages';

const meta = {
  title: 'Sketchbook/Drawing',
  parameters: studio,
  render: () => <StoryPages initial={[{...notes, title:'Brush study', paper:newCanvas()}]}/>,
} satisfies Meta;
export default meta;
type Story = StoryObj;

export const Painting: Story = {};
export const Canvas: Story = {
  render:() => <StoryPages initial={[{...notes,title:'Pyramidal cell',paper:cell()}]}/>,
};
export const LockedLayer: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Layers'}));
    await userEvent.click(canvas.getByRole('button',{name:'New layer'}));
    await userEvent.click(canvas.getByRole('button',{name:'Lock layer'}));
    await userEvent.click(canvas.getByRole('button',{name:'Close'}));
    await expect(canvas.getByText(/unlocked layer/)).toBeVisible();
  },
};

export const Welcome: Story = {
  render:() => <StoryPages initial={[{...notes, title:'Butterfly', paper:firstCanvas(), welcome:true}]}/>,
  play:async ({canvas}) => {
    await expect(canvas.getByText('Draw the other half')).toBeVisible();
    await expect(canvas.getByLabelText('Drawing surface')).toBeVisible();
    await expect(canvas.queryByRole('group',{name:'Drawing tools'})).toBeNull();
  },
};

export const PhoneWelcome: Story = {
  ...Welcome,
  globals:{viewport:{value:'mobile1',isRotated:false}},
  decorators:[Story => <DeviceContext value="phone"><Story/></DeviceContext>],
};

export const Brushes: Story = {
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Brush'}));
    await waitFor(() => expect(canvas.getByRole('button',{name:'Graphite 2B'})).toBeVisible());
  },
};

export const ColourWheel: Story = {
  render:Brushes.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Colour'}));
    await waitFor(() => expect(canvas.getByRole('slider',{name:'Hue'})).toBeVisible());
  },
};

export const Preferences: Story = {
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(await canvas.findByRole('menuitem',{name:'Preferences'}));
    await expect(await canvas.findByRole('heading',{name:'Preferences'})).toBeVisible();
  },
};

export const UntimedFocus: Story = {
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(await canvas.findByRole('menuitem',{name:'Focus'}));
    await userEvent.click(await canvas.findByRole('button',{name:'Start'}));
    await expect(await canvas.findByRole('button',{name:'End focus'})).toBeVisible();
    await expect(canvas.queryByRole('progressbar',{name:'Time used'})).toBeNull();
  },
};

export const Tablet: Story = {
  decorators:[Story => <DeviceContext value="tablet"><Story/></DeviceContext>],
  globals:{viewport:{value:'tablet',isRotated:true}},
  render:()=> <StoryPages initial={[{...notes,title:'Wings',paper:firstCanvas()}]}/>,
  play:async ({canvas,userEvent})=>{
    await userEvent.selectOptions(canvas.getByLabelText('Brush preset'),'graphite');
    await userEvent.click(canvas.getByRole('button',{name:'Move canvas'}));
    await expect(canvas.getByRole('button',{name:'Move canvas'})).toHaveAttribute('aria-pressed','true');
    await userEvent.click(canvas.getByRole('button',{name:'Brush'}));
  },
};

export const Gallery: Story = {
  render:() => <StoryPages initial={[{...notes,title:'Study',paper:cell()},{...study,title:'Flying',paper:bird()}]}/>,
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Gallery'}));
    await waitFor(() => expect(canvas.getByRole('dialog',{name:'gallery'})).toBeVisible());
  },
};

export const Flipbook: Story = {
  render:() => <StoryPages initial={[{...notes,title:'Flying',paper:bird()}]}/>,
};

export const Phone: Story = {
  decorators:[Story => <DeviceContext value="phone"><Story/></DeviceContext>],
  globals:{viewport:{value:'mobile1',isRotated:false}},
  render:() => <StoryPages initial={[{...notes,title:'Hills',paper:hills()}]}/>,
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Eraser'}));
    await expect(canvas.getByRole('button',{name:'Whole strokes'})).toBeVisible();
  },
};

export const GalleryShortcut: Story = {
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Squiggle'}));
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(canvas.getByRole('dialog',{name:'gallery'})).toBeVisible());
  },
};
