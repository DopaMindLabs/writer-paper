import { ArrowLeft } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { useState } from 'react';
import { Action } from '@/shared/components/controls/Action';
import { Sections } from '@/shared/components/controls/Sections';
import { Window } from '@/shared/components/controls/Window';
import type { Layout, PreferenceSectionProps } from '@/features/settings/data/preferences';
import { ButtonSettings } from './ButtonSettings';
import { CanvasSettings } from './CanvasSettings';
import { LayoutSettings } from './LayoutSettings';
import { PenSettings } from './PenSettings';
import { SettingsList } from './SettingsList';
import './Settings.scss';

const drawingSections = ['Canvas', 'Buttons', 'Pen and touch'] as const;
export type SettingsSection = (typeof drawingSections)[number] | 'Layouts';

export interface SettingsPageProps extends PreferenceSectionProps {
  /** Phones start with the list of sections when this is left out. */
  section?: SettingsSection;
  phone?: boolean;
  onLayout: (layout: Layout) => void;
  onClose: () => void;
}

interface SectionContentOptions extends PreferenceSectionProps {
  section: SettingsSection;
  onOpen: (section: SettingsSection) => void;
  chosenLayout: Layout;
  onChooseLayout: (layout: Layout) => void;
}

const sectionContent = ({ section, onOpen, chosenLayout, onChooseLayout, ...preferences }: SectionContentOptions) => {
  switch (section) {
    case 'Canvas': return <CanvasSettings {...preferences} />;
    case 'Buttons': return <ButtonSettings {...preferences} onLayouts={() => { onOpen('Layouts'); }} />;
    case 'Pen and touch': return <PenSettings {...preferences} />;
    case 'Layouts': return <LayoutSettings {...preferences} chosenLayout={chosenLayout} onChoose={onChooseLayout} />;
  }
};

export const SettingsPage = ({ value, onChange, section, phone, onLayout, onClose }: SettingsPageProps) => {
  const [listOpen, setListOpen] = useState(!section);
  const [openSection, setOpenSection] = useState<SettingsSection>(section ?? 'Canvas');
  const [chosenLayout, setChosenLayout] = useState(value.layout);
  const open = (next: SettingsSection) => { setOpenSection(next); setListOpen(false); };
  const layoutsOpen = openSection === 'Layouts';
  const content = sectionContent({
    value, onChange, section: openSection, onOpen: open, chosenLayout, onChooseLayout: setChosenLayout,
  });
  const applyButton = layoutsOpen && <Action kind="primary" onClick={() => { onLayout(chosenLayout); }}>Use {chosenLayout}</Action>;
  if (phone && listOpen) return (
    <Window page title="Settings" onClose={onClose}>
      <div className="settings-body"><SettingsList items={drawingSections} onOpen={open} /></div>
    </Window>
  );
  if (phone) return (
    <Window page title={openSection} footer={applyButton} onClose={openSection === section ? onClose : () => { setListOpen(true); }}>
      <div className="settings-body">{content}</div>
    </Window>
  );
  return (
    <section aria-label="Settings" className="settings-page">
      <div className="settings-side">
        <header>
          <IconButton variant="tool" icon={ArrowLeft} label="Back" onClick={onClose} />
          <h1 className="title">Settings</h1>
        </header>
        <h2 className="caption">Drawing</h2>
        <Sections label="Settings" items={drawingSections} value={layoutsOpen ? 'Buttons' : openSection} onChange={open} />
      </div>
      <div className="settings-main">
        <header>
          <h2 className="title">{layoutsOpen && <span className="text-ink-3">Buttons / </span>}{openSection}</h2>
          {layoutsOpen && <Action onClick={() => { open('Buttons'); }}>Change buttons</Action>}
          {applyButton}
        </header>
        <div className="settings-body">{content}</div>
      </div>
    </section>
  );
};
