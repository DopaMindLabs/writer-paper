import { RectangleHorizontal, RectangleVertical } from 'lucide-react';
import { useState } from 'react';
import { newCanvas, type DrawingDocument, type Paper } from '@dopamindlabs/writer-paper/drawing';
import { Action } from '../controls/Action';
import { Chips } from '../controls/Chips';
import { Choice } from '../controls/Choice';
import { Field } from '../controls/Field';
import { IconButton } from '../controls/IconButton';
import { PaperPicker } from '../controls/PaperPicker';
import { Swatch } from '../controls/Swatch';
import { Window } from '../controls/Window';
import { paperPattern } from '../paperPattern';
import { canvasPresets, longestSide, toPixels, type CanvasPreset } from './canvasPresets';
import { CanvasSizes } from './CanvasSizes';

export interface NewCanvasWindowProps {
  paper?: Paper;
  onCreate: (drawing: DrawingDocument, kind: 'Drawing' | 'Flipbook') => void;
  onClose: () => void;
}

const backgrounds = [
  ['#ffffff', 'White'], ['#f7f3ea', 'Cream'], ['#e9ecef', 'Cool grey'], ['#161616', 'Black'], ['transparent', 'Clear'],
] as const;
const kinds = ['Drawing', 'Flipbook'] as const;

export const NewCanvasWindow = ({ onCreate, onClose, paper }: NewCanvasWindowProps) => {
  const [size, resize] = useState<CanvasPreset>(canvasPresets[2]);
  const [dpi, setDpi] = useState(300);
  const [kind, choose] = useState<(typeof kinds)[number]>('Drawing');
  const [style, rule] = useState<Paper['style']>(paper?.style ?? 'blank');
  const [background, fill] = useState<string>('#ffffff');
  const width = toPixels(size.width, size.unit, dpi);
  const height = toPixels(size.height, size.unit, dpi);
  const valid = [width, height].every((side) => side >= 1 && side <= longestSide) && dpi >= 1 && dpi <= 9600;
  const wide = size.width > size.height;
  const edit = (fields: Partial<CanvasPreset>) => { resize({ ...size, name: '', ...fields }); };
  const turn = () => { resize({ ...size, width: size.height, height: size.width }); };
  const previewScale = 100 / Math.max(size.width, size.height, 1);
  return (
    <Window title="New canvas" onClose={onClose} className="w-[820px] max-w-full"
      footer={<><Action onClick={onClose}>Cancel</Action>
        <Action kind="primary" disabled={!valid} onClick={() => {
          onCreate(newCanvas({ width, height, dpi, background, paper: { ...paper, style, spacing: paper ? paper.spacing*dpi/96 : (7.5*dpi)/25.4 } }), kind);
        }}>Create</Action></>}>
      <div className="flex min-h-0 flex-1 overflow-auto">
        <CanvasSizes value={size.name} onChange={resize} />
        <div className="flex min-w-0 flex-1 flex-col gap-5 px-7 py-6">
          <Chips label="Kind" options={kinds} value={kind} onChange={choose} />
          <div className="grid h-32 place-items-center bg-[var(--desk)]" aria-hidden="true">
            <span className="outline outline-rule" style={{
              width: size.width * previewScale, height: size.height * previewScale,
              background: background === 'transparent' ? 'var(--check)' : background, ...paperPattern(style, 9),
            }} />
          </div>
          <div className="flex items-end gap-4">
            <Field label="Width" type="number" min={1} value={size.width} className="w-20" onChange={(v) => { edit({ width: Number(v) }); }} />
            <Field label="Height" type="number" min={1} value={size.height} className="w-20" onChange={(v) => { edit({ height: Number(v) }); }} />
            <Choice label="Unit" options={['mm', 'px'] as const} value={size.unit} onChange={(unit) => { edit({ unit }); }} className="w-16" />
            <span className="ml-auto flex">
              <IconButton icon={RectangleVertical} label="Portrait" pressed={!wide} onClick={() => { if (wide) turn(); }} />
              <IconButton icon={RectangleHorizontal} label="Landscape" pressed={wide} onClick={() => { if (!wide) turn(); }} />
            </span>
          </div>
          <div className="flex items-end gap-4">
            <Field label="Resolution" type="number" min={1} unit="dpi" value={dpi} className="w-44" onChange={(v) => { setDpi(Number(v)); }} />
            <span className="caption pb-1.5" role="status">
              {valid ? `${width} × ${height} px` : `Use 1 to ${longestSide} px a side`}
            </span>
          </div>
          <div className="flex gap-7">
            <div><h3 className="caption mb-2">Paper</h3><PaperPicker value={style} onChange={rule} className="w-52" /></div>
            <div><h3 className="caption mb-2">Colour</h3>
              <div role="group" aria-label="Canvas colour" className="flex gap-2">
                {backgrounds.map(([colour, name]) => (
                  <Swatch key={colour} colour={colour} label={name} selected={colour === background} onSelect={() => { fill(colour); }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Window>
  );
};
