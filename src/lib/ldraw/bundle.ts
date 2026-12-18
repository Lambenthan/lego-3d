import { quickView } from '@/lib/quick';
import { asset } from '@/lib/asset';
// Static exports use individual files. The portable server also supports one
// streamed response per model, with the exact same compressed resources.
export function packMode() {
  return typeof document === 'undefined' ? undefined :
    document.querySelector<HTMLMetaElement>('meta[name="brickly-pack"]')?.content;
}

export function installed(id:string) {
  const mode = packMode();
  return !mode || mode === 'all' || id === 'little-cabin' || mode.split(',').includes(id);
}

export async function openBundle(id:string, signal?:AbortSignal) {
  if (!packMode()) return;
  if (!installed(id)) throw Error('这款模型需要完整模型库。将 library.brk 放入 release 文件夹，重启后即可拼搭。');
  const response = await quickView()?.take(id,signal) ?? await fetch(asset('/bundle/' + encodeURIComponent(id) + '.bin'), {signal});
  if (!response.ok || !response.body) throw Error('模型包载入失败，请检查资源后重试。');
  const reader = response.body.getReader();
  let chunk:Uint8Array = new Uint8Array();
  async function read(size:number) {
    const bytes = new Uint8Array(size);
    for (let offset=0; offset<size;) {
      if (!chunk.length) {
        const next = await reader.read();
        if (next.done) throw Error('模型包不完整，请重新载入。');
        chunk = next.value;
      }
      const count = Math.min(chunk.length,size-offset);
      bytes.set(chunk.subarray(0,count),offset);
      chunk = chunk.subarray(count);
      offset += count;
    }
    return bytes;
  }
  return {
    async frame() {
      const size = new DataView((await read(4)).buffer).getUint32(0,true);
      if (!size || size > 128*1024*1024) throw Error('模型资源长度异常。');
      return read(size);
    },
    async finish() {
      if (chunk.length || !(await reader.read()).done) throw Error('模型包版本不匹配。');
    },
    close() { return reader.cancel().catch(()=>{}); }
  };
}
