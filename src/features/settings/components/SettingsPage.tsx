import { ArrowLeft } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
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

const names = ['Canvas', 'Buttons', 'Pen and touch'] as const;
export type SettingsSection = (typeof names)[number] | 'Layouts';

export interface SettingsPageProps extends PreferenceSectionProps {
  /** Opens here. Phones start with the list of sections when it is left out. */
  section?: SettingsSection;
  phone?: boolean;
  onLayout: (layout: Layout) => void;
  onClose: () => void;
}

interface Body extends PreferenceSectionProps {
  open: SettingsSection;
  show: (section: SettingsSection) => void;
  chosen: Layout;
  choose: (layout: Layout) => void;
}

const body = ({ open, show, chosen, choose, ...settings }: Body) => {
  switch (open) {
    case 'Canvas': return <CanvasSettings {...settings} />;
    case 'Buttons': return <ButtonSettings {...settings} onLayouts={() => { show('Layouts'); }} />;
    case 'Pen and touch': return <PenSettings {...settings} />;
    case 'Layouts': return <LayoutSettings {...settings} chosen={chosen} onChoose={choose} />;
  }
};

/** Changes apply at once, so there is no Save button. A layout is applied by its own button. */
export const SettingsPage = ({ value, onChange, section, phone, onLayout, onClose }: SettingsPageProps) => {
  const [list, showList] = useState(phone && !section);
  const [open, setOpen] = useState<SettingsSection>(section ?? 'Canvas');
  const [chosen, choose] = useState<Layout>(value.layout ?? 'Standard');
  const show = (next: SettingsSection) => { setOpen(next); showList(false); };
  const layouts = open === 'Layouts';
  const content = body({ value, onChange, open, show, chosen, choose });
  const apply = layouts && <Action kind="primary" onClick={() => { onLayout(chosen); }}>Use {chosen}</Action>;
  if (phone && list) return (
    <Window page title="Settings" onClose={onClose}>
      <div className="settings-body"><SettingsList items={names} onOpen={show} /></div>
    </Window>
  );
  if (phone) return (
    <Window page title={open} footer={apply} onClose={open === section ? onClose : () => { showList(true); }}>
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
        <Sections label="Settings" items={names} value={layouts ? 'Buttons' : open} onChange={show} />
      </div>
      <div className="settings-main">
        <header>
          <h2 className="title">{layouts && <span className="text-ink-3">Buttons / </span>}{open}</h2>
          {layouts && <Action onClick={() => { show('Buttons'); }}>Change buttons</Action>}
          {apply}
        </header>
        <div className="settings-body">{content}</div>
      </div>
    </section>
  );
};
