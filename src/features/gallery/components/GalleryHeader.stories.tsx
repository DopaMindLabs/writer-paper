import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Notice } from '@/shared/components/controls/Notice';
import { Held, onSurface } from '@/app/storybook/story.fixture';
import { GalleryHeader } from './GalleryHeader';

const meta = {
  title:'Drawing app/Gallery/Heading',component:GalleryHeader,decorators:[onSurface],
  parameters:{layout:'fullscreen',surface:{pad:false}},
  args:{title:'All canvases',count:3,selecting:false,sorted:false,onImport:fn(),onExpand:fn(),onClose:fn(),onCommand:fn(),onSelect:fn(),onSort:fn()},
  render:args=><Held start={args.selecting}>{(active,set)=>
    <GalleryHeader {...args} selecting={active} onSelect={()=>set(!active)}/>}</Held>,
} satisfies Meta<typeof GalleryHeader>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Gallery:Story={
  play:async ({canvas,userEvent,args})=>{
    const file=new File(['{}'],'Drawing.json',{type:'application/json'});
    await expect(canvas.getByRole('button', { name: 'Open Paper file' })).toHaveAttribute('title', 'Import JSON');
    const input = canvas.getByLabelText('Import JSON');
    await userEvent.upload(input,file);
    await userEvent.upload(input,file);
    await expect(args.onImport).toHaveBeenCalledTimes(2);
    await expect(args.onImport).toHaveBeenCalledWith(file);
    await userEvent.click(canvas.getByRole('button',{name:'Select several'}));
    await userEvent.click(canvas.getByRole('button',{name:'Duplicate'}));
    await expect(args.onCommand).toHaveBeenCalledWith('Duplicate');
    await userEvent.click(canvas.getByRole('button',{name:'Stop selecting'}));
  },
};
export const Phone:Story={
  globals:{viewport:{value:'mobile1',isRotated:false}},
  parameters:{surface:{touch:true,pad:false}},
  play:async ({canvas,userEvent,args})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Albums and tags'}));
    await expect(args.onExpand).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button',{name:'More'}));
    await userEvent.click(canvas.getByRole('button',{name:'Sort'}));
    await expect(args.onSort).toHaveBeenCalled();
  },
};
export const NoneSelected:Story={args:{selecting:true,count:0}};
export const Selected:Story={args:{selecting:true}};
export const Deleted:Story={args:{notice:<Notice message="“Mug, scanned” deleted" undo action={{label:'Undo',run:fn()}}/>}};
