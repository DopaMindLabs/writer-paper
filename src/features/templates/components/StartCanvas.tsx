import { makeLayer, makeTemplate, newCanvas } from '@dopamindlabs/writer-paper/drawing';
import {page} from '@/core/storage/pages';
import {landscape, starterLayer, type StarterName} from '@/features/templates/data';
import {StarterStrip} from './StarterStrip';
import {Welcome} from './Welcome';
import type {Workspace} from '@/editor/useWorkspace';

const templates = {'Figure four panels':'fourPanels','Figure one wide':'wide','Graph axes':'axes',Timeline:'timeline',
  'Lecture notes':'lecture','Concept map':'concept',Storyboard:'storyboard','Comic page':'comic'} as const;

export function StartCanvas({w}:{w:Workspace}) {
  const {item,select} = w.props;
  if (item.welcome) return <Welcome phone={w.device==='phone'} onShuffle={w.props.shuffle}
    onBlank={()=>select(page('Untitled',newCanvas({width:1200,height:900})))}
    onTrace={()=>w.open('picture')} onScan={()=>w.open('scan')}
    onSample={()=>select(page('Alpine study',landscape()))}/>;
  const choose = (name:StarterName) => {
    w.chooseStarter(name);
    w.edit(doc => {
      const ink = makeLayer('Ink');
      doc.frames[0].layers = name === 'Blank' ? [ink] : [starterLayer(name, doc, Date.now() % 1000), ink];
    });
    w.pickLayer(name==='Blank'?0:1);
    w.close();
  };
  return <StarterStrip value={w.starter} onChange={choose} className="starters"
    onShuffle={()=>choose(w.starter==='Blank'?'Squiggle':w.starter)}
    onPicture={()=>w.open('picture')} templates={Object.keys(templates)}
    onTemplate={index=>{
      const template=Object.values(templates)[index];
      w.edit(doc=>{ doc.frames[w.frame].layers=[makeTemplate(template,doc),makeLayer('Ink')]; });
      w.pickLayer(1);
      w.start(false);
      w.close();
    }}/>;
}
