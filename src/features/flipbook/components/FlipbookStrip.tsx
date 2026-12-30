import {
  Copy, Layers2, Minus, Pause, Play, Plus, Repeat, SkipBack, SkipForward, Trash,
} from '@dopamindlabs/writer-ui/icons';
import { useEffect, useEffectEvent, useState } from 'react';
import {
  deleteFrame, duplicateFrame, frameAt, newFrame, type DrawingDocument,
} from '@dopamindlabs/writer-paper/drawing';
import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { DrawingImage } from '@/shared/components/DrawingImage';

export interface FlipbookStripProps {
  drawing: DrawingDocument;
  frame: number;
  onPreview?: (frame: number) => void;
  onFrame: (frame: number) => void;
  onEdit: (change: (draft: DrawingDocument) => void) => void;
  onion: boolean;
  onOnion: (onion: boolean) => void;
}

/** Frames in time. Playing stops on the frame it has reached. */
export const FlipbookStrip = ({ drawing, frame, onFrame, onPreview, onEdit, onion, onOnion }: FlipbookStripProps) => {
  const {play,playing,last} = usePlayback({drawing,onFrame,onPreview});
  const speed = (change: number) => {
    onEdit((draft) => { draft.fps = Math.min(120, Math.max(1, draft.fps + change)); });
  };
  return (
    <section aria-label="Flipbook" className="flex-none border-t border-rule bg-paper">
      <div className="flex items-center gap-0.5 overflow-x-auto border-b border-rule px-3 py-1.5">
        <IconButton variant="tool" icon={SkipBack} label="First frame" onClick={() => { play(null); onFrame(0); }} />
        <IconButton variant="tool" icon={playing ? Pause : Play} label={playing ? 'Pause' : 'Play'} onClick={() => { if (playing) onFrame(frame); else onPreview?.(frame); play(playing ? null : frame); }} />
        <IconButton variant="tool" icon={SkipForward} label="Last frame" onClick={() => { play(null); onFrame(last); }} />
        <IconButton variant="tool" icon={Repeat} label="Loop" active={drawing.loop}
          onClick={() => { onEdit((draft) => { draft.loop = !draft.loop; }); }} />
        <span className="divider" />
        <IconButton variant="tool" icon={Minus} label="Slower" disabled={drawing.fps<=1} onClick={() => { speed(-1); }} />
        <span className="text-xs"><b className="font-medium">{drawing.fps}</b> per second</span>
        <IconButton variant="tool" icon={Plus} label="Faster" disabled={drawing.fps>=120} onClick={() => { speed(1); }} />
        <span className="flex-1" />
        <IconButton variant="tool" icon={Plus} label="New frame" disabled={last >= 999} onClick={() => {
          onEdit((draft) => { draft.frames.splice(frame + 1, 0, newFrame()); });
          play(null); onFrame(frame + 1);
        }} />
        <IconButton variant="tool" icon={Copy} label="Duplicate frame" disabled={last >= 999} onClick={() => {
          onEdit((draft) => { duplicateFrame(draft, frame); });
          play(null); onFrame(frame + 1);
        }} />
        <IconButton variant="tool" icon={Trash} label="Delete frame" disabled={!last} className="disabled:opacity-40" onClick={() => {
          onEdit((draft) => { deleteFrame(draft, frame); });
          play(null); onFrame(Math.max(0, frame - 1));
        }} />
        <span className="divider" />
        <IconButton variant="tool" icon={Layers2} label="Show frames before and after" active={onion} onClick={() => { onOnion(!onion); }} />
      </div>
      <ol aria-label="Frames" className="flex gap-1.5 overflow-x-auto p-3">
        {drawing.frames.map((_, index) => (
          <li key={index} className="w-[72px] flex-none">
            <ButtonBase aria-label={`Frame ${index + 1}`} aria-current={index === frame || undefined}
              onClick={() => { play(null); onFrame(index); }} className="caption block w-full text-center">
              <span className={index === frame ? 'font-medium text-ink' : ''}>{index + 1}</span>
              <span className={cn('mt-1 block outline', index === frame ? 'outline-2 outline-ink' : 'outline-rule')}>
                <DrawingImage drawing={drawing} width={72} frame={index} className="h-12 object-contain" />
              </span>
            </ButtonBase>
          </li>
        ))}
      </ol>
    </section>
  );
};

function usePlayback({drawing,onFrame,onPreview}: Pick<FlipbookStripProps,'drawing'|'onFrame'|'onPreview'>) {
  // The frame playing began on, or null while stopped.
  const [from, play] = useState<number | null>(null);
  const playing = from !== null;
  const last = drawing.frames.length - 1;
  const tick = useEffectEvent(onPreview ?? onFrame);
  const finish = useEffectEvent(onFrame);
  useEffect(() => {
    if (from === null) return;
    const started = performance.now() - (from * 1000) / drawing.fps;
    const timer = setInterval(() => {
      const elapsed = performance.now() - started;
      if (!drawing.loop && elapsed * drawing.fps >= 1000 * last) {
        play(null);
        finish(last);
      } else tick(frameAt(drawing, elapsed));
    }, 1000 / drawing.fps);
    return () => { clearInterval(timer); };
  }, [from, drawing, last]);
  return {play,playing,last};
}
