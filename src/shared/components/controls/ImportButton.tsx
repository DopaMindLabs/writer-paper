import { Import } from '@dopamindlabs/writer-ui/icons';

interface Props {
  label:string;
  onImport:(file:File)=>void;
}

export const ImportButton = ({label,onImport}:Props) => (
  <label className="relative grid size-[var(--hit)] cursor-pointer place-items-center text-ink-3 focus-within:outline-2 hover:text-ink" title="Import">
    <Import strokeWidth={1.5} className="size-[var(--glyph)]" aria-hidden="true"/>
    <input aria-label={label} className="absolute inset-0 size-full cursor-pointer opacity-0" type="file" accept=".json,application/json"
      onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) onImport(file);
      }}/>
  </label>
);
