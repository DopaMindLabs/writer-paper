import { parseDrawing, serializeDrawing, type DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import type { SettingsStore } from '@/features/settings/services';

const key='paper.elements';
export function readElements(storage:SettingsStore):DrawingDocument[] {
  try {
    const data:unknown=JSON.parse(storage.getItem(key) ?? '[]');
    if (Array.isArray(data)) return data.slice(0,256).map(value=>parseDrawing(String(value)));
  } catch { /* The library may be unavailable. Drawing still works. */ }
  return [];
}

export function writeElements(storage:SettingsStore, elements:DrawingDocument[]) {
  storage.setItem(key,JSON.stringify(elements.map(doc=>serializeDrawing(doc))));
}
