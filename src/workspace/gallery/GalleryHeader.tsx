import { useState, type ReactNode } from 'react';
import { ArrowUpDown, CircleCheck, Copy, Ellipsis, Folder, PanelLeft, Share, Tag, Trash2, X } from 'lucide-react';
import { ImportButton } from '../controls/ImportButton';
import { IconButton } from '../controls/IconButton';

const commands = { Tags:Tag,'Move to album':Folder, Duplicate:Copy, Export:Share, Delete:Trash2 };
export type GalleryCommand=keyof typeof commands;

export interface GalleryHeaderProps {
  title:string;
  selecting:boolean;
  count:number;
  notice?:ReactNode;
  expanded?:boolean;
  onExpand:()=>void;
  onSort:()=>void;
  sorted:boolean;
  onImport:(file:File)=>void;
  onSelect:()=>void;
  onCommand:(command:GalleryCommand)=>void;
  onClose:()=>void;
}

const selection = ({count,onCommand,onSelect}:GalleryHeaderProps) => <>
  {(Object.keys(commands) as GalleryCommand[]).map(label=>
    <IconButton key={label} icon={commands[label]} label={label} disabled={!count} onClick={()=>onCommand(label)}/>)}
  <IconButton icon={X} label="Stop selecting" onClick={onSelect}/>
</>;

const actions = ({onSort,sorted,onSelect,onImport,onClose}:GalleryHeaderProps) => <>
  <IconButton icon={ArrowUpDown} label="Sort" pressed={sorted} onClick={onSort}/>
  <ImportButton label="Import JSON" onImport={onImport}/>
  <IconButton icon={CircleCheck} label="Select several" onClick={onSelect}/>
  <IconButton icon={X} label="Close" onClick={onClose}/>
</>;

export const GalleryHeader = (props:GalleryHeaderProps) => {
  const [more,show]=useState(false);
  const {expanded,onExpand,selecting,count,title,notice}=props;
  return <header className="gallery-heading relative flex shrink-0 flex-wrap items-center gap-1 px-6 py-3 max-sm:px-2 max-sm:py-1">
    {!selecting && <IconButton label="Albums and tags" icon={PanelLeft} className="sm:hidden" pressed={expanded} onClick={onExpand}/>}
    <h1 className="title mr-auto truncate text-2xl leading-8 max-sm:text-lg">{selecting?count+' selected':title}</h1>
    {notice}
    {selecting ? selection(props) : <>
      <IconButton label="More" icon={Ellipsis} className="sm:hidden" pressed={more} onClick={()=>show(!more)}/>
      <div className="gallery-actions flex gap-1" data-open={more}>{actions(props)}</div>
    </>}
  </header>;
};
