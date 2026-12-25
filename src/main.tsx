import '@/app/styles/index.css';
import { createRoot } from 'react-dom/client';
import { WebInstall } from '@/features/installation';
import { App } from '@/app/App';
import { initialPages, library } from '@/core/storage/pages';
import '@/app/styles/app.css';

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
