import { Capacitor } from '@capacitor/core';
import { exportPNG, exportSVG } from '@dopamindlabs/writer-paper/export';
import { exportDrawing, type DrawingExport } from '@dopamindlabs/writer-paper/drawing/export';
import { decode, encode, page, type Page } from './pages';

export const maxImportMB = 64;

export async function fromFile(file: File) {
  if (file.size > maxImportMB * 1024 * 1024) throw new Error('File exceeds '+maxImportMB+' MB');
  return page(file.name.replace(/\.json$/i, '').slice(0, 80), decode(await file.text()));
}

async function share(blob: Blob, name: string) {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const { Share } = await import('@capacitor/share');
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const target = { path: crypto.randomUUID() + '/' + name, directory: Directory.Cache };
  const { uri } = await Filesystem.writeFile({ ...target, data, recursive: true });
  await Share.share({ files: [uri], title: name });
}

export async function download(item: Page, format: 'json' | 'png' | 'svg') {
  const opts = { background: 'white', includeGuides: true } as const;
  const blob = format === 'json'
    ? new Blob([encode(item.paper)], {type: 'application/json'})
    : item.paper.version === 2
      ? await exportDrawing(item.paper, {format, frame:item.frame, includeGuides:true})
      : await (format === 'svg' ? exportSVG : exportPNG)(item.paper, opts);
  return deliver(item.title, format, blob);
}

export async function exportCanvas(item: Page, options: DrawingExport) {
  if (item.paper.version !== 2) throw new Error('Choose a drawing');
  if (options.format === 'paper' && !options.layers && !options.selection) return download(item, 'json');
  const blob = await exportDrawing(item.paper, {...options, frame:item.frame});
  return deliver(item.title, options.format === 'paper' ? 'json' : options.format, blob);
}

function deliver(title: string, format: string, blob: Blob) {
  const name = (title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'Paper') + '.' + format;
  if (Capacitor.isNativePlatform()) return share(blob, name);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
