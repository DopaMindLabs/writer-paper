import { usePaper } from '@dopamindlabs/writer-paper/react';
import { Toolbar } from './Toolbar';

export function Tools() {
  const api = usePaper();
  return api && <Toolbar api={api}/>;
}
