import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { DrawingImage } from '@/shared/components/DrawingImage';
import { Action } from '@/shared/components/controls/Action';

interface Props {
  readonly elements: readonly DrawingDocument[];
  readonly onPlace:(doc:DrawingDocument)=>void;
  readonly onSave:()=>void;
}

export const ElementsPanel = ({elements,onPlace,onSave}:Props) => (
  <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
    {elements.length ? <div className="grid grid-cols-2 gap-4">
      {elements.map((item,index)=><ButtonBase key={index} className="truncate text-left" onClick={()=>onPlace(item)}>
        <DrawingImage drawing={item} width={160} className="mb-1 aspect-square h-28 bg-paper-2 object-contain"/>
        {item.frames[0].layers[0].name}
      </ButtonBase>)}
    </div> : <p className="text-ink-2">Layers you save as elements will appear here.</p>}
    <Action disabled={elements.length>=256} onClick={onSave}>Save layer as element</Action>
  </div>
);
