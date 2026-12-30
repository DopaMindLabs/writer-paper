import { Slider, type SliderProps } from '@/shared/components/controls/Slider';
import { SettingRow } from './SettingRow';

export type SettingSliderProps = Pick<SliderProps, 'label' | 'value' | 'onChange' | 'min' | 'max' | 'step' | 'disabled'> & {
  format: (value: number) => string;
};

export const SettingSlider = (props: SettingSliderProps) => (
  <SettingRow label={props.label} disabled={props.disabled}>
    <span className="caption tabular-nums" aria-hidden="true">{props.format(props.value)}</span>
    <Slider hideLabel {...props} className="setting-slider" />
  </SettingRow>
);
