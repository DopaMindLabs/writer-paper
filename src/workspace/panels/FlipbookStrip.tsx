import {
  Copy, Layers, Minus, Pause, Play, Plus, Repeat, SkipBack, SkipForward, Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  deleteFrame, duplicateFrame, frameAt, newFrame, type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import { cn } from '@/lib/utils';
import { IconButton } from '../controls/IconButton';
import { DrawingImage } from '../DrawingImage';

export interface FlipbookStripProps {
  drawing: DrawingDocument;
  frame: number;
  onFrame: (frame: number) => void;
  onEdit: (change: (draft: DrawingDocument) => void) => void;
  onion: boolean;
  onOnion: (onion: boolean) => void;
}

/** Pages in time. Playing stops on the page it has reached. */
export const FlipbookStrip = ({ drawing, frame, onFrame, onEdit, onion, onOnion }: FlipbookStripProps) => {
  // The page playing began on, or null while stopped.
  const [from, play] = useState<number | null>(null);
  const playing = from !== null;
  const last = drawing.frames.length - 1;
  useEffect(() => {
    if (from === null) return;
    const started = performance.now() - (from * 1000) / drawing.fps;
    const timer = setInterval(() => { onFrame(frameAt(drawing, performance.now() - started)); }, 1000 / drawing.fps);
    return () => { clearInterval(timer); };
  }, [from, drawing, onFrame]);
  const speed = (change: number) => {
    onEdit((draft) => { draft.fps = Math.min(30, Math.max(1, draft.fps + change)); });
  };
  return (
    <section aria-label="Flipbook" className="flex-none border-t border-rule bg-paper">
      <div className="flex items-center gap-0.5 border-b border-rule px-3 py-1.5">
        <IconButton icon={SkipBack} label="First page" onClick={() => { onFrame(0); }} />
        <IconButton icon={playing ? Pause : Play} label={playing ? 'Pause' : 'Play'} onClick={() => { play(playing ? null : frame); }} />
        <IconButton icon={SkipForward} label="Last page" onClick={() => { onFrame(last); }} />
        <IconButton icon={Repeat} label="Repeat" pressed={drawing.loop}
          onClick={() => { onEdit((draft) => { draft.loop = !draft.loop; }); }} />
        <span className="divider" />
        <IconButton icon={Minus} label="Slower" onClick={() => { speed(-1); }} />
        <span className="text-xs"><b className="font-medium">{drawing.fps}</b> per second</span>
        <IconButton icon={Plus} label="Faster" onClick={() => { speed(1); }} />
        <span className="flex-1" />
        <IconButton icon={Plus} label="New page" onClick={() => {
          onEdit((draft) => { draft.frames.splice(frame + 1, 0, newFrame()); });
          onFrame(frame + 1);
        }} />
        <IconButton icon={Copy} label="Copy page" onClick={() => {
          onEdit((draft) => { duplicateFrame(draft, frame); });
          onFrame(frame + 1);
        }} />
        <IconButton icon={Trash2} label="Delete page" disabled={!last} className="disabled:opacity-40" onClick={() => {
          onEdit((draft) => { deleteFrame(draft, frame); });
          onFrame(Math.max(0, frame - 1));
        }} />
        <span className="divider" />
        <IconButton icon={Layers} label="Show pages before and after" pressed={onion} onClick={() => { onOnion(!onion); }} />
      </div>
      <ol aria-label="Pages" className="flex gap-1.5 overflow-x-auto p-3">
        {drawing.frames.map((_, index) => (
          <li key={index} className="w-[72px] flex-none">
            <button type="button" aria-label={`Page ${index + 1}`} aria-current={index === frame || undefined}
              onClick={() => { play(null); onFrame(index); }} className="caption block w-full text-center">
              <span className={index === frame ? 'font-medium text-ink' : ''}>{index + 1}</span>
              <span className={cn('mt-1 block outline', index === frame ? 'outline-2 outline-ink' : 'outline-rule')}>
                <DrawingImage drawing={drawing} width={72} frame={index} />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
};
