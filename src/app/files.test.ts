import { Capacitor } from '@capacitor/core';
import { afterEach, expect, it, vi } from 'vitest';
import { createDocument, serializeDocument } from '@dopamindlabs/writer-paper/core';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { download, exportCanvas, fromFile } from './files';
import { page } from './pages';

const {writeFile, share} = vi.hoisted(() => ({writeFile: vi.fn(), share: vi.fn()}));
vi.mock('@capacitor/filesystem', () => ({Directory:{Cache:'CACHE'}, Filesystem:{writeFile}}));
vi.mock('@capacitor/share', () => ({Share:{share}}));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('limits the title and rejects oversized files before reading their contents', async () => {
  const paper = createDocument('ruled');
  const file = new File([serializeDocument(paper)], 'A'.repeat(90) + '.JSON');
  expect(await fromFile(file)).toMatchObject({title:'A'.repeat(80), paper});
  Object.defineProperty(file, 'size', {value:64 * 1024 * 1024 + 1});
  const read = vi.spyOn(file, 'text');
  await expect(fromFile(file)).rejects.toThrow('64 MB');
  expect(read).not.toHaveBeenCalled();
});

it('downloads a safe SVG filename, then releases the object URL', async () => {
  vi.useFakeTimers();
  const revokeObjectURL = vi.fn();
  const createObjectURL = vi.fn<(blob: Blob) => string>().mockReturnValue('blob:paper');
  vi.stubGlobal('URL', {createObjectURL, revokeObjectURL});
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  await download(page('../Été?!'), 'svg');
  expect(click.mock.instances[0]).toMatchObject({download:'Été.svg', href:'blob:paper'});
  expect(await createObjectURL.mock.calls[0][0].text()).toContain('<svg');
  expect(revokeObjectURL).not.toHaveBeenCalled();
  vi.advanceTimersByTime(30000);
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:paper');
});

it('shares an editable backup from a unique native cache path', async () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
  writeFile.mockResolvedValue({uri:'file:///cache/Paper.json'});
  const item = page('?!', createDocument('grid'));
  await download(item, 'json');
  expect(writeFile).toHaveBeenCalledWith({
    path:expect.stringMatching(/^[\da-f-]+\/Paper\.json$/),
    data:btoa(serializeDocument(createDocument('grid'))), directory:'CACHE', recursive:true,
  });
  expect(share).toHaveBeenCalledWith({files:['file:///cache/Paper.json'], title:'Paper.json'});
});

it('never offers an unreadable backup to the native share sheet', async () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
  vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
    this.dispatchEvent(new ProgressEvent('error'));
  });
  await expect(download(page(), 'json')).rejects.toBeNull();
  expect(writeFile).not.toHaveBeenCalled();
  expect(share).not.toHaveBeenCalled();
});

it('rejects a failed PNG render before requesting a download', async () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click');
  await expect(download(page(), 'png')).rejects.toThrow('working browser canvas');
  expect(click).not.toHaveBeenCalled();
});

it('sends the editable canvas to the web share sheet',async ()=>{
  const send=vi.fn();
  vi.stubGlobal('navigator',{share:send});
  await exportCanvas(page('Hills!',newCanvas()),{format:'paper'},true);
  expect(send).toHaveBeenCalledWith({title:'Hills!',files:[expect.objectContaining({name:'Hills.json',type:'application/json'})]});
});
