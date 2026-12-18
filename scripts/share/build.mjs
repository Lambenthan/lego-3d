// Build in an isolated directory so Next never copies the offline source library.
import { gzipSync } from 'node:zlib';
import { readFileSync,writeFileSync,cpSync, mkdirSync, mkdtempSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const pages = process.argv.includes('--pages');
const base = pages ? (process.env.NEXT_PUBLIC_BASE_PATH || '') : '';
if (base && !/^\/[\w.-]+$/.test(base)) throw Error('Expected a single repository path');
mkdirSync('release',{recursive:true});
const temp = mkdtempSync(resolve('release','build-'));
function run(file,args) {
  const proc=spawnSync(process.execPath,[resolve(file),...args],{
    cwd:temp,stdio:'inherit',env:{...process.env,NEXT_PUBLIC_BASE_PATH:base}
  });
  if (proc.status!==0) throw Error('Build failed: '+file);
}
try {
  for(const f of ['src','package.json','next.config.ts','tsconfig.json']) cpSync(f,join(temp,f),{recursive:true});
  // The static host may serve JS without transfer compression. Bundle the
  // repeated catalog fields once, retaining every source and license verbatim.
  const catalog=join(temp,'src/data/model-catalog.json');
  const data=JSON.stringify(JSON.parse(readFileSync(catalog)));
  const packed=gzipSync(data,{level:9}).toString('base64');
  writeFileSync(join(temp,'src/lib/catalog-data.ts'),`import { gunzipSync } from 'fflate';
export default JSON.parse(new TextDecoder().decode(gunzipSync(Uint8Array.from(atob('${packed}'),c=>c.charCodeAt(0)))));`);
  mkdirSync(join(temp,'public'));
  for(const name of ['LICENSE.txt','NOTO-SANS-OFL.txt','NOTO-SANS-DISPLAY-OFL.txt','icon-192.png','icon-512.png','icon-maskable-512.png']) {
    if(existsSync('public/'+name)) copyFileSync('public/'+name,join(temp,'public',name));
  }
  copyFileSync('NOTICE',join(temp,'public','NOTICE.txt'));
  run('node_modules/next/dist/bin/next',['build']);
  run('scripts/share/pack.mjs',['--web']);
  copyFileSync(join(temp,'release/web.brk'),pages?'release/pages-web.brk':'release/web.brk');
} finally {
  rmSync(temp,{recursive:true,force:true});
}
