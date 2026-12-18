import {unpack} from './unpack.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { openPack } from './archive.mjs';

const root = 'release/pages';
const lib = openPack(process.argv.includes('--lite') ? 'release/starter.brk' : 'release/library.brk');
const seen = new Set();
let checked = 0;
for (const [id,keys] of Object.entries(lib.models)) {
  const quick = readFileSync(root+'/quick/'+id+'.bin');
  const {xyz,rgb}=unpack(Uint8Array.from(gunzipSync(quick)).buffer);
  assert.ok(xyz.length>0&&xyz.length===rgb.length&&xyz.length%9===0&&xyz.every(Number.isFinite),id);
  const bundle = readFileSync(root + '/bundle/' + id + '.bin');
  let offset = 0;
  for (const key of keys) {
    const size = bundle.readUInt32LE(offset);
    offset += 4;
    const frame = bundle.subarray(offset,offset+size);
    offset += size;
    if (frame[0] !== 123) {
      assert.ok(frame.equals(lib.get(key)),key);
    } else {
      const {base, colors} = JSON.parse(frame);
      const path = '/ldraw/geometry/' + base + '.json.gz';
      if (!seen.has(path)) {
        assert.ok(readFileSync(root+path).equals(lib.get(path)),path);
        seen.add(path);
      }
      if (!colors) assert.equal(path,key);
      else if (!seen.has(key)) {
        const data = JSON.parse(gunzipSync(lib.get(path)));
        data.color=colors.at(-1);
        data.meshes.forEach((mesh,i)=>{ mesh.color=colors[i]; });
        assert.equal(JSON.stringify(data)===gunzipSync(lib.get(key)).toString(),true,key);
        seen.add(key);
      }
    }
    checked++;
  }
  assert.equal(offset,bundle.length);
}
for (const key of Object.keys(lib.files)) if (key.startsWith('/ldraw/textures/') || key.startsWith('/quick/'))
  assert.ok(readFileSync(root+key).equals(lib.get(key)),key);
console.log('PASS',Object.keys(lib.models).length,'models,',checked,'frames, interactive previews and textures');
