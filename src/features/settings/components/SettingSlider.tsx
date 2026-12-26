import { Slider, type SliderProps } from '@/shared/components/controls/Slider';
import { SettingRow } from './SettingRow';

export type SettingSliderProps = Pick<SliderProps, 'label' | 'value' | 'onChange' | 'min' | 'max' | 'step' | 'disabled'> & {
  format: (value: number) => string;
};

/** Phones put the slider on its own line, so it keeps its full length. */
export const SettingSlider = (props: SettingSliderProps) => (
  <SettingRow label={props.label} disabled={props.disabled}>
    <span className="caption tabular-nums" aria-hidden="true">{props.format(props.value)}</span>
    <Slider bare {...props} className="setting-slider" />
  </SettingRow>
);
