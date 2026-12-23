import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createDrawing, type DrawingDocument, type Adjustments, type BrushPreset, type Mark } from '@dopamindlabs/writer-paper/drawing';
import type { Page } from '../app/pages';
import { defaults, type Settings } from './gestures';
import type { FocusPlan, StarterName, ToolId } from './tools';
import { preferences, SettingsStorage, storePreferences } from './preferences';
import type { PaperPreferences } from './preferences';

export interface DrawingProps {
  initial: DrawingDocument;
  item: Page;
  pages: Page[];
  frame?: number;
  status?: 'Saved' | 'Saving…' | 'Save failed';
  save: (doc: DrawingDocument, frame: number) => void;
  select: (item: Page) => void;
  remove: (id: string) => Promise<void>;
  children?: ReactNode;
}

type Panel = 'guides' | 'adjust' | 'more' | 'layers' | 'export' | 'fullScreen' | 'starters' | 'brushes' | 'colour' | 'editor' | 'tools' | 'preferences' | 'gallery' |
  'new' | 'focus' | 'picture' | 'scan' | 'tags' | null;
const viewport = (): 'phone' | 'tablet' | 'desktop' => window.innerWidth < 640 ? 'phone' :
  window.innerWidth <= 1440 && navigator.maxTouchPoints > 0 ? 'tablet' : 'desktop';
/** Allow an embedded preview to request a touch layout on a computer. */
export const DeviceContext = createContext<ReturnType<typeof viewport> | undefined>(undefined);

function listen(fn: () => void) {
  window.addEventListener('resize',fn);
  return () => window.removeEventListener('resize',fn);
}
export const fit = {zoom:1,x:0,y:0,flipped:false};

function useDrawing(props:DrawingProps) {
  const {initial, save, frame:current = 0, item} = props;
  const [editor] = useState(() => createDrawing(initial));
  const [index, choose] = useState(() => initial.frames[current].layers.length-1);
  const [playing, play] = useState<number | null>(null);
  const frame = Math.min(playing ?? current,initial.frames.length-1);
  const layers = initial.frames[frame].layers;
  const active = Math.min(index,layers.length-1);
  const layer = layers[active];
  const [ids, select] = useState<number[]>([]);
  const [clipboard, copy] = useState<Mark[]>([]);
  const [warning, report] = useState('');
  const [flipbook, strip] = useState(Boolean(item.flipbook || initial.frames.length > 1));
  const [onion, fade] = useState(false);
  const [adjust, compare] = useState<Adjustments>();
  useEffect(() => editor.subscribe(({drawing}) => {
    select([]);
    report('');
    save(drawing,Math.min(frame,drawing.frames.length-1));
  }),[editor,frame,save]);
  const edit = (change: (draft: DrawingDocument) => void) => editor.edit(change);
  function seek(next:number) {
    play(null);
    select([]);
    choose(0);
    save(editor.getDocument(),next);
  }
  function preview(next:number) { select([]); play(next); }
  const pickLayer = (next:number) => { select([]); choose(next); };
  return {editor,doc:initial,frame,seek,playing,preview,active,layer,pickLayer,ids,select,clipboard,copy,warning,report,
    flipbook,strip,onion,fade,adjust,compare,edit};
}

function useInstruments() {
  const [settings, configure] = useState(defaults);
  const [recent, remember] = useState<string[]>([]);
  const [picking, dropper] = useState(false);
  const [previous, keep] = useState('#ffffff');
  const set = (patch:Partial<Settings>) => configure(old => ({...old,...patch}));
  const change = (ink:Partial<BrushPreset>) => set({ink:{...settings.ink,...ink}});
  function colour(value:string) {
    keep(settings.ink.colour);
    change({colour:value});
    dropper(false);
  }
  function used() {
    const value = settings.ink.colour;
    remember(old => [value,...old.filter(c => c !== value)].slice(0,7));
  }
  const erasing = settings.tool === 'eraser';
  const tip = erasing ? settings.eraser : settings.ink;
  const resize = (fields:Partial<BrushPreset>) => set({[erasing?'eraser':'ink']:{...tip,...fields}});
  return {settings,set,tip,resize,change,colour,previous,recent,used,picking,dropper};
}

export function useWorkspace(props:DrawingProps) {
  const drawing = useDrawing(props);
  const tools = useInstruments();
  const currentDevice = useSyncExternalStore(listen,viewport);
  const device = useContext(DeviceContext) ?? currentDevice;
  const [requested, show] = useState<Panel>(null);
  // A shortcut right after undo can arrive before IndexedDB has committed the edit.
  const panel = requested === 'gallery' && props.status !== 'Saved' ? null : requested;
  const [full, setFull] = useState(false);
  const [view, move] = useState(fit);
  const [focus, setFocus] = useState<FocusPlan | null>(null);
  // Hiding the frame strip removes its timer. Commit the visible frame first.
  function expand(next:boolean) {
    if (drawing.playing !== null) drawing.seek(drawing.frame);
    setFull(next);
  }
  function concentrate(plan:FocusPlan | null) {
    if (drawing.playing !== null) drawing.seek(drawing.frame);
    setFocus(plan);
  }
  const storage = useContext(SettingsStorage);
  const [prefs, setPrefs] = useState(() => preferences(storage));
  const [starter, chooseStarter] = useState<StarterName>('Blank');
  const [starting, start] = useState(!props.item.welcome && props.initial.frames.length === 1 &&
    props.initial.frames[0].layers.length === 1 && !drawing.layer.locked && !drawing.layer.marks.length);
  const [painting, mark] = useState(false);
  function open(next:Panel) {
    drawing.compare(undefined);
    if (next === 'gallery' && props.status === 'Save failed') return drawing.report('Save the drawing before leaving.');
    if (next === 'adjust' && drawing.layer.locked) return drawing.report('Unlock this layer to adjust it.');
    if (next === 'fullScreen') { show(null); expand(!full); }
    else show(next === panel ? null : next);
  }
  const close = () => open(null);
  function tool(id:ToolId) {
    if (id === 'layers') return open('layers');
    tools.dropper(false);
    if (id !== 'select' && drawing.ids.length) drawing.select([]);
    if (id === 'brush' && tools.settings.tool === 'brush') open('brushes');
    else { tools.set({tool:id}); close(); }
  }
  const zoom = (amount:number) => move(old => ({...old,zoom:Math.min(8,Math.max(0.1,amount))}));
  function settings(changes:Partial<PaperPreferences>) {
    const next = {...prefs,...changes};
    setPrefs(next);
    if (!storePreferences(next,storage)) drawing.report('Preferences could not be saved on this device.');
  }
  return {...drawing,...tools,props,device,panel,open,close,tool,full,expand,view,move,zoom,focus,concentrate,
    storage,prefs,preferences:settings,starting,start,starter,chooseStarter,painting,mark};
}
export type Workspace = ReturnType<typeof useWorkspace>;
