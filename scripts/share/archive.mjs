// Random access to original compressed resources. Only the index is read at startup.
import { openSync, readSync, fstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

export function openPack(path) {
  const fd = openSync(path, 'r');
  const size = fstatSync(fd).size;
  function read(offset, length) {
    if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) ||
        offset < 0 || length < 0 || length > 128 * 1024 * 1024 || offset + length > size)
      throw Error('Invalid resource bounds');
    const data = Buffer.alloc(length);
    for (let pos = 0; pos < length;) {
      const n = readSync(fd, data, pos, length - pos, offset + pos);
      if (!n) throw Error('Truncated resource');
      pos += n;
    }
    return data;
  }
  const footer = read(size - 8, 8);
  if (footer.toString('ascii', 4) !== 'BRK1') throw Error('Invalid Brickly pack');
  const n = footer.readUInt32LE();
  const index = JSON.parse(gunzipSync(read(size - n - 8, n), {maxOutputLength: 32 * 1024 * 1024}));
  function get(key) {
    const [offset, length, hash] = index.files[key];
    const data = read(offset, length);
    if (createHash('sha256').update(data).digest('base64url') !== hash) throw Error('Resource damaged: ' + key);
    return data;
  }
  return { ...index, get };
}
