import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { initialPages, library } from './app/pages';
import './index.css';
import './app/app.css';

const container = document.getElementById('root');
if (!container) throw new Error('Missing root');
const root = createRoot(container);
async function start() {
  const store = library();
  const pages = await initialPages(store);
  root.render(<App initial={pages} store={store} />);
}
start().catch(() => root.render(<main role="alert">Unable to open your pages. Check local storage and reload.</main>));
