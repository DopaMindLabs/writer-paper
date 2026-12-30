import { Search, X } from '@dopamindlabs/writer-ui/icons';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Icon } from '@dopamindlabs/writer-ui/Icon';
import { TextField } from '@dopamindlabs/writer-ui/TextField';

interface Props {
  readonly value:string;
  readonly onChange:(value:string)=>void;
  readonly menu?:boolean;
  readonly className?:string;
}

export const SearchBox = ({value,onChange,menu,className}:Props) => (
  <div className={cn('paper-search flex shrink-0 items-center gap-2 border-rule',
    menu ? 'border-b px-3.5 py-1.5' : 'h-[var(--control)] border-b', className)}>
    <Icon icon={Search} className={cn('text-ink-3', menu && 'size-[var(--glyph)]')} />
    <TextField variant="bare" type={menu ? 'search' : 'text'} aria-label={menu ? 'Find a tool' : 'Search'} placeholder="Search"
      className="h-[var(--hit)] min-w-0 flex-1 appearance-none" value={value} onValueChange={onChange} />
    {value && <IconButton variant="tool" icon={X} label="Clear search" onClick={()=>onChange('')} className="-mr-2"/>}
    {!menu && !value && <span aria-hidden="true" className="caption max-sm:hidden">⌘K</span>}
  </div>
);
