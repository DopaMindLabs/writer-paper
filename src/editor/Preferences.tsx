import { PreferencesWindow } from '../workspace/windows/PreferencesWindow';
import type { Workspace } from './useWorkspace';

export function Preferences({w}:{w:Workspace}) {
  return <PreferencesWindow value={w.prefs} onChange={w.preferences} onClose={w.close}/>;
}
