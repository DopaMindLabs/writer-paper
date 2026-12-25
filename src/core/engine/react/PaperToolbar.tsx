import { usePaper } from './usePaper.js';
import { Controls } from './Controls.js';
import type { PaperToolbarProps } from './types.js';
export const PaperToolbar = ({ labels }: PaperToolbarProps) => {
  const api = usePaper();
  return api ? <Controls api={api} translations={labels} /> : null;
};
