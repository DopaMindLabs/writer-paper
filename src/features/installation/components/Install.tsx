import { useState } from 'react';
import { CloudOff, Download, RefreshCw, WifiOff } from '@dopamindlabs/writer-ui/icons';
import { Button } from '@dopamindlabs/writer-ui/Button';
import type { OfflineState } from '@/core/pwa/watchOffline';
import './install.css';

export type InstallProps = {
  status: OfflineState;
  installed: boolean;
  prompt?: () => Promise<void>;
};

const messages: Record<OfflineState, string> = {
  preparing: 'Preparing offline access…',
  ready: 'Ready to use offline',
  update: 'Update ready',
  unavailable: 'Offline access unavailable',
};

export function Install({status, installed, prompt}: InstallProps) {
  const [failed, setFailed] = useState(false);
  const Icon = status === 'update' ? RefreshCw : status === 'unavailable' ? CloudOff : WifiOff;
  return <section className="offline" aria-label="Offline access">
    <strong role="status"><Icon aria-hidden="true"/>{messages[status]}</strong>
    {status === 'update' && <p>Finish drawing and check that every page is saved. Close all Writer Paper tabs and windows, then reopen to update.</p>}
    {status === 'unavailable' && <p>Open the app online over HTTPS and allow site storage. Export a backup before leaving.</p>}
    {!installed && prompt && <Button kind="bare" className="solid" onClick={() => {
      setFailed(false);
      prompt().catch(() => setFailed(true));
    }}><Download/> Install Writer Paper</Button>}
    {!installed && <details>
      <summary>How to install</summary>
      <p>On iPhone or iPad, open in Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if offered.</p>
      <p>On Android or desktop, choose Install app or Add to Home Screen in your browser menu. On Mac, Safari also offers File → Add to Dock.</p>
    </details>}
    {!installed && failed && <p role="alert">Use the browser menu to install instead.</p>}
  </section>;
}
