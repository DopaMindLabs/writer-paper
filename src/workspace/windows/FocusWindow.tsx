import { Brush, Eraser, Layers, Lasso, Palette, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { Action } from '../controls/Action';
import { Chips } from '../controls/Chips';
import { Field } from '../controls/Field';
import { Switch } from '../controls/Switch';
import { Window } from '../controls/Window';

const times = ['15 min', '25 min', '45 min', 'No limit'] as const;
const icons = { Brush, Eraser, Colour: Palette, Undo: Undo2, Layers, Select: Lasso };
const tools = Object.keys(icons) as (keyof typeof icons)[];

export interface FocusPlan {
  goal: string;
  /** Null means no limit. */
  minutes: number | null;
  tools: readonly string[];
  fadeLayers: boolean;
  showTime: boolean;
}

export interface FocusWindowProps {
  goal?: string;
  onStart: (plan: FocusPlan) => void;
  onClose: () => void;
}

/** One goal, few tools. Everything else leaves the screen until it ends. */
export const FocusWindow = ({ goal: first = '', onStart, onClose }: FocusWindowProps) => {
  const [goal, aim] = useState(first);
  const [time, limit] = useState<(typeof times)[number]>('25 min');
  const [kept, keep] = useState<readonly (keyof typeof icons)[]>(['Brush', 'Eraser', 'Colour', 'Undo']);
  const [fadeLayers, fade] = useState(true);
  const [showTime, show] = useState(true);
  return (
    <Window title="Focus" onClose={onClose} className="w-[520px] max-w-full"
      footer={<><Action onClick={onClose}>Cancel</Action>
        <Action kind="primary" disabled={!goal.trim()} onClick={() => {
          onStart({ goal: goal.trim(), minutes: time === 'No limit' ? null : parseInt(time), tools: kept, fadeLayers, showTime });
        }}>Start</Action></>}>
      <div className="flex flex-col gap-6 overflow-y-auto p-6">
        <Field label="One thing to draw" value={goal} maxLength={80} onChange={aim} />
        <div><h3 className="caption mb-2">For</h3><Chips label="For" options={times} value={time} onChange={limit} /></div>
        <div>
          <h3 className="caption mb-2">Keep on screen</h3>
          <Chips label="Keep on screen" options={tools} value={kept} icons={icons} onChange={(tool) => {
            keep(kept.includes(tool) ? kept.filter((item) => item !== tool) : [...kept, tool]);
          }} />
        </div>
        <div>
          <Switch label="Fade the other layers" checked={fadeLayers} onChange={fade} />
          <Switch label="Show time left" checked={showTime} onChange={show} />
        </div>
      </div>
    </Window>
  );
};
