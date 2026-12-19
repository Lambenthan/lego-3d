import {readFileSync} from 'node:fs';

const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function modelCredits(catalog, text = readFileSync('public/ldraw/ATTRIBUTION.md','utf8')) {
  const byId=new Map(catalog.map(m=>[m.id,m]));
  const rows=[];
  for(const row of text.split('\n')){
    if(!row.startsWith('| ['))continue;
    const match=/^\| \[([^\]]+)\]\([^)]+\) \| (.*?) \| (.*?) \| \[OMR\]\((https:\/\/library\.ldraw\.org\/omr\/sets\/\d+)\) \|$/.exec(row);
    if(!match)throw Error('Unexpected attribution row '+row);
    const [,id,author,license,source]=match;
    const model=byId.get(id);
    if(!model)throw Error('Unknown attribution '+id);
    rows.push('<tr><td><a href="'+source+'">'+escape(id)+'</a></td><td>'+escape(model.name)+'</td><td>'+escape(author)+'</td><td>'+escape(license||model.license)+'</td></tr>');
    byId.delete(id);
  }
  if(byId.size)throw Error('Missing model credits');
  return Buffer.from(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>模型与零件署名 | LBricks</title>
<style>body{max-width:1080px;margin:40px auto;padding:0 20px;color:#20252b;font:16px/1.65 system-ui,sans-serif}a{color:#165389}div{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:10px;border-bottom:1px solid #ddd}th{background:#f3cc32;white-space:nowrap}</style>
<a href="../">返回 LBricks</a><h1>模型与零件署名</h1>
<p>LBricks 是独立的社区模型浏览与拼搭项目，LEGO® 是 LEGO 集团的商标。LEGO 集团未赞助、授权或背书本项目。模型步骤由社区提供。本站将零件几何数据压缩、生成三维预览和中文拼搭动画。点击套装编号可查看原始模型来源。</p>
<p>应用基于 Bygga，保留 <a href="../LICENSE.txt">MIT 许可</a>和<a href="../NOTICE.txt">版权声明</a>。模型及零件采用各自标注的许可。查阅 <a href="library/CAlicense.txt">CCAL 2.0</a>、<a href="library/CALicense4.txt">CC BY 4.0</a>、<a href="library/CAreadme.txt">LDraw 说明</a>、<a href="dependencies.json">零件作者与来源</a>以及<a href="../omr/import-report.json">模型导入与缺口记录</a>。</p>
<p>连接、运动和装配视角数据源于 Roland Melkert 和贡献者的 <a href="https://github.com/RolandMelkert/LDCadShadowLibrary">LDCad Shadow Library</a>，并使用 James Jessiman 创作的 LDraw stud4.dat 几何信息，衍生数据采用 <a href="physical-motion-LICENSE.md">CC BY-SA 4.0</a>。<a href="physical-motion-source.json">版本与修改说明</a> · <a href="ATTRIBUTION.md">原始署名清单</a></p>
<div><table><thead><tr><th>编号</th><th>名称</th><th>作者</th><th>许可</th></tr></thead><tbody>${rows.join('\n')}</tbody></table></div></html>`);
}
