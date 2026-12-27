import { RectangleHorizontal, RectangleVertical } from '@dopamindlabs/writer-ui/icons';
import { useState } from 'react';
import { newCanvas, type DrawingDocument, type Paper } from '@dopamindlabs/writer-paper/drawing';
import { GuidesPanel } from './GuidesPanel';
import { Action } from '@/shared/components/controls/Action';
import { Chips } from '@/shared/components/controls/Chips';
import { Choice } from '@/shared/components/controls/Choice';
import { Field } from '@/shared/components/controls/Field';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { PaperPicker } from '@/shared/components/controls/PaperPicker';
import { Swatch } from '@dopamindlabs/writer-ui/Swatch';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { Window } from '@/shared/components/controls/Window';
import { paperPattern } from '@/shared/utils/paperPattern';
import { canvasPresets, longestSide, toPixels, type CanvasPreset } from '@/features/canvas/data/canvasPresets';
import { CanvasSizes } from './CanvasSizes';

export interface NewCanvasWindowProps {
  paper?: Paper;
  onCreate: (drawing: DrawingDocument, kind: 'Drawing' | 'Flipbook') => void;
  /** Tablets and phones give it the whole screen. */
  page?: boolean;
  onClose: () => void;
}

const backgrounds = [
  ['#ffffff', 'White'], ['#fff9e8', 'Cream'], ['#e9ecef', 'Cool grey'], ['#111111', 'Black'], ['transparent', 'Clear'],
] as const;
const kinds = ['Drawing', 'Flipbook'] as const;

function preview(size: CanvasPreset, background: string, paper: Paper) {
  const previewScale = 100 / Math.max(size.width, size.height, 1);
  return <div className="grid h-32 place-items-center bg-[var(--desk)]" aria-hidden="true">
    <span className="outline outline-rule" style={{
      width: size.width * previewScale, height: size.height * previewScale,
      background:background==='transparent'?'var(--check)':background,
    }}>
      <span className="block size-full" style={paperPattern(paper.style,9)}/>
    </span>
  </div>;
}

export const NewCanvasWindow = ({ onCreate, onClose, paper, page }: NewCanvasWindowProps) => {
  const [size, resize] = useState<CanvasPreset>(paper ? {name:'',width:1200,height:900,unit:'px'} : canvasPresets[2]);
  const [dpi, setDpi] = useState(300);
  const [kind, choose] = useState<(typeof kinds)[number]>('Drawing');
  const [settings, change] = useState(paper ?? newCanvas().paper);
  const style = settings.style;
  const [background, fill] = useState<string>('#ffffff');
  const width = toPixels(size.width, size.unit, dpi);
  const height = toPixels(size.height, size.unit, dpi);
  const valid = [width, height].every((side) => side >= 1 && side <= longestSide) && dpi >= 1 && dpi <= 9600;
  const wide = size.width > size.height;
  const edit = (fields: Partial<CanvasPreset>) => { resize({ ...size, name: '', ...fields }); };
  const turn = () => { resize({ ...size, width: size.height, height: size.width }); };
  return (
    <Window title="New canvas" page={page} onClose={onClose} className="w-[820px] max-w-full"
      footer={<Action kind="primary" disabled={!valid} onClick={() => {
          onCreate(newCanvas({ width, height, dpi, background, paper: settings }), kind);
        }}>Create</Action>}>
      <div className="flex min-h-0 flex-1 overflow-auto max-md:flex-col">
        <CanvasSizes value={size.name} onChange={resize} />
        <div className={cn('flex min-w-0 flex-1 flex-col gap-5 px-4 py-4 sm:px-7 sm:py-6', page && 'mx-auto max-w-[696px]')}>
          <Chips label="Kind" options={kinds} value={kind} onChange={choose} />
          {preview(size,background,settings)}
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Width" type="number" min={1} value={size.width} className="w-20" onChange={(v) => { edit({ width: Number(v) }); }} />
            <Field label="Height" type="number" min={1} value={size.height} className="w-20" onChange={(v) => { edit({ height: Number(v) }); }} />
            <Choice label="Unit" options={['mm', 'px'] as const} value={size.unit} onChange={(unit) => { edit({ unit }); }} className="w-16" />
            <span className="ml-auto flex">
              <IconButton variant="tool" icon={RectangleVertical} label="Portrait" active={!wide} onClick={() => { if (wide) turn(); }} />
              <IconButton variant="tool" icon={RectangleHorizontal} label="Landscape" active={wide} onClick={() => { if (!wide) turn(); }} />
            </span>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Resolution" aria-label="Resolution (dpi)" type="number" min={1} unit="dpi" value={dpi} className="w-44" onChange={(v) => { setDpi(Number(v)); }} />
            <span className="caption pb-1.5" role="status">
              {valid ? `${width} × ${height} px` : `Use 1 to ${longestSide} px a side`}
            </span>
          </div>
          <div className="flex flex-wrap gap-7">
            <div><h3 className="caption mb-2">Paper</h3><PaperPicker value={style} onChange={value=>change({...settings,style:value})} className="w-52" /></div>
            <div><h3 className="caption mb-2">Colour</h3>
              <div role="group" aria-label="Canvas colour" className="flex gap-2">
                {backgrounds.map(([colour, name]) => (
                  <Swatch key={colour} colour={colour} label={name} selected={colour === background} onSelect={() => { fill(colour); }} />
                ))}
                <input aria-label="Custom paper colour" type="color" className="size-[var(--hit)] cursor-pointer"
                  value={background==='transparent'?'#ffffff':background} onChange={e=>fill(e.currentTarget.value)}/>
              </div>
            </div>
          </div>
          <details className="pb-4">
            <summary>Paper settings</summary>
            <GuidesPanel paper={settings} onPaper={change} dpi={dpi || 96} hidePicker/>
          </details>
        </div>
      </div>
    </Window>
  );
};
