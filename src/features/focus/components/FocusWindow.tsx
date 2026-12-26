import { Brush, Eraser, Layers, Lasso, Paintbrush, SwatchBook, Undo2 } from '@dopamindlabs/writer-ui/icons';
import { useState } from 'react';
import { Action } from '@/shared/components/controls/Action';
import { Chips } from '@/shared/components/controls/Chips';
import { Field } from '@/shared/components/controls/Field';
import { SwitchRow } from '@dopamindlabs/writer-ui/SwitchRow';
import { Window } from '@/shared/components/controls/Window';
import { optionNames } from '@/shared/utils/options';

const durations = { 'No limit': null, '5 min': 5, '15 min': 15, '25 min': 25, '30 min': 30, '45 min': 45, '60 min': 60 };
const times = optionNames(durations);
const icons = { Brush, Eraser, Size: Paintbrush, 'Colour strip':SwatchBook, Undo: Undo2, Layers, Select: Lasso };
const tools = ['Brush', 'Eraser', 'Colour', 'Size', 'Colour strip', 'Undo', 'Layers', 'Select'] as const;

export interface FocusPlan {
  readonly goal: string;
  /** Null means no limit. */
  readonly minutes: number | null;
  readonly tools: readonly (typeof tools)[number][];
  readonly fadeLayers: boolean;
  readonly showTime: boolean;
}

export interface FocusWindowProps {
  goal?: string;
  /** The colour in use, shown on its own choice. */
  colour?: string;
  onStart: (plan: FocusPlan) => void;
  onClose: () => void;
}

/** One goal, few tools. Everything else leaves the screen until it ends. */
export const FocusWindow = ({ goal: first = '', colour = '#a85c44', onStart, onClose }: FocusWindowProps) => {
  const [goal, aim] = useState(first);
  const [time, limit] = useState<(typeof times)[number]>('No limit');
  const [kept, keep] = useState<readonly (typeof tools)[number][]>(['Brush', 'Eraser', 'Colour', 'Undo']);
  const [fadeLayers, fade] = useState(false);
  const [showTime, show] = useState(true);
  return (
    <Window title="Focus" onClose={onClose} className="w-[520px] max-w-full"
      footer={<Action kind="primary" onClick={() => {
          onStart({ goal: goal.trim(), minutes: durations[time], tools: kept, fadeLayers, showTime });
        }}>Start</Action>}>
      <div className="flex flex-col gap-6 overflow-y-auto p-6">
        <Field label="One thing to draw" value={goal} maxLength={120} onChange={aim} />
        <div><h3 className="caption mb-2">For</h3><Chips label="For" options={times} value={time} onChange={limit} /></div>
        <div>
          <h3 className="caption mb-2">Keep on screen</h3>
          <Chips label="Keep on screen" options={tools} value={kept} icons={icons} swatches={{ Colour: colour }} onChange={(tool) => {
            keep(kept.includes(tool) ? kept.filter((item) => item !== tool) : [...kept, tool]);
          }} />
        </div>
        <div>
          <SwitchRow label="Fade the other layers" checked={fadeLayers} onChange={fade} />
          <SwitchRow label="Show time" checked={showTime} onChange={show} />
        </div>
      </div>
    </Window>
  );
};
