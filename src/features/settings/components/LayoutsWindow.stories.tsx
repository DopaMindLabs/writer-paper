import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { onSurface } from '@/app/storybook/story.fixture';
import { LayoutsWindow } from './LayoutsWindow';

const meta = {
  title:'Drawing app/Windows/Layouts', component:LayoutsWindow, decorators:[onSurface],
  args:{current:'Standard',hand:'Right',onApply:fn(),onArrange:fn(),onClose:fn()},
  parameters:{surface:{className:'float w-[600px] max-w-full'}},
} satisfies Meta<typeof LayoutsWindow>;
export default meta;
type Story=StoryObj<typeof meta>;

export const Desktop:Story={
  play:async ({canvas,userEvent,args})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Left'}));
    await userEvent.click(canvas.getByRole('button',{name:'Minimal'}));
    await userEvent.click(canvas.getByRole('button',{name:'Use Minimal'}));
    await expect(args.onApply).toHaveBeenCalledWith('Minimal','Left');
  },
};
export const Phone:Story={parameters:{surface:{touch:true,className:'float w-[390px] max-w-full'}}};
