import {
  Asterisk, Box, Ellipse, Globe, Pyramid, Ruler, Spline, SquareSquare, LineSquiggle,
} from '@dopamindlabs/writer-ui/icons';
import type { Paper } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { Menu } from '@/shared/components/controls/Menu';
import { PaperPicker } from '@/shared/components/controls/PaperPicker';
import { Swatch } from '@/shared/components/controls/Swatch';
import { Slider } from '@/shared/components/controls/Slider';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';

export interface GuidesPanelProps {
  paper: Paper;
  onPaper: (paper: Paper) => void;
  /** Leave out to show paper only, as phones do. */
  onGuide?: (guide: Guide) => void;
  current?:string;
  compact?:boolean;
  dpi?: number;
  hidePicker?: boolean;
  className?: string;
}

const lines = { Grey:'#89969e', Blue:'#537dad', Green:'#36836d', Red:'#b95548' };
const guides = [
  [
    { icon: Ruler, label: 'Straight ruler' }, { icon: Spline, label: 'Curved ruler' },
    { icon: LineSquiggle, label: 'French curve' }, { icon: Ellipse, label: 'Ellipse' },
  ],
  [
    { icon: SquareSquare, label: 'One-point perspective' }, { icon: Box, label: 'Two-point perspective' },
    { icon: Pyramid, label: 'Three-point perspective' }, { icon: Globe, label: 'Fisheye perspective' },
  ],
  [{ icon: Asterisk, label: 'Symmetry' }],
] as const;

export type Guide = typeof guides[number][number]['label'];

export const GuidesPanel = ({ paper, onPaper, onGuide, compact, current, dpi = 96, hidePicker, className }: GuidesPanelProps) => {
  const blank = paper.style === 'blank';
  const toMm = 25.4 / dpi;
  return (
    <div className={cn('bg-paper', className)}>
      <div className="flex flex-col gap-2 p-3">
        {!hidePicker && <PaperPicker value={paper.style} onChange={(style) => { onPaper({ ...paper, style }); }} />}
        <Slider label="Spacing" min={2} max={20} step={0.5} value={Math.round(paper.spacing * toMm * 2) / 2}
          format={(n) => `${n} mm`} disabled={blank} onChange={(mm) => { onPaper({ ...paper, spacing: mm / toMm }); }} />
        <Slider label="Strength" value={Math.round(paper.strength * 100)} format={(n) => `${n}%`} disabled={blank}
          onChange={(value) => { onPaper({ ...paper, strength: value / 100 }); }} />
        <SwitchRow label="Scale with the canvas" checked={paper.scale} disabled={blank}
          onChange={(scale) => { onPaper({ ...paper, scale }); }} />
        {!compact && <>
          <div role="group" aria-label="Line colour" className="flex justify-between gap-1">
            {Object.entries(lines).map(([name,colour])=>
              <Swatch key={name} label={name+' lines'} colour={colour} selected={paper.colour===colour}
                onSelect={()=>onPaper({...paper,colour})}/>)}
          </div>
          <SwitchRow label="Snap to the lines" checked={paper.snap} disabled={blank} onChange={snap => onPaper({...paper, snap})}/>
          <SwitchRow label="Show in exports" checked={paper.includeInExport} disabled={blank}
            onChange={includeInExport => onPaper({...paper, includeInExport})}/>
        </>}
      </div>
      {onGuide && <Menu label="Guides" groups={guides} current={current} onSelect={onGuide} className="border-t border-rule" />}
    </div>
  );
};
