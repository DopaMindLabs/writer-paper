import { Search, X } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/icon';

interface Props {
  readonly value:string;
  readonly onChange:(value:string)=>void;
  readonly menu?:boolean;
  readonly className?:string;
}

export const SearchBox = ({value,onChange,menu,className}:Props) => (
  <div className={cn('paper-search flex shrink-0 items-center gap-2 border-rule bg-paper',
    menu ? 'border-b px-3.5 py-1.5' : 'h-[var(--control)] border px-2.5', className)}>
    <Search aria-hidden="true" strokeWidth={1.5} className={cn('text-ink-3',menu?'size-[var(--glyph)]':'size-3.5')} />
    <input type={menu?'search':'text'} aria-label={menu?'Find a tool':'Search'} placeholder="Search"
      className="h-[var(--hit)] min-w-0 flex-1 appearance-none placeholder:text-ink-3"
      value={value} onChange={event=>onChange(event.currentTarget.value)} />
    {value && <IconButton variant="tool" icon={X} label="Clear search" onClick={()=>onChange('')} className="-mr-2"/>}
    {!menu && !value && <span aria-hidden="true" className="caption max-sm:hidden">⌘K</span>}
  </div>
);
