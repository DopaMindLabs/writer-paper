import { Capacitor } from '@capacitor/core';
import { afterEach, expect, it, vi } from 'vitest';
import { newCanvas, serializeDrawing } from '@dopamindlabs/writer-paper/drawing';
import { exportCanvas, fromFile } from './files';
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
  const paper = newCanvas({paper:{style:'ruled'}});
  const file = new File([serializeDrawing(paper)], 'A'.repeat(90) + '.JSON');
  expect(await fromFile(file)).toMatchObject({title:'A'.repeat(80), paper});
  Object.defineProperty(file, 'size', {value:64 * 1024 * 1024 + 1});
  const read = vi.spyOn(file, 'text');
  await expect(fromFile(file)).rejects.toThrow('64 MB');
  expect(read).not.toHaveBeenCalled();
});

it('downloads a safe filename, then releases the object URL', async () => {
  vi.useFakeTimers();
  const revokeObjectURL = vi.fn();
  const createObjectURL = vi.fn<(blob: Blob) => string>().mockReturnValue('blob:paper');
  vi.stubGlobal('URL', {createObjectURL, revokeObjectURL});
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  await exportCanvas(page('../Été?!', newCanvas()), {format:'paper'});
  expect(click.mock.instances[0]).toMatchObject({download:'Été.json', href:'blob:paper'});
  expect(await createObjectURL.mock.calls[0][0].text()).toContain('"version":2');
  expect(revokeObjectURL).not.toHaveBeenCalled();
  vi.advanceTimersByTime(30000);
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:paper');
});

it('shares an editable backup from a unique native cache path', async () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
  writeFile.mockResolvedValue({uri:'file:///cache/Paper.json'});
  const item = page('?!', newCanvas());
  await exportCanvas(item, {format:'paper'});
  expect(writeFile).toHaveBeenCalledWith({
    path:expect.stringMatching(/^[\da-f-]+\/Paper\.json$/),
    data:btoa(serializeDrawing(item.paper)), directory:'CACHE', recursive:true,
  });
  expect(share).toHaveBeenCalledWith({files:['file:///cache/Paper.json'], title:'Paper.json'});
});

it('never offers an unreadable backup to the native share sheet', async () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
  vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
    this.dispatchEvent(new ProgressEvent('error'));
  });
  await expect(exportCanvas(page('Notes', newCanvas()), {format:'paper'})).rejects.toBeNull();
  expect(writeFile).not.toHaveBeenCalled();
  expect(share).not.toHaveBeenCalled();
});

it('rejects a failed PNG render before requesting a download', async () => {
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click');
  await expect(exportCanvas({...page('Notes', newCanvas()), frame:1}, {format:'png'})).rejects.toThrow('Unknown frame');
  expect(click).not.toHaveBeenCalled();
});

it('sends the editable canvas to the web share sheet',async ()=>{
  const send=vi.fn();
  vi.stubGlobal('navigator',{share:send});
  await exportCanvas(page('Hills!',newCanvas()),{format:'paper'},true);
  expect(send).toHaveBeenCalledWith({title:'Hills!',files:[expect.objectContaining({name:'Hills.json',type:'application/json'})]});
});
