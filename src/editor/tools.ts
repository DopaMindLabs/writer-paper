import { Brush, Eraser, Hand, Layers, Lasso, MessageSquare, PaintBucket, Shapes, Type } from 'lucide-react';

export const allTools = {
  brush:{label:'Brush',icon:Brush}, eraser:{label:'Eraser',icon:Eraser}, select:{label:'Select',icon:Lasso},
  shapes:{label:'Shapes',icon:Shapes}, fill:{label:'Fill',icon:PaintBucket}, text:{label:'Text',icon:Type},
  hand:{label:'Move canvas',icon:Hand}, annotate:{label:'Annotate',icon:MessageSquare}, layers:{label:'Layers',icon:Layers},
};
export type ToolId = keyof typeof allTools;
export const standardTools:ToolId[] = ['brush','eraser','select','shapes','fill','text'];

export const modes = {
  eraser:['Hard edge','Soft edge','Whole strokes'],
  shapes:['Line','Rectangle','Ellipse','Arrow'],
  select:['Draw around','Rectangle','Ellipse','Similar colour'],
  fill:['Flat colour','Straight gradient','Round gradient'],
  annotate:['Arrow','Label','Number','Draw around','Box','Highlight','Scale bar'],
  transform:[],text:[],
};
export const commands = {
  shapes:['Keep square','Fill inside','Draw with current brush'],
  fill:['Look at all layers'],
  transform:['Done','Duplicate','Cut','Delete','Resize','Flip across','Flip down','Crop canvas to this'],
  select:['Add to selection','Take from selection','Invert'],
  text:['Bold','Italic','Underline'], annotate:['Add picture'], eraser:[],
};
export type OptionSet = keyof typeof modes;
export const starterNames = ['Blank','Squiggle','Blot','Other half','Circles'] as const;
export type StarterName = typeof starterNames[number];
export type FocusPlan = {minutes:number; goal:string; tools:string[]; showTime:boolean; fadeLayers:boolean};
