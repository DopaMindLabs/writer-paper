import type { DrawingController } from './document.js';
import type { DrawingDocument } from './model.js';
import { check } from '../core/document.js';
import { renderDrawing, type RenderOptions } from './render.js';
import { context } from './canvas.js';
export interface Capture {
  readonly drawing: DrawingDocument;
  readonly time: number;
}
export const recordTimeLapse = (editor: DrawingController, clock = () => performance.now()) => {
  const start = clock();
  const frames: Capture[] = [{ drawing: editor.getDocument(), time: 0 }];
  let recording = true;
  const stop = editor.subscribe(({ drawing }) => {
    if (recording) {
      frames.push({ drawing, time: clock() - start });
      if (frames.length > 600) frames.splice(1, 1);
    }
  });
  return {
    pause: () => {
      recording = false;
    },
    resume: () => {
      recording = true;
    },
    stop: () => {
      stop();
      return frames.slice();
    },
  };
};
export const timeLapseAt = (frames: readonly Capture[], time: number) => {
  check(frames.length > 0, 'INVALID_OPTION', 'No recording');
  let i = 0;
  for (; i + 1 < frames.length && frames[i + 1].time <= time; i++);
  return frames[i].drawing;
};
export interface VideoOptions extends Omit<RenderOptions, 'preview' | 'onion'> {
  durationMs?: number;
  realTime?: boolean;
  signal?: AbortSignal;
}
interface Recording {
  fps: number;
  count: number;
  signal?: AbortSignal;
  timeline?: Capture[];
}
const waitForFrame = (delay: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, delay);
    signal.addEventListener('abort', finish, { once: true });
  });
const record = async (
  surface: HTMLCanvasElement,
  paint: (i: number) => void,
  settings: Recording,
) => {
  const { fps, count, signal, timeline } = settings;
  check(
    typeof surface.captureStream === 'function' && typeof MediaRecorder !== 'undefined',
    'EXPORT_FAILED',
    'WebM recording unavailable',
  );
  const stream = surface.captureStream(fps);
  try {
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const parts: Blob[] = [];
    recorder.ondataavailable = (event) => {
      parts.push(event.data);
    };
    const failure = new AbortController();
    const cancel = signal ? AbortSignal.any([signal, failure.signal]) : failure.signal;
    const done = new Promise<void>((resolve) => {
      recorder.onstop = () => {
        resolve();
      };
      recorder.onerror = () => {
        failure.abort();
        resolve();
      };
    });
    recorder.start();
    try {
      for (let i = 0; i < count && !failure.signal.aborted; i++) {
        signal?.throwIfAborted();
        paint(i);
        const delay =
          timeline && i + 1 < count ? timeline[i + 1].time - timeline[i].time : 1000 / fps;
        await waitForFrame(delay, cancel);
        signal?.throwIfAborted();
      }
    } finally {
      if (recorder.state !== 'inactive') recorder.stop();
      await done;
    }
    check(!failure.signal.aborted && parts.length, 'EXPORT_FAILED', 'Video encoding failed');
    return new Blob(parts, { type: recorder.mimeType });
  } finally {
    for (const t of stream.getTracks()) t.stop();
  }
};
export const exportVideo = (source: DrawingDocument | Capture[], options: VideoOptions = {}) => {
  const captures = Array.isArray(source) ? source : undefined;
  const doc = Array.isArray(source) ? timeLapseAt(source, 0) : source;
  const surface = renderDrawing(doc, { ...options, preview: false });
  const ctx = context(surface);
  const count = captures?.length ?? doc.frames.length;
  const fps = options.durationMs === undefined ? doc.fps : (count * 1000) / options.durationMs;
  check(fps > 0 && fps <= 120 && count <= 1000, 'INVALID_OPTION', 'Invalid recording speed');
  return record(
    surface,
    (i) => {
      const current = captures?.[i].drawing ?? doc;
      const image = renderDrawing(current, {
        ...options,
        preview: false,
        frame: captures ? options.frame : i,
      });
      ctx.clearRect(0, 0, surface.width, surface.height);
      ctx.drawImage(image, 0, 0, surface.width, surface.height);
    },
    { fps, count, signal: options.signal, timeline: options.realTime ? captures : undefined },
  );
};
