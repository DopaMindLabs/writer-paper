import { Button, type ButtonProps } from '../components/ui/Button';
import type { LucideIcon } from 'lucide-react';

interface Props extends ButtonProps {
  name:string;
  icon:LucideIcon;
  caption?:string;
}

export function ToolButton({name,icon:Icon,caption,...props}:Props) {
  return <Button kind="bare" size="none" className="tool-button" title={name} aria-label={name} {...props}>
    <Icon aria-hidden="true" size={20} strokeWidth={1.7}/>
    {caption && <span>{caption}</span>}
  </Button>;
}
