import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, waitFor, within } from 'storybook/test';
import { brush, drawStroke, makeFill, makeLayer, newCanvas, transform } from '@dopamindlabs/writer-paper/drawing';
import { DeviceContext } from '@/editor/useWorkspace';
import { firstCanvas, paintedWings } from '@/features/templates/data';
import { bird, cell, hills } from '@/app/storybook/samples.fixture';
import { gallery } from '@/app/storybook/gallery.fixture';
import { StoryPages, studio, notes } from '@/app/storybook/storyPages.fixture';

const meta = {
  title: 'Sketchbook/Drawing',
  parameters: {...studio,viewport:{options:{
    phone:{name:'Paper phone',styles:{width:'390px',height:'844px'},type:'mobile'},
    tablet:{name:'Paper tablet',styles:{width:'1194px',height:'834px'},type:'tablet'},
  }}},
  render: () => <StoryPages initial={[{...notes, title:'Untitled', paper:newCanvas({width:1040,height:700})}]}/>,
} satisfies Meta;
export default meta;
type Story = StoryObj;

export const Painting: Story = {};
const studyColour:Story['play']=async ({canvas,userEvent})=>{
  await userEvent.click(canvas.getByRole('button',{name:'Colour'}));
  const hex=canvas.getByLabelText('Hex');
  await fireEvent.change(hex,{target:{value:'#a85c44'}});
  await fireEvent.keyDown(hex,{key:'Enter'});
  await userEvent.click(canvas.getByRole('button',{name:'Close'}));
  canvas.getByRole('button',{name:'Colour'}).blur();
};
export const Canvas: Story = {
  play:studyColour,
  render:() => <StoryPages initial={[{...notes,title:'Pyramidal cell',paper:cell()}]}/>,
};
export const LockedLayer: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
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
    await expect(canvas.getByLabelText('Import')).toBeEnabled();
    await expect(canvas.getByRole('button',{name:'Another drawing'})).toBeVisible();
    await expect(canvas.getByLabelText('Drawing surface')).toBeVisible();
    await expect(canvas.queryByRole('group',{name:'Drawing tools'})).toBeNull();
  },
};

export const PhoneWelcome: Story = {
  ...Welcome,
  globals:{viewport:{value:'phone',isRotated:false}},
  decorators:[Story => <DeviceContext value="phone"><Story/></DeviceContext>],
};

// Each finished illustration has two editable sides and a fresh ink layer.
function completeButterfly(variation:number,title:string):Story {
  return {render:()=>{
    const paper=firstCanvas(variation);
    const right=makeLayer('Right wings',paintedWings(variation));
    transform(right,right.marks.map((_,i)=>i),{sx:-1,origin:{x:paper.width/2,y:0}});
    paper.frames[0].layers.unshift(right);
    return <StoryPages initial={[{...notes,title,paper}]}/>;
  }};
}

export const Butterfly=completeButterfly(0,'Sunset garden');
export const MoonlitButterfly=completeButterfly(1,'Moonlit garden');
export const PinkButterfly=completeButterfly(2,'Rose garden');

export const BlueButterfly:Story={
  ...Welcome,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Another drawing'}));
    await expect(canvas.getByText('Draw the other half')).toBeVisible();
  },
};

export const Brushes: Story = {
  render:Canvas.render,
  play:async context=>{
    await studyColour(context);
    const {canvas,userEvent}=context;
    const brush=canvas.getByRole('button',{name:'Brush'});
    await userEvent.click(brush);
    await userEvent.click(canvas.getByRole('button',{name:'Steady'}));
    await fireEvent.change(canvas.getByRole('slider',{name:'Steadiness'}),{target:{value:'60'}});
    await userEvent.click(canvas.getByRole('button',{name:'Watercolour'}));
    if (!canvas.queryByRole('dialog')) await userEvent.click(brush);
    const panel=within(canvas.getByRole('dialog'));
    await waitFor(()=>expect(panel.getByRole('button',{name:'Edit Watercolour'})).toBeVisible());
  },
};

export const ColourWheel: Story = {
  render:Brushes.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Colour'}));
    await waitFor(() => expect(canvas.getByRole('slider',{name:'Hue'})).toBeVisible());
  },
};

export const SketchingColour: Story = {
  render: Canvas.render,
  play: async ({ canvas, userEvent }) => {
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    await click('More');
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Layouts' }));
    await click('Sketching');
    await click('Use Sketching');
    await click('Colour');
    await expect(canvas.getByRole('slider', { name: 'Hue' })).toBeVisible();
  },
};

export const Settings: Story = {
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(await canvas.findByRole('menuitem',{name:'Settings'}));
    await waitFor(()=>expect(canvas.getByRole('heading',{name:'Settings'})).toBeVisible());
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
  globals:{viewport:{value:'tablet',isRotated:false}},
  render:Canvas.render,
  play:studyColour,
};

export const TabletWelcome:Story={...Welcome,decorators:Tablet.decorators,globals:Tablet.globals};

