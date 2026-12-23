import { useState } from 'react';
import type { DrawingFormat } from '@dopamindlabs/writer-paper/drawing/export';
import { exportCanvas } from '../app/files';
import { Choices } from './Choices';
import { Toggle } from './Toggle';
import type { Workspace } from './useWorkspace';

const formats:Record<DrawingFormat,string>={
  png:'PNG image',jpeg:'JPEG photo',svg:'SVG',paper:'Paper file (JSON)',pdf:'PDF document',
  psd:'PSD layered image',tiff:'TIFF image',bmp:'BMP image',
};
export function ExportCanvas({w}:{w:Workspace}) {
  const [format,choose]=useState<DrawingFormat>('png');
  const [area,select]=useState('Canvas');
  const [size,scale]=useState('1×');
  const [transparent,clear]=useState(false);
  const [omit,hide]=useState(true);
  const [allFrames,all]=useState(false);
  const [busy,saving]=useState(false);
  const [failed,warn]=useState(false);
  async function save() {
    saving(true);
    try {
      await exportCanvas({...w.props.item,frame:w.frame},{format,scale:parseInt(size,10),transparent,
        allFrames:format==='pdf' && allFrames,includeTraces:!omit,
        layers:area==='This layer'?[w.active]:undefined,
        selection:area==='Selection'?{layer:w.active,indices:w.ids}:undefined});
      w.close();
    } catch { warn(true); saving(false); }
  }
  return <>
    <div className="choices">{(Object.keys(formats) as DrawingFormat[]).map(id=>
      <button key={id} aria-pressed={format===id} onClick={()=>choose(id)}>
        {formats[id]}{id==='svg' && <small>Embedded image</small>}
      </button>)}</div>
    <Choices name="Area" items={w.ids.length?['Canvas','This layer','Selection']:['Canvas','This layer']} value={area} set={select}/>
    <Choices name="Scale" items={['1×','2×','3×']} value={size} set={scale}/>
    <Toggle name="Clear background" on={transparent} set={clear}/>
    <Toggle name="Leave out traced pictures" on={omit} set={hide}/>
    {format==='pdf' && <Toggle name="All frames" on={allFrames} set={all}/>}
    {failed && <p role="alert">Could not save this file. Try another size or file type.</p>}
    <div className="choices">
      <button onClick={w.close}>Cancel</button>
      <button className="primary" disabled={busy} onClick={save}>Save</button>
    </div>
  </>;
}
