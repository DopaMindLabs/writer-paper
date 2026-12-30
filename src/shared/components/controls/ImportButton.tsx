import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Import } from '@dopamindlabs/writer-ui/icons';

interface Props {
  label: string;
  onImport: (file: File) => void;
}

export const ImportButton = ({ label, onImport }: Props) => (
  <FileInputTrigger aria-label={label} accept=".json,application/json" onPick={([file]) => onImport(file)}>
    {(open) => <IconButton variant="tool" icon={Import} label="Open Paper file" title={label} onClick={open} />}
  </FileInputTrigger>
);