export const TabletZoomed:Story={
  ...TabletWelcome,
  play:async ({canvas})=>{
    const surface=canvas.getByLabelText('Drawing surface');
    const paper=surface.parentElement;
    if (!paper) throw new Error('Missing drawing page');
    const {left,top,width,height}=paper.getBoundingClientRect();
    for (let i=0;i<10;i++) {
      await fireEvent.wheel(surface,{ctrlKey:true,deltaY:-1,clientX:left+width/2,clientY:top+height/2});
      await new Promise(resolve=>requestAnimationFrame(resolve));
    }
    await waitFor(()=>expect(paper.getBoundingClientRect().width).toBeCloseTo(width*8,0));
    await expect(Math.abs(surface.clientWidth-surface.getBoundingClientRect().width)).toBeLessThan(1);
    await expect(canvas.getByText('Draw the other half')).toBeVisible();
  },
};

export const TabletQuickMenu:Story={
  ...Tablet,
  play:async context=>{
    await studyColour(context);
    const {canvas}=context;
    const surface=canvas.getByLabelText('Drawing surface');
    const box=surface.getBoundingClientRect();
    const point={pointerType:'pen',button:2,clientX:box.left+box.width*0.765,clientY:box.top+box.height*0.435};
    await fireEvent.pointerDown(surface,point);
    await fireEvent.pointerUp(surface,point);
    await waitFor(()=>expect(canvas.getByRole('group',{name:'Quick menu'})).toBeVisible());
  },
};

export const TabletLayers:Story={
  ...Tablet,
  play:async context=>{
    await studyColour(context);
    const {canvas,userEvent}=context;
    await userEvent.click(canvas.getByRole('button',{name:'Layers'}));
    await userEvent.click(canvas.getByRole('button',{name:'Wash'}));
    canvas.getByRole('button',{name:'Wash'}).blur();
    await expect(canvas.getByRole('slider',{name:'Opacity'})).toHaveValue('80');
  },
};
export const TabletBrushes:Story={...Tablet,play:Brushes.play};
export const Layers:Story={render:Canvas.render,play:TabletLayers.play};

export const Guides:Story={
  render:Canvas.render,
  play:async context=>{
    await studyColour(context);
    const {canvas,userEvent}=context;
    await userEvent.click(canvas.getByRole('button',{name:'Guides'}));
    await userEvent.click(canvas.getByRole('button',{name:'Dots'}));
    await fireEvent.change(canvas.getByRole('slider',{name:'Spacing'}),{target:{value:'7.5'}});
    await expect(canvas.getByRole('switch',{name:'Scale with the canvas'})).toBeEnabled();
  },
};
export const TabletGuides:Story={...Tablet,play:Guides.play};

export const Adjust:Story={
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Adjust'}));
    await waitFor(()=>expect(canvas.getByRole('button',{name:'Apply'})).toBeVisible());
  },
};

export const Gallery: Story = {
  loaders:[async ()=>({pages:await gallery()})],
  render:(_args,{loaded}) => <StoryPages initial={loaded.pages}/>,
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
  globals:{viewport:{value:'phone',isRotated:false}},
  render:() => <StoryPages initial={[{...notes,title:'Pyramidal cell',paper:cell(true)}]}/>,
  play:studyColour,
};
export const TabletGallery:Story={...Gallery,decorators:Tablet.decorators,globals:Tablet.globals};
export const PhoneGallery:Story={...Gallery,decorators:Phone.decorators,globals:Phone.globals};
export const PhoneEraser:Story={
  ...Phone,
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Eraser'}));
    await expect(canvas.getByRole('button',{name:'Whole strokes'})).toBeVisible();
    await expect(canvas.getByRole('group',{name:'Drawing tools'})).toBeVisible();
  },
};

export const More:Story={
  render:Canvas.render,
  play:async context=>{
    await studyColour(context);
    const {canvas,userEvent}=context;
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await waitFor(()=>expect(canvas.getByRole('menuitem',{name:'Settings'})).toBeVisible());
  },
};
export const TabletMore:Story={...Tablet,play:More.play};
export const PhoneMore:Story={...Phone,play:More.play};

export const Zoomed:Story={
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    const zoom=canvas.getByRole('button',{name:'Zoom in'});
    for (let i=0;i<6;i++) await userEvent.click(zoom);
    await expect(canvas.getByRole('button',{name:'381%, back to 100%'})).toBeVisible();
  },
};

export const SolidFill: Story = {
  render: () => {
    const paper = newCanvas({ width: 720, height: 480, paper: { style: 'dots' } });
    paper.frames[0].layers[0].marks.push(makeFill({ x: 360, y: 240 }, '#000000', { allLayers: true }));
    return <StoryPages initial={[{ ...notes, title: 'Solid fill', paper }]}/>;
  },
  play: async ({ canvas, userEvent }) => {
    const click = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    await click('Layers');
    await click('Hide Ink');
    await click('Show Ink');
    await click('Close');
    await expect(canvas.getByLabelText('Drawing surface')).toBeVisible();
  },
};

