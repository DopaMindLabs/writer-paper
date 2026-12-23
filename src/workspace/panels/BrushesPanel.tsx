import { Magnet, Search, Shapes, Signature, Spline, X } from 'lucide-react';
import { useState } from 'react';
import { brush, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { Sections } from '../controls/Sections';
import { Switch } from '../controls/Switch';
import { Slider } from '../controls/Slider';
import { brushesIn, brushLabel, brushSets, type BrushSet } from '../brushCatalogue';
import { BrushTile } from './BrushTile';

export interface StrokeSettings {
  /** Tidy shapes stays off until chosen. Freehand input is kept as drawn. */
  mode: 'freehand' | 'steady' | 'tidy';
  steadiness: number;
  snapAngles: boolean;
}

export interface BrushesPanelProps {
  value: BrushPreset;
  onChange: (preset: BrushPreset) => void;
  onEdit: () => void;
  stroke: StrokeSettings;
  onStroke: (stroke: StrokeSettings) => void;
  saved?: BrushPreset[];
  /** One column with the sets across the top, for smaller screens. */
  narrow?: boolean;
  penOnly?: boolean;
  onPenOnly?: (value:boolean) => void;
  onClose?: () => void;
}

const modes = [
  ['freehand', Signature, 'Freehand'], ['steady', Spline, 'Steady'], ['tidy', Shapes, 'Tidy shapes'],
] as const;
const presets = new Map(brushSets.flatMap(brushesIn).map(([id]) => [id, brush(id)]));

function visibleBrushes(
  {value, saved}: {value: BrushPreset; saved: BrushPreset[]}, set: BrushSet | 'My brushes', query: string | null,
) {
  const matches = query
    ? [...presets.values(), ...saved].filter(({ name }) => brushLabel(name).toLowerCase().includes(query.trim().toLowerCase()))
    : set === 'My brushes' ? saved : brushesIn(set).flatMap(([id]) => presets.get(id) ?? []);
  return !query && set === 'Recent' && !matches.some(brush=>brush.name===value.name)
    ? [value,...matches] : matches;
}

export const BrushesPanel = ({ value, onChange, onEdit, stroke, onStroke, narrow, saved = [], penOnly, onPenOnly, onClose }: BrushesPanelProps) => {
  const [set, open] = useState<BrushSet | 'My brushes'>('Recent');
  const [query, search] = useState<string | null>(null);
  const shown = visibleBrushes({value, saved}, set, query);
  return (
    <div className={cn('flex h-full min-h-0 min-w-0 flex-1', narrow && 'flex-col')}>
      <Sections
        label="Brush sets"
        items={saved.length ? [...brushSets,'My brushes'] : brushSets}
        value={set}
        onChange={(next) => { search(null); open(next); }}
        across={narrow}
        className={narrow ? 'flex-none px-4 pt-3' : 'w-44 flex-none overflow-y-auto border-r border-rule'}
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center px-4 pt-2">
          {query === null
            ? <h3 className="title flex-1 text-[17px]">{set}</h3>
            : <input
                type="search" autoFocus aria-label="Search brushes" placeholder="Search brushes" value={query}
                onChange={(event) => { search(event.currentTarget.value); }}
                className="h-[var(--hit)] min-w-0 flex-1"
              />}
          <IconButton icon={Search} label="Find a brush" pressed={query !== null}
            onClick={() => { search(query === null ? '' : null); }} />
          {onClose && <IconButton icon={X} label="Close" onClick={onClose}/>}
        </div>
        <div className={cn('min-h-0 flex-1 overflow-y-auto', !narrow && 'grid grid-cols-3 content-start gap-2 p-4 pt-2')}>
          {shown.map((preset,i) => (
            <BrushTile key={i} preset={preset} row={narrow} selected={preset.name === value.name}
              onSelect={() => { onChange(preset); }} onEdit={onEdit} />
          ))}
          {!shown.length && <p className="caption col-span-3 p-4">No brush by that name. Try a shorter word.</p>}
        </div>
        {onPenOnly && <div className="border-t border-rule px-4"><Switch label="Draw with the pen only" checked={!!penOnly} onChange={onPenOnly}/></div>}
        <div role="group" aria-label="Stroke options" className="flex flex-none items-center gap-0.5 border-t border-rule px-4 py-2.5">
          {modes.map(([mode, icon, label]) => (
            <IconButton key={mode} icon={icon} label={label} pressed={stroke.mode === mode}
              onClick={() => { onStroke({ ...stroke, mode }); }} />
          ))}
          <span className="divider" />
          <span className="caption px-1.5" aria-hidden="true">Steadiness</span>
          <Slider bare label="Steadiness" value={stroke.steadiness} format={(n) => `${n}%`}
            disabled={stroke.mode !== 'steady'} className="mr-auto w-36 min-w-0 shrink"
            onChange={(steadiness) => { onStroke({ ...stroke, steadiness }); }} />
          <IconButton icon={Magnet} label="Snap angles" pressed={stroke.snapAngles}
            onClick={() => { onStroke({ ...stroke, snapAngles: !stroke.snapAngles }); }} />
        </div>
      </div>
    </div>
  );
};
