export { allTools, standardTools, type ToolId } from '../workspace/tools';
export { starterNames, type StarterName } from '../workspace/starters';
export type { FocusPlan } from '../workspace/windows/FocusWindow';

export const modes = {
  eraser:['Hard edge','Soft edge','Whole strokes'],
  shapes:['Line','Rectangle','Ellipse','Arrow'],
  select:['Draw around','Rectangle','Ellipse','Similar colour'],
  fill:['Flat colour','Straight gradient','Round gradient'],
  annotate:['Arrow','Label','Number','Draw around','Box','Highlight','Scale bar'],
  transform:[],text:[],
};
export type OptionSet = keyof typeof modes;
