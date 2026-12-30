import { ButtonBase } from '@dopamindlabs/writer-ui/ButtonBase';
import { Check } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { layouts, type Layout, type PreferenceSectionProps } from '@/features/settings/data/preferences';
import { HandSetting } from './HandSetting';
import { SettingGroup } from './SettingGroup';

export interface LayoutSettingsProps extends PreferenceSectionProps {
  chosenLayout: Layout;
  onChoose: (layout: Layout) => void;
}

const picture = (layout:Layout) => {
  const side = layout==='Sketching' || layout==='Painting';
  return <svg viewBox="0 0 136 86" aria-hidden="true" className={cn('mb-2 w-full outline outline-rule', layout === 'Minimal' ? 'bg-paper' : 'bg-[var(--desk)]')} fill="currentColor">
    {layout==='Minimal' ? <>
      <path d="M4 4h5v5H4zM127 4h5v5h-5z"/>
      <rect x="52" y="74" width="32" height="8"/>
    </> : <>
      <rect width="136" height="9" fill="var(--paper-2)"/>
      <path d="M4 2h18v4H4zM99 2h33v4H99z"/>
      <rect x="24" y="22" width="88" height="44" fill="var(--paper)" stroke="var(--rule)"/>
      {side ? <rect x={layout==='Painting'?124:4} y="17" width="8" height="56"/>
        : <rect x="34" y={layout==='Diagrams'?12:73} width="68" height="8"/>}
      {layout==='Tracing' && <rect x="42" y="62" width="52" height="6" opacity=".5"/>}
      {['Diagrams','Painting'].includes(layout) && <rect x="37" y="74" width="62" height="6" opacity=".4"/>}
    </>}
  </svg>;
};

/** The layout in use has a tick. The chosen one has an outline until it is applied. */
export const LayoutSettings = ({ value, onChange, chosenLayout, onChoose }: LayoutSettingsProps) => <>
  <HandSetting value={value} onChange={onChange} />
  <SettingGroup title="Ready-made">
    <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-5 max-sm:gap-x-4 sm:grid-cols-3">
      {layouts.map((name) => {
        const inUse = name === value.layout;
        return (
          <ButtonBase key={name} aria-pressed={chosenLayout === name} aria-current={inUse || undefined}
            className="text-left text-ink-2 aria-pressed:font-medium aria-pressed:text-ink aria-pressed:[&>svg]:outline-2 aria-pressed:[&>svg]:outline-ink"
            onClick={() => { onChoose(name); }}>
            {picture(name)}
            <span className="flex items-center justify-between">{name}
              {inUse && <Check aria-hidden="true" strokeWidth={1.5} className="size-4 text-ink-3" />}</span>
          </ButtonBase>
        );
      })}
    </div>
  </SettingGroup>
</>;
