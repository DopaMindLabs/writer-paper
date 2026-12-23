import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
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
    await expect(canvas.getByRole('button',{name:'Brush'})).toHaveAttribute('aria-pressed','true');
  },
};

export const Tablet: Story = {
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
    await expect(canvas.getByRole('dialog',{name:'gallery'})).toBeVisible();
  },
};

export const Flipbook: Story = {
  render:() => <StoryPages initial={[{...notes,title:'Flying',paper:bird()}]}/>,
};

export const Phone: Story = {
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
    await expect(await canvas.findByRole('dialog',{name:'gallery'})).toBeVisible();
  },
};
