import {useState} from 'react';
import { makeLayer, makeTemplate, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import {page} from '../app/pages';
import {landscape} from '../app/example';
import {Action} from './controls/Action';
import {StarterStrip} from './bars/StarterStrip';
import type {StarterName} from './starters';
import type {Workspace} from './useWorkspace';

import { addStarter,rememberStarter } from './preferences';
const templates = {'Figure four panels':'fourPanels','Figure one wide':'wide','Graph axes':'axes',Timeline:'timeline',
  'Lecture notes':'lecture','Concept map':'concept',Storyboard:'storyboard','Comic page':'comic'} as const;

export function StartCanvas({w}:{w:Workspace}) {
  const [value,set] = useState<StarterName>('Blank');
  const {item,select} = w.props;
  if (item.welcome) return <div className="welcome">
    <h1 className="title">Draw the other half</h1>
    <div className="flex flex-wrap justify-center gap-2">
      <Action kind="primary" onClick={() => select(page('Untitled',newCanvas({width:1200,height:900})))}>Blank canvas</Action>
      <Action onClick={() => w.open('picture')}>Trace a picture</Action>
      <Action onClick={() => w.open('scan')}>Scan a sketch</Action>
      <Action onClick={() => select(page('Alpine study',landscape()))}>See a sample</Action>
    </div>
  </div>;
  const choose = (name:StarterName) => {
    set(name);
    rememberStarter(name,w.storage);
    w.edit(doc => {
      doc.frames[0].layers = [makeLayer('Ink')];
      addStarter(doc,name);
    });
    w.pickLayer(name === 'Blank' ? 0 : 1);
  };
  return <div className="starters">
    <StarterStrip value={value} onChange={choose} onShuffle={() => choose(value === 'Blank' ? 'Squiggle' : value)}/>
    <Action onClick={() => w.open('picture')}>Picture</Action>
    <select aria-label="Template" className="h-9 w-28 bg-paper px-2" value="" onChange={event => {
      const name = event.target.value as keyof typeof templates;
      w.edit(doc => { doc.frames[w.frame].layers = [makeTemplate(templates[name],doc),makeLayer('Ink')]; });
      w.pickLayer(1);
      w.start(false);
    }}>
      <option value="" disabled>Template</option>
      {Object.keys(templates).map(name => <option key={name}>{name}</option>)}
    </select>
  </div>;
}