export const FilledInk: Story = {
  render: () => {
    const paper = newCanvas({ width: 720, height: 480 });
    const loop = Array.from({ length: 81 }, (_, i) => {
      const t = i * Math.PI / 40;
      return { x: 360 + 194 * Math.cos(t), y: 240 + 140 * Math.sin(t) + 32 * Math.sin(3*t) };
    });
    paper.frames[0].layers[0].marks.push(
      drawStroke(loop, brush('pen', { width: 14, colour: '#000000' })),
      makeFill({ x: 360, y: 240 }, '#2288dd'),
    );
    return <StoryPages initial={[{ ...notes, title: 'Filled ink', paper }]}/>;
  },
  play: async ({ canvas }) => {
    const surface = canvas.getByLabelText('Drawing surface');
    const { left, top, width, height } = surface.getBoundingClientRect();
    const pointer = { clientX: left + width / 4, clientY: top + height / 2 };
    await fireEvent.wheel(surface, { ...pointer, deltaY: -100 });
    const size = () => surface.getBoundingClientRect().width;
    await waitFor(() => expect(size()).toBeCloseTo(width * 1.25, 0));
    await fireEvent.wheel(surface, { ...pointer, deltaY: 100 });
    await waitFor(() => expect(size()).toBeCloseTo(width, 0));
  },
};

export const GalleryShortcut: Story = {
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Squiggle'}));
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(canvas.getByRole('dialog',{name:'gallery'})).toBeVisible());
  },
};

export const CanvasSize:Story={
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(canvas.getByRole('menuitem',{name:'Canvas size'}));
    await userEvent.click(canvas.getByText('Paper settings'));
    await userEvent.click(canvas.getByRole('button',{name:'Grid'}));
    await waitFor(()=>expect(canvas.getByRole('switch',{name:'Snap to the lines'})).toBeEnabled());
  },
};
export const SizeAndOpacity:Story={
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Size and opacity'}));
    await waitFor(()=>expect(canvas.getByRole('img',{name:'Stroke at this size and opacity'})).toBeVisible());
  },
};
export const TabletSize:Story={...Tablet,play:SizeAndOpacity.play};
export const PhoneSize:Story={...Phone,play:SizeAndOpacity.play};

export const SaveFailed:Story={
  render:()=> <StoryPages fail initial={[{...notes,title:'Pyramidal cell',paper:cell()}]}/>,
  play:async ({canvas,userEvent})=>{
    await userEvent.type(canvas.getByRole('textbox',{name:'Canvas title'}),'s');
    await userEvent.tab();
    await expect(await canvas.findByRole('alert')).toHaveTextContent("Couldn't save your last changes");
  },
};
export const TabletSaveFailed:Story={...SaveFailed,decorators:Tablet.decorators,globals:Tablet.globals};
export const PhoneSaveFailed:Story={...SaveFailed,decorators:Phone.decorators,globals:Phone.globals};

export const Minimal:Story={
  render:Canvas.render,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(canvas.getByRole('menuitem',{name:'Layouts'}));
    await userEvent.click(canvas.getByRole('button',{name:'Minimal'}));
    await userEvent.click(canvas.getByRole('button',{name:'Use Minimal'}));
    await expect(canvas.getByRole('button',{name:'Pen'})).toBeVisible();
  },
};
export const PaintingLayout:Story={
  render:()=> <StoryPages initial={[{...notes,title:'Hills at dusk',paper:hills()}]}/>,
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(canvas.getByRole('menuitem',{name:'Layouts'}));
    await userEvent.click(canvas.getByRole('button',{name:'Painting'}));
    await userEvent.click(canvas.getByRole('button',{name:'Use Painting'}));
    await expect(canvas.getByRole('button',{name:'Smudge'})).toBeVisible();
  },
};
export const TabletMinimal:Story={...Tablet,play:Minimal.play};
export const PhoneMinimal:Story={...Phone,play:Minimal.play};
export const MinimalPen:Story={
  ...Tablet,
  play:async context=>{
    await Minimal.play?.(context);
    await context.userEvent.click(context.canvas.getByRole('button',{name:'Pen'}));
    await waitFor(()=>expect(context.canvas.getByRole('button',{name:'Pencil'})).toBeVisible());
  },
};
export const MinimalMore:Story={
  ...Tablet,
  play:async context=>{
    await Minimal.play?.(context);
    await context.userEvent.click(context.canvas.getByRole('button',{name:'More'}));
    await waitFor(()=>expect(context.canvas.getByRole('button',{name:'Export'})).toBeVisible());
  },
};
export const Deleted:Story={
  ...Gallery,
  play:async context=>{
    const {canvas,userEvent}=context;
    await Gallery.play?.(context);
    await userEvent.click(canvas.getByRole('button',{name:'Select several'}));
    await userEvent.click(canvas.getByRole('button',{name:/Bird in flight/}));
    await userEvent.click(canvas.getByRole('button',{name:'Delete'}));
    await expect(await canvas.findByRole('status')).toHaveTextContent('deleted');
  },
};
