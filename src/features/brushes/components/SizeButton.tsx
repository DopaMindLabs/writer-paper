import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { StrokeSample } from '@dopamindlabs/writer-ui/icons';

export interface SizeButtonProps {
  width: number;
  open: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export const SizeButton = ({ width, open, onClick, disabled }: SizeButtonProps) => (
  <IconButton
    variant="tool"
    icon={StrokeSample}
    label="Size and opacity"
    strokeWidth={Math.min(8.5, 1.5 + (width - 1) / 3.5)}
    aria-expanded={open}
    disabled={disabled}
    onClick={onClick}
    className="size-button text-ink aria-expanded:bg-ink aria-expanded:text-paper disabled:opacity-40"
  />
);
