import { Slider as WriterSlider, type SliderProps as WriterSliderProps } from '@dopamindlabs/writer-ui/Slider';

export interface SliderProps extends Omit<WriterSliderProps, 'valueLabel'> {
  /** Text shown and announced for the value. */
  format?: (value: number) => string;
}

export const Slider = ({ value, format = String, ...props }: SliderProps) => (
  <WriterSlider value={value} valueLabel={format(value)} {...props} />
);
