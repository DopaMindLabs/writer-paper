import { useState } from 'react';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import type { DrawingExport, DrawingFormat } from '@dopamindlabs/writer-paper/drawing/export';
import { cn } from '@/lib/utils';
import { Action } from '../controls/Action';
import { Chips } from '../controls/Chips';
import { Switch } from '../controls/Switch';
import { Window } from '../controls/Window';
import { DrawingImage } from '../DrawingImage';

export interface ExportWindowProps {
  drawing: DrawingDocument;
  /** The layer in use, for exporting it alone. */
  layer: number;
  frame?: number;
  selection?: number[];
  /** Rejects when the file could not be made, so the window can offer another try. */
  onExport: (settings: DrawingExport) => Promise<void>;
  onClose: () => void;
}

const formats = [
  ['paper', 'Paper file', 'Keeps layers'], ['png', 'PNG', 'Clear background'], ['jpeg', 'JPEG', 'Smaller picture'],
  ['svg', 'SVG', 'Embedded image'], ['psd', 'PSD', 'Layers for other apps'], ['tiff', 'TIFF', 'Layers, for print'],
  ['pdf', 'PDF', 'One or many pages'], ['bmp', 'BMP', 'No layers'],
] as const satisfies readonly (readonly [DrawingFormat, string, string])[];
const sizes = ['1×', '2×', '3×'] as const;
const parts = ['Whole drawing', 'This layer','Selection'] as const;

function target(part:typeof parts[number],layer:number,indices:number[]) {
  const only = part === 'This layer' ? layer : undefined;
  const chosen = part === 'Selection' ? {layer,indices} : undefined;
  return {only,chosen,options:indices.length ? parts : parts.slice(0,2)};
}

export const ExportWindow = ({ drawing, layer, frame = 0, selection = [], onExport, onClose }: ExportWindowProps) => {
  const [format, choose] = useState<DrawingFormat>('png');
  const [size, scaleTo] = useState<(typeof sizes)[number]>('1×');
  const [part, pick] = useState<(typeof parts)[number]>('Whole drawing');
  const [all, setAll] = useState(false);
  const [clear, setClear] = useState(false);
  const [withoutTraces, setTraces] = useState(true);
  const [state, report] = useState<'ready' | 'working' | 'failed'>('ready');
  const scale = Number(size[0]);
  const seeThrough = format === 'png' || format === 'psd' || format === 'tiff';
  const {only,chosen,options} = target(part,layer,selection);
  const save = () => {
    report('working');
    onExport({
      format, scale, ...(format === 'pdf' && all && !chosen ? {allFrames:true} : {}), transparent: seeThrough && clear, includeTraces: !withoutTraces,
      layers: only === undefined ? undefined : [only], selection:chosen,
    }).then(() => { report('ready'); }, () => { report('failed'); });
  };
  return (
    <Window title="Export" onClose={onClose} className="w-[760px] max-w-full"
      footer={<><Action onClick={onClose}>Cancel</Action>
        <Action kind="primary" disabled={state === 'working'} onClick={save}>{state === 'working' ? 'Saving…' : 'Save'}</Action></>}>
      <div className="flex min-h-0 flex-1 overflow-auto max-md:flex-col">
        <div role="group" aria-label="File type" className="w-[280px] flex-none max-md:grid max-md:w-full max-md:grid-cols-4 max-md:[&_span]:hidden border-r border-rule bg-paper-2 py-3">
          {formats.map(([id, name, note]) => (
            <button key={id} type="button" aria-pressed={id === format} onClick={() => { choose(id); }}
              className={cn('flex min-h-[var(--hit)] w-full items-center justify-between px-5 py-2.5 max-md:justify-center max-md:px-1', id === format && 'bg-ink text-paper')}>
              {name}<span className="text-xs">{note}</span>
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 px-4 py-4 sm:px-7 sm:py-6">
          <div className="grid h-[150px] place-items-center overflow-hidden border border-rule" style={{ background: 'var(--check)' }}>
            <DrawingImage drawing={drawing} frame={frame} width={222} layer={only} selection={chosen} label={`${part} preview`} className="h-[148px] w-[222px] object-contain" />
          </div>
          <Chips label="Include" options={options} value={part} onChange={pick} />
          {format === 'pdf' && !chosen && <Switch label="All frames" checked={all} onChange={setAll}/>}
          {format !== 'paper' && <Chips label="Size" options={sizes} value={size} onChange={scaleTo} />}
          {format !== 'paper' && <div>
            <Switch label="Clear background"  checked={seeThrough && clear} disabled={!seeThrough} onChange={setClear} />
            <Switch label="Leave out traced pictures" checked={withoutTraces} onChange={setTraces} />
          </div>}
          <p className="caption">{drawing.width * scale} × {drawing.height * scale} px</p>
          {state === 'failed' && <p role="alert">Could not save this file. Nothing was lost. Try again or choose another type.</p>}
        </div>
      </div>
    </Window>
  );
};
