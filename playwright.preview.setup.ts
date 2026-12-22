import { request } from '@playwright/test';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { previewOrigin } from './scripts/preview-origin';

export const stateFile = '.preview-auth/state.json';

const previewCookies = async (origin: string, secret: string) => {
  const client = await request.newContext();
  try {
    // Use Vercel's one-time cookie exchange. Never forward the header on redirects.
    const response = await client.get(origin, {
      maxRedirects: 0,
      headers: {
        'x-vercel-protection-bypass': secret,
        'x-vercel-set-bypass-cookie': 'true',
      },
    });
    const { hostname } = new URL(origin);
    const { cookies } = await client.storageState();
    const scoped = cookies.filter(cookie => cookie.domain.replace(/^\./, '') === hostname);
    if (response.status() >= 400 || !scoped.length) {
      throw new Error('Preview authentication failed');
    }
    return scoped;
  } catch {
    // A Playwright network error may include the request headers.
    throw new Error('Vercel did not issue a preview cookie. Check the project automation secret.');
  } finally {
    await client.dispose();
  }
};

export default async function setup() {
  const origin = previewOrigin(process.env.E2E_BASE_URL ?? '');
  const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  delete process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const cookies = secret ? await previewCookies(origin, secret) : [];
  await mkdir('.preview-auth', { recursive: true, mode: 0o700 });
  await writeFile(stateFile, JSON.stringify({ cookies, origins: [] }), { mode: 0o600 });
  return () => rm(stateFile, { force: true });
}
