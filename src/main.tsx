import './index.css';
import { createRoot } from 'react-dom/client';
import { WebInstall } from './app/WebInstall';
import { App } from './app/App';
import { initialPages, library } from './app/pages';
import './app/app.css';

const container = document.getElementById('root');
if (!container) throw new Error('Missing root');
const root = createRoot(container);
async function start() {
  const store = library();
  const pages = await initialPages(store);
  root.render(
    <App initial={pages} store={store}>
      {import.meta.env.MODE === 'web' && <WebInstall/>}
    </App>,
  );
}
start().catch(() => root.render(<main role="alert">Unable to open your pages. Check local storage and reload.</main>));
