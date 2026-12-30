import { useState } from 'react';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import type { DrawingExport, DrawingFormat } from '@dopamindlabs/writer-paper/drawing/export';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { Action } from '@/shared/components/controls/Action';
import { Chips } from '@/shared/components/controls/Chips';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { Checkbox } from '@dopamindlabs/writer-ui/Checkbox';
import { WindowNotice } from '@/shared/components/controls/WindowNotice';
import { Window } from '@/shared/components/controls/Window';
import { DrawingImage } from '@/shared/components/DrawingImage';

type Send = (settings:DrawingExport)=>Promise<void>;
export interface ExportWindowProps {
  drawing: DrawingDocument;
  layer: number;
  frame?: number;
  selection?: number[];
  onExport: Send;
  onShare?: Send;
  page?: boolean;
  onClose: () => void;
}

const formats = [
  ['paper', 'Paper file', 'Keeps layers'], ['png', 'PNG', 'Clear background'], ['jpeg', 'JPEG', 'Smaller picture'],
  ['svg', 'SVG', 'Embedded image'], ['psd', 'PSD', 'Layers for other apps'], ['tiff', 'TIFF', 'Layers, for print'],
  ['pdf', 'PDF', 'One or many pages'], ['bmp', 'BMP', 'No layers'],
] as const satisfies readonly (readonly [DrawingFormat, string, string])[];
const sizes = ['1×', '2×', '3×'] as const;
const parts = ['Whole drawing', 'Chosen layers','Selection'] as const;

function useExport({drawing,layer,frame=0,selection=[],onExport,onShare}:ExportWindowProps) {
  const [format, choose] = useState<DrawingFormat>('png');
  const [size, scaleTo] = useState<(typeof sizes)[number]>('1×');
  const [part, pick] = useState<(typeof parts)[number]>('Whole drawing');
  const [indices,setIndices] = useState([layer]);
  const [all, setAll] = useState(false);
  const [clear, setClear] = useState(false);
  const [withoutTraces, setTraces] = useState(true);
  const [working, busy] = useState(false);
  const [error, report] = useState('');
  const scale = format==='paper'?1:Number(size[0]);
  const seeThrough = ['png','psd','tiff'].includes(format);
  const layers = part==='Chosen layers'?indices:undefined;
  const chosen = part==='Selection'?{layer,indices:selection}:undefined;
  const multi = format==='pdf' && part==='Whole drawing';
  const send = async (deliver:Send) => {
    busy(true);
    try {
      await deliver({ format,scale,...(multi && all ? {allFrames:true}:{}),transparent:seeThrough && clear,
        includeTraces:!withoutTraces,layers,selection:chosen });
      report('');
    } catch (reason) {
      report(reason instanceof DOMException && reason.name==='QuotaExceededError'
        ? 'Not enough space to export' : 'Could not export this file');
    } finally { busy(false); }
  };
  const footer=<>
    {error && <WindowNotice message={error}/>}
    {onShare && <Action disabled={working} onClick={()=>send(onShare)}>Share</Action>}
    <Action kind="primary" disabled={working} onClick={()=>send(onExport)}>{working?'Exporting…':error?'Try again':'Export'}</Action>
  </>;
  const options=selection.length?parts:parts.slice(0,2);
  return {format,choose,size,scaleTo,scale,part,pick,all,setAll,clear,setClear,withoutTraces,setTraces,seeThrough,
    layers,chosen,multi,footer,options,setIndices,frame,drawing};
}

function layerChoices({layers,frame,drawing,setIndices}:ReturnType<typeof useExport>) {
  if (!layers) return;
  return <div role="group" aria-label="Chosen layers" className="max-h-32 shrink-0 overflow-y-auto">
    {drawing.frames[frame].layers.map(({name},index)=>
      <label key={index} className="flex min-h-[var(--hit)] items-center gap-2">
        <Checkbox checked={layers.includes(index)} disabled={layers.length===1 && layers[0]===index}
          onChange={e=>setIndices(e.target.checked?[...layers,index]:layers.filter(i=>i!==index))}/>
        {name}
      </label>)}
  </div>;
}

export const ExportWindow = (props:ExportWindowProps) => {
  const settings=useExport(props);
  const {format,choose,size,scaleTo,scale,part,pick,all,setAll,clear,setClear,withoutTraces,setTraces,seeThrough,
    layers,chosen,multi,footer,options,frame,drawing}=settings;
  return (
    <Window title="Export" page={props.page} onClose={props.onClose} className="w-[760px] max-w-full" footer={footer}>
      <div className="flex min-h-0 flex-1 overflow-auto max-md:flex-col">
        <div role="group" aria-label="File type" className="page-list w-[280px] flex-none max-md:grid max-md:w-full max-md:grid-cols-4 max-md:[&_span]:hidden border-r border-rule bg-paper-2 py-3">
          {formats.map(([id, name, note]) => (
            <ButtonBase key={id} aria-pressed={id === format} onClick={() => choose(id)}
              className={cn('flex min-h-[var(--hit)] w-full items-center justify-between px-5 py-2.5 max-md:justify-center max-md:px-1', id === format && 'chosen-row')}>
              {name}<span className="text-xs">{note}</span>
            </ButtonBase>
          ))}
        </div>
        <div className={cn('flex min-w-0 flex-1 flex-col gap-4 px-4 py-4 sm:px-7 sm:py-6', props.page && 'mx-auto max-w-[696px]')}>
          <div className={cn('grid shrink-0 place-items-center overflow-hidden border border-rule', props.page ? 'h-[min(360px,38dvh)]' : 'h-[150px]')} style={{ background: 'var(--check)' }}>
            <DrawingImage drawing={drawing} frame={frame} width={props.page ? 500 : 222} layers={layers} selection={chosen} label={part+' preview'} className={cn('object-contain', props.page ? 'h-[min(336px,36dvh)] w-full' : 'h-[148px] w-[222px]')} />
          </div>
          <Chips label="Include" options={options} value={part} onChange={pick} />
          {layerChoices(settings)}
          {multi && <SwitchRow label="All frames" checked={all} onChange={setAll}/>}
          {format !== 'paper' && <Chips label="Size" options={sizes} value={size} onChange={scaleTo} />}
          {format !== 'paper' && <div>
            <SwitchRow label="Clear background" checked={seeThrough && clear} disabled={!seeThrough} onChange={setClear} />
            <SwitchRow label="Leave out traced pictures" checked={withoutTraces} onChange={setTraces} />
          </div>}
          <p className="caption">{drawing.width * scale} × {drawing.height * scale} px</p>
        </div>
      </div>
    </Window>
  );
};
