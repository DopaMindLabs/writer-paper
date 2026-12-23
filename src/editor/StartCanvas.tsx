import { makeLayer, makeTemplate, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import {page} from '../app/pages';
import {landscape} from '../app/example';
import {addStarter, rememberStarter} from './preferences';
import {starterNames, type StarterName} from './tools';
import {Choices} from './Choices';
import type {Workspace} from './useWorkspace';

const templates = {'Figure four panels':'fourPanels','Figure one wide':'wide','Graph axes':'axes',Timeline:'timeline',
  'Lecture notes':'lecture','Concept map':'concept',Storyboard:'storyboard','Comic page':'comic'} as const;

export function StartCanvas({w}:{w:Workspace}) {
  const {item,select} = w.props;
  if (item.welcome) return <div className="welcome">
    <h1>Draw the other half</h1>
    <div>
      <button className="primary" onClick={()=>select(page('Untitled',newCanvas({width:1200,height:900})))}>Blank canvas</button>
      <button onClick={()=>w.open('picture')}>Trace a picture</button>
      <button onClick={()=>w.open('scan')}>Scan a sketch</button>
      <button onClick={()=>select(page('Alpine study',landscape()))}>See a sample</button>
    </div>
  </div>;
  const choose = (name:StarterName) => {
    w.chooseStarter(name);
    rememberStarter(name,w.storage);
    w.edit(doc => {
      doc.frames[0].layers=[makeLayer('Ink')];
      addStarter(doc,name);
    });
    w.pickLayer(name==='Blank'?0:1);
    w.close();
  };
  return <div className="starters">
    <Choices name="Start with" items={starterNames} value={w.starter} set={choose}/>
    <button onClick={()=>choose(w.starter==='Blank'?'Squiggle':w.starter)}>Another one</button>
    <button onClick={()=>w.open('picture')}>Picture</button>
    <select aria-label="Template" value="" onChange={event=>{
      const name=event.target.value as keyof typeof templates;
      w.edit(doc=>{ doc.frames[w.frame].layers=[makeTemplate(templates[name],doc),makeLayer('Ink')]; });
      w.pickLayer(1);
      w.start(false);
      w.close();
    }}>
      <option value="" disabled>Template</option>
      {Object.keys(templates).map(name=><option key={name}>{name}</option>)}
    </select>
  </div>;
}
