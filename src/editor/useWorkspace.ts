import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { brush, createDrawing, type DrawingDocument, type Adjustments, type BrushPreset, type Mark } from '@dopamindlabs/writer-paper/drawing';
import type { Capture } from '@dopamindlabs/writer-paper/drawing/export';
import { readElements } from '@/features/layers/services';
import { topActions, type TopAction } from './topActions';
import type { Page, Batch } from '@/core/storage/pages';
import { defaults, type Settings } from './gestures';
import type { ToolId } from './tools';
import type { FocusPlan } from '@/features/focus';
import type { StarterName } from '@/features/templates/data';
import { preferences, SettingsStorage, storePreferences, type PaperPreferences } from '@/features/settings/services';

export interface DrawingProps {
  initial: DrawingDocument;
  item: Page;
  pages: Page[];
  frame?: number;
  status?: 'Saved' | 'Saving…' | 'Save failed';
  save: (doc: DrawingDocument, frame: number) => void;
  select: (item: Page) => void;
  batch: Batch;
  busy?:boolean;
  failed?:boolean;
  leave?:()=>void;
  shuffle?:()=>void;
  children?: ReactNode;
}

type Panel = 'quick' | 'recording' | 'elements' | 'size' | 'layouts' | 'arrange' | 'rename' | 'dimensions' | 'guides' | 'adjust' | 'more' | 'layers' | 'export' | 'fullScreen' | 'starters' | 'brushes' | 'colour' | 'editor' | 'tools' | 'preferences' | 'gallery' |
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
export const clampZoom = (value:number) => Math.min(8,Math.max(0.1,value));

function useDrawing(props:DrawingProps) {
  const {initial, save, frame:current = 0, item} = props;
  const [editor] = useState(() => createDrawing(initial));
  const [recording,record]=useState(true);
  const [captures,capture]=useState<Capture[]>(()=>[{drawing:initial,time:0}]);
  const [since]=useState(Date.now);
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
    if (recording) {
      const step={drawing,time:Date.now()-since};
      capture(old=>[old[0],...old.slice(1).slice(-598),step]);
    }
    save(drawing,Math.min(frame,drawing.frames.length-1));
  }),[editor,frame,save,recording,since]);
  const edit = (change: (draft: DrawingDocument) => void) => editor.edit(change);
  function seek(next:number) {
    play(null);
    select([]);
    choose(0);
    save(editor.getDocument(),next);
  }
  function preview(next:number) { select([]); play(next); }
  const pickLayer = (next:number) => { select([]); choose(next); };
  return {editor,recording,record,captures,doc:initial,frame,seek,playing,preview,active,layer,pickLayer,ids,select,clipboard,copy,warning,report,
    flipbook,strip,onion,fade,adjust,compare,edit};
}

function useInstruments(minimal:boolean) {
  const [settings, configure] = useState(() => minimal ? {...defaults(),ink:brush('pen')} : defaults());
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

function layoutFor(device:ReturnType<typeof viewport>,layout:NonNullable<PaperPreferences['layout']>,prefs:PaperPreferences) {
  const minimal=layout==='Minimal';
  const upright=device==='tablet' || (device==='desktop' && ['Painting','Sketching'].includes(layout));
  const top:readonly TopAction[]=minimal ? ['more'] :
    device==='desktop' && layout==='Painting' ? ['adjust','layers','export','more'] : topActions[device];
  const barTools:PaperPreferences['tools']=layout==='Painting' && device==='desktop'
    ? ['brush','eraser','fill','select'] : prefs.tools;
  return {layout,minimal,upright,top,barTools};
}

export function useWorkspace(props:DrawingProps) {
  const drawing = useDrawing(props);
  const storage = useContext(SettingsStorage);
  const [elements,setElements] = useState(()=>readElements(storage));
  const [prefs, setPrefs] = useState(() => preferences(storage));
  const tools = useInstruments(prefs.layout==='Minimal');
  const currentDevice = useSyncExternalStore(listen,viewport);
  const device = useContext(DeviceContext) ?? currentDevice;
  const [anchor,pointAt] = useState({x:0,y:0});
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
  const layout = focus || props.item.welcome ? 'Standard' : prefs.layout ?? 'Standard';
  const bars=layoutFor(device,layout,prefs);
  const [starter, chooseStarter] = useState<StarterName>('Blank');
  const [starting, start] = useState(!props.item.welcome && props.initial.frames.length === 1 &&
    props.initial.frames[0].layers.length === 1 && !drawing.layer.locked && !drawing.layer.marks.length);
  const [painting, mark] = useState(false);
  function open(next:Panel) {
    drawing.compare(undefined);
    if (next === 'gallery' && props.status === 'Save failed') return;
    if (next === 'adjust' && drawing.layer.locked) return drawing.report('Unlock this layer to adjust it.');
    if (next === 'fullScreen') { show(null); expand(!full); }
    else show(next === panel ? null : next);
  }
  const close = () => {
    if (props.busy) return;
    props.leave?.();
    open(null);
  };
  function tool(id:ToolId) {
    if (id === 'layers') return open('layers');
    tools.dropper(false);
    if (id !== 'select' && drawing.ids.length) drawing.select([]);
    if (id === 'brush' && tools.settings.tool === 'brush') open(bars.minimal ? 'size' : 'brushes');
    else { tools.set({tool:id}); close(); }
  }
  const zoom = (amount:number) => move(old => ({...old,zoom:clampZoom(amount)}));
  function settings(changes:Partial<PaperPreferences>) {
    const next = {...prefs,...changes};
    setPrefs(next);
    if (!storePreferences(next,storage)) drawing.report('Preferences could not be saved on this device.');
  }
  return {...drawing,...tools,anchor,pointAt,props,device,...bars,panel,open,close,tool,full,expand,view,move,zoom,focus,concentrate,
    storage,elements,setElements,prefs,preferences:settings,starting,start,starter,chooseStarter,painting,mark};
}
export type Workspace = ReturnType<typeof useWorkspace>;
