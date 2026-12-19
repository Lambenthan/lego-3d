import {creditArtifacts} from './credits.mjs';
import {firstView} from './first-view.mjs';
import {packedGeometry} from './coordinates.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, openSync, closeSync, writeFileSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';

const read = name => readFileSync('public/' + name);
const json = path => JSON.parse(readFileSync(path));
const catalog = json('src/data/model-catalog.json');
const guides = new Set(json('src/data/assembly-flow-index.json'));
const revision = createHash('sha256').update(JSON.stringify(catalog)).update(JSON.stringify([...guides])).digest('hex');
mkdirSync('release', {recursive:true});

function writer(name) {
  const target = 'release/' + name + '.brk';
  const fd = openSync(target + '.tmp', 'w');
  let pos = 0;
  const digest = createHash('sha256');
  const files = Object.create(null), models = Object.create(null);
  function add(key, data, compress = false) {
    if (files[key]) return;
    const bytes = compress ? gzipSync(data, {level:9}) : data;
    const hash = createHash('sha256').update(bytes).digest('base64url');
    files[key] = [pos, bytes.length, hash, compress ? 1 : 0];
    writeFileSync(fd, bytes);
    if (name === "library") digest.update(bytes);
    pos += bytes.length;
  }
  function model(id) {
    const path = '/ldraw/compiled/' + id + '.json.gz';
    const buf = read(path);
    const plan = JSON.parse(gunzipSync(buf));
    if (plan.spec.slug !== id) throw Error(id);
    const keys = [path];
    add(path, buf);
    if (guides.has(id)) {
      const flow = '/ldraw/assembly-flow/' + id + '.json.gz';
      add(flow, read(flow));
      keys.push(flow);
    }
    for (const hash of new Set(plan.parts.map(p => p.meshAsset).filter(Boolean))) {
      const key = '/ldraw/geometry/' + hash + '.json.gz';
      if (!files[key]) add(key, packedGeometry(hash));
      keys.push(key);
    }
    models[id] = keys;
    add('/quick/'+id+'.bin',readFileSync('release/quick/'+id+'.bin'));
  }
  function finish() {
    const index = gzipSync(JSON.stringify({revision,files,models}));
    const footer = Buffer.from('0000BRK1');
    footer.writeUInt32LE(index.length);
    writeFileSync(fd,index);
    writeFileSync(fd,footer);
    closeSync(fd);
    renameSync(target + '.tmp', target);
    if (name === 'library') writeFileSync('library.sha256',digest.update(index).update(footer).digest('hex') + '  release/library.brk\n');
    console.log(name, Object.keys(models).length, 'models, bytes', pos + index.length + 8);
  }
  return {add, model, finish};
}

if (process.argv.includes('--web')) {
  const site = writer('web');
  for (const path of readdirSync('out',{recursive:true,withFileTypes:true})) {
    if (!path.isFile()) continue;
    const key = (path.parentPath + '/' + path.name).replaceAll('\\','/').slice(3);
    if (/^\/(ldraw|omr|thumbs|model-previews|brand)\//.test(key)) continue;
    if (!/\.(html|txt|css|js|woff|png|ico|svg|json)$/.test(key)) continue;
    let content=readFileSync('out' + key);
    if(key==='/index.html') content=Buffer.from(firstView(content.toString()));
    site.add(key, content, /\.(html|txt|css|js|json|svg)$/.test(key));
  }
  site.finish();
  process.exit(0);
}
if (!process.argv.includes('--starter')) {
  const full = writer('library');
  for (const {id} of catalog) full.model(id);
  for (const file of readdirSync('public/ldraw/textures')) {
    if (file.endsWith('.png')) full.add('/ldraw/textures/' + file, read('ldraw/textures/' + file));
  }
  full.finish();
}
if (!process.argv.includes('--library')) {
  const small = writer('starter');
  for (const id of ['21318-1','10349-1','7808-1','4837-1','4838-1']) small.model(id);
  const primary = new Set();
  for (const row of catalog) {
    const group = row.setNumber ?? row.id.split('-')[0];
    if (primary.has(group)) continue;
    primary.add(group);
    const key = '/thumbs/' + row.id + '.avif';
    small.add(key,read(key));
  }
  for (const id of ['21318-1','10276-1','10294-1']) for (const mode of ['line','color']) {
    const key = '/thumbs/' + id + '-' + mode + '.avif';
    small.add(key,read(key));
  }
  small.add('/thumbs/little-cabin.avif',read('thumbs/little-cabin.avif'));
  for (const key of ['ldraw/dependencies.json',
    'ldraw/library/CAlicense.txt','ldraw/library/CALicense4.txt','ldraw/library/CAreadme.txt',
    'ldraw/physical-motion-LICENSE.md','ldraw/physical-motion-source.json']) {
    if (!existsSync('public/' + key)) throw Error('Missing credit: ' + key);
    small.add('/' + key, read(key), true);
  }
  const credits = creditArtifacts(catalog, json('public/omr/import-report.json'));
  small.add('/ldraw/ATTRIBUTION.md', Buffer.from(credits.attribution), true);
  small.add('/ldraw/ATTRIBUTION.html', Buffer.from(credits.page), true);
  small.add('/omr/import-report.json', Buffer.from(JSON.stringify(credits.report)), true);
  small.finish();
}
