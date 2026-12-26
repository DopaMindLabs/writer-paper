import {
  Ellipsis, Maximize2, Layers, Ruler, Share, SlidersHorizontal,
} from '@dopamindlabs/writer-ui/icons';

export type TopAction = 'guides' | 'adjust' | 'layers' | 'fullScreen' | 'export' | 'more';
export const actions = {
  guides: { icon: Ruler, label: 'Guides' },
  adjust: { icon: SlidersHorizontal, label: 'Adjust' },
  layers: { icon: Layers, label: 'Layers' },
  fullScreen: { icon: Maximize2, label: 'Full screen' },
  export: { icon: Share, label: 'Export' },
  more: { icon: Ellipsis, label: 'More' },
} as const;

/** The order stays the same on every device. Phones and short layouts move additional actions into More. */
export const topActions = {
  desktop: ['guides', 'adjust', 'layers', 'fullScreen', 'export', 'more'],
  tablet: ['guides', 'adjust', 'layers', 'fullScreen', 'export', 'more'],
  phone: ['guides', 'layers', 'more'],
} as const satisfies Record<string, readonly TopAction[]>;
