import { Eraser, CaretsToAxisDashedVertical, Hand, Lasso, Pipette, Undo2 } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

const items = [
  { icon: Undo2, label: 'Undo' }, { icon: Pipette, label: 'Pick colour' }, { icon: Eraser, label: 'Eraser' },
  { icon: Lasso, label: 'Select' }, { icon: Hand, label: 'Move canvas' }, { icon: CaretsToAxisDashedVertical, label: 'Flip view' },
];

export interface QuickMenuProps {
  colour: string;
  onSelect: (label: string) => void;
}

/** Opens under the pen with the pen button or touch and hold. Six actions around the current colour. */
export const QuickMenu = ({ colour, onSelect }: QuickMenuProps) => (
  <div role="group" aria-label="Quick menu" className="float relative size-[220px] rounded-full">
    <button
      type="button"
      aria-label="Colour"
      title="Colour"
      onClick={() => { onSelect('Colour'); }}
      style={{ background: colour }}
      className="absolute inset-0 m-auto size-12 rounded-full border border-black/15"
    />
    {items.map((item, index) => {
      const angle = (index / items.length) * 2 * Math.PI;
      return (
        <IconButton variant="tool"
          key={item.label}
          {...item}
          onClick={() => { onSelect(item.label); }}
          className="absolute -translate-1/2 rounded-full"
          style={{ left: `${50 + 36 * Math.sin(angle)}%`, top: `${50 - 36 * Math.cos(angle)}%` }}
        />
      );
    })}
  </div>
);
