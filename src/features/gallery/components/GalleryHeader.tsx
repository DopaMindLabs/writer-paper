import { useState, type ReactNode } from 'react';
import { ArrowUpDown, CircleCheck, Copy, Ellipsis, Folder, PanelLeft, Share, Tags, Trash, X } from '@dopamindlabs/writer-ui/icons';
import { ImportButton } from '@/shared/components/controls/ImportButton';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';

const commands = { Tags,'Move to album':Folder, Duplicate:Copy, Export:Share, Delete:Trash };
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
    <IconButton variant="tool" key={label} icon={commands[label]} label={label} disabled={!count} onClick={()=>onCommand(label)}/>)}
  <IconButton variant="tool" icon={X} label="Stop selecting" onClick={onSelect}/>
</>;

const actions = ({onSort,sorted,onSelect,onImport,onClose}:GalleryHeaderProps) => <>
  <IconButton variant="tool" icon={ArrowUpDown} label="Sort" active={sorted} onClick={onSort}/>
  <ImportButton label="Import JSON" onImport={onImport}/>
  <IconButton variant="tool" icon={CircleCheck} label="Select several" onClick={onSelect}/>
  <IconButton variant="tool" icon={X} label="Close" onClick={onClose}/>
</>;

export const GalleryHeader = (props:GalleryHeaderProps) => {
  const [more,show]=useState(false);
  const {expanded,onExpand,selecting,count,title,notice}=props;
  return <header className="gallery-heading relative flex shrink-0 flex-wrap items-center gap-1 px-6 py-3 max-sm:px-2 max-sm:py-1">
    {!selecting && <IconButton variant="tool" label="Albums and tags" icon={PanelLeft} className="sm:hidden" active={expanded} onClick={onExpand}/>}
    <h1 className="title mr-auto truncate text-2xl leading-8 max-sm:text-lg">{selecting?count+' selected':title}</h1>
    {notice}
    {selecting ? selection(props) : <>
      <IconButton variant="tool" label="More" icon={Ellipsis} className="sm:hidden" active={more} onClick={()=>show(!more)}/>
      <div className="gallery-actions flex gap-1" data-open={more}>{actions(props)}</div>
    </>}
  </header>;
};
