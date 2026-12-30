import { Chips } from '@/shared/components/controls/Chips';
import { Swatch } from '@/shared/components/controls/Swatch';

const whens = ['Any time', 'This week', 'This month'] as const;
const kinds = ['Any', 'Drawing', 'Flipbook', 'Scan', 'Traced'] as const;
const colours = [
  ['#c0302c', 'Red'], ['#dc8a35', 'Orange'], ['#e5c643', 'Yellow'], ['#5f7347', 'Green'],
  ['#566a8c', 'Blue'], ['#855074', 'Purple'], ['#8a5a35', 'Brown'], ['#9a9a9a', 'Grey'],
] as const;

export interface SearchFilter {
  colour: string | null;
  when: (typeof whens)[number];
  kind: (typeof kinds)[number];
}

export interface SearchFiltersProps {
  value: SearchFilter;
  onChange: (value: SearchFilter) => void;
}

export const SearchFilters = ({ value, onChange }: SearchFiltersProps) => (
  <div className="flex flex-col gap-2 px-5">
    <h2 className="caption">Colour</h2>
    <div role="group" aria-label="Colour" className="mb-2 grid w-fit grid-cols-4 gap-x-5 gap-y-2">
      {colours.map(([colour, label]) => (
        <Swatch key={colour} {...{ colour, label }} selected={value.colour === colour}
          onSelect={() => { onChange({ ...value, colour: value.colour === colour ? null : colour }); }} />
      ))}
    </div>
    <h2 className="caption">When</h2>
    <Chips label="When" options={whens} value={value.when} onChange={(when) => { onChange({ ...value, when }); }} className="mb-2" />
    <h2 className="caption">Kind</h2>
    <Chips label="Kind" options={kinds} value={value.kind} onChange={(kind) => { onChange({ ...value, kind }); }} />
  </div>
);
