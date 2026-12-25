import { check } from '../core/document.js';
import type { Pixels } from './pictures.js';

export const bmp = (image: Pixels) => {
  const { width, height, data } = image;
  const stride = Math.ceil((width * 3) / 4) * 4;
  const bytes = new Uint8Array(54 + stride * height);
  const view = new DataView(bytes.buffer);
  const field = (i: number, n: number) => {
    view.setUint32(i, n, true);
  };
  bytes.set([66, 77]);
  field(2, bytes.length);
  field(10, 54);
  field(14, 40);
  field(18, width);
  field(22, height);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  field(34, bytes.length - 54);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = ((height - 1 - y) * width + x) * 4;
      bytes.set([data[i + 2], data[i + 1], data[i]], 54 + y * stride + x * 3);
    }
  return new Blob([bytes], { type: 'image/bmp' });
};
const tags = 11,
  header = 2 + tags * 12 + 4 + 8;
const directory = (view: DataView, start: number, image: Pixels) => {
  const { width, height, data } = image;
  let offset = start + 2;
  view.setUint16(start, tags, true);
  const field = (tag: number, value: number, type = 3) => {
    view.setUint16(offset, tag, true);
    view.setUint16(offset + 2, type, true);
    view.setUint32(offset + 4, tag === 258 ? 4 : 1, true);
    view.setUint32(offset + 8, value, true);
    offset += 12;
  };
  field(256, width, 4);
  field(257, height, 4);
  field(258, start + header - 8);
  field(259, 1);
  field(262, 2);
  field(273, start + header, 4);
  field(277, 4);
  field(278, height, 4);
  field(279, data.length, 4);
  field(284, 1);
  field(338, 2);
  const end = start + header + data.length;
  view.setUint32(offset, end === view.byteLength ? 0 : end, true);
  for (let i = 0; i < 4; i++) view.setUint16(offset + 4 + i * 2, 8, true);
};
export const tiff = (images: Pixels[]) => {
  const size = images.reduce((n, image) => n + header + image.data.length, 8);
  check(size <= 268435456, 'EXPORT_FAILED', 'TIFF too large');
  const bytes = new Uint8Array(size);
  bytes.set([73, 73, 42, 0, 8, 0, 0, 0]);
  let offset = 8;
  for (const image of images) {
    directory(new DataView(bytes.buffer), offset, image);
    bytes.set(image.data, offset + header);
    offset += header + image.data.length;
  }
  return new Blob([bytes], { type: 'image/tiff' });
};
