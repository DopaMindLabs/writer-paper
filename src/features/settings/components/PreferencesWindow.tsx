import { useState } from 'react';
import { Sections } from '@/shared/components/controls/Sections';
import { Window } from '@/shared/components/controls/Window';
import { optionNames } from '@/shared/utils/options';
import { ButtonPreferences } from './ButtonPreferences';
import { CanvasPreferences } from './CanvasPreferences';
import { PenPreferences } from './PenPreferences';
import type { PreferenceSectionProps } from '@/features/settings/data/preferences';

const sections = { Canvas: CanvasPreferences, 'Buttons and menus': ButtonPreferences, 'Pen and touch': PenPreferences };
export type PreferenceSection = keyof typeof sections;
const names = optionNames(sections);

export interface PreferencesWindowProps extends PreferenceSectionProps {
  section?: PreferenceSection;
  onClose: () => void;
}

/** Changes apply at once, so there is no Save button. */
export const PreferencesWindow = ({ value, onChange, section = 'Canvas', onClose }: PreferencesWindowProps) => {
  const [open, show] = useState(section);
  const Body = sections[open];
  return (
    <Window title="Preferences" onClose={onClose} className="h-[610px] w-[820px] max-w-full">
      <div className="flex min-h-0 flex-1 max-sm:flex-col">
        <Sections label="Preferences" items={names} value={open} onChange={show} className="w-44 flex-none overflow-auto border-r border-rule max-sm:flex max-sm:w-full max-sm:border-r-0 max-sm:border-b max-sm:py-0" />
        <div className="min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"><Body value={value} onChange={onChange} /></div>
      </div>
    </Window>
  );
};
