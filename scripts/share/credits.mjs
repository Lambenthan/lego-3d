const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const escapeCell = value => value.replaceAll('|', '\\|');

// These assemblies have a separately authored submodel in the pinned source.
const additionalAuthors = new Map([
  ['40782-1', 'Philippe Hurbain [Philo]'],
  ['40783-1', 'Philippe Hurbain [Philo]'],
  ['7808-1', 'Ken Drew [Ken]'],
]);

export function creditArtifacts(catalog, report) {
  const models = new Map(report.entries.flatMap(entry => entry.models.map(model => [model.id, model])));
  const markdown = [];
  const html = [];

  for (const model of catalog) {
    const record = models.get(model.id);
    const header = record?.sectionAttribution?.[0];
    const hasSource = /^https:\/\/library\.ldraw\.org\/omr\/sets\/\d+$/.test(model.sourceUrl);
    if (!header?.author || !header.license || !hasSource || record.sourceUrl !== model.sourceUrl) {
      throw Error('Missing or mismatched pinned model credits: ' + model.id);
    }

    // The old summary used the OMR listing metadata, which sometimes named
    // the uploader. Use the actual model header from the packaged snapshot.
    const additionalAuthor = additionalAuthors.get(model.id);
    if (additionalAuthor && !record.sectionAttribution.some(section => section.author === additionalAuthor)) {
      throw Error('Missing credited submodel author: ' + model.id);
    }
    record.author = [header.author, additionalAuthor].filter(Boolean).join('; ');
    record.license = header.license;
    const fields = [model.id, record.name || model.name, record.author, record.license];
    markdown.push('| ' + [...fields.map(escapeCell), '[LDraw OMR](' + model.sourceUrl + ')'].join(' | ') + ' |');
    html.push('<tr><td><a href="' + escape(model.sourceUrl) + '">' + escape(model.id) + '</a></td>' +
      fields.slice(1).map(field => '<td>' + escape(field) + '</td>').join('') + '</tr>');
  }

  const attribution = [
    '# LBricks model and part credits',
    '',
    'Author names and license notices below are taken from the pinned LDraw source files used by the distributed models.',
    '',
    'See the [import report](../omr/import-report.json) for the exact model file URLs and hashes, per-section model and embedded geometry credits, and recorded modifications and source limitations. See the [part dependency list](dependencies.json) for the authors, licenses, URLs, and hashes of referenced parts.',
    '',
    '[LDraw part library notes](library/CAreadme.txt) · [CC BY 2.0](library/CAlicense.txt) · [CC BY 4.0](library/CALicense4.txt)',
    '',
    'Connection, motion, and assembly-view data is adapted from the [LDCad Shadow Library](https://github.com/RolandMelkert/LDCadShadowLibrary) by Roland Melkert and contributors and uses geometry from James Jessiman’s LDraw stud4.dat. Its [CC BY-SA 4.0 notice](physical-motion-LICENSE.md) and [source record](physical-motion-source.json) cover that derived data. The application retains the [Bygga MIT license](../LICENSE.txt).',
    '',
    '| Model | Name | Model author(s) | Pinned source license | Source |',
    '|---|---|---|---|---|',
    ...markdown,
    '',
  ].join('\n');

  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Model and part credits | LBricks</title>
<style>body{max-width:1080px;margin:40px auto;padding:0 20px;color:#20252b;font:16px/1.65 system-ui,sans-serif}a{color:#165389}div{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:10px;border-bottom:1px solid #ddd}th{background:#f3cc32;white-space:nowrap}</style></head>
<body><a href="../">Back to LBricks</a><h1>Model and part credits</h1>
<p>LBricks is an independent community model viewer and building guide. LEGO® is a trademark of the LEGO Group, which does not sponsor, authorize, or endorse this project. LBricks compiles model geometry and community steps into previews and interactive assembly views.</p>
<p>Model authors and licenses below come from the pinned source files. For per-section credits, source hashes, changes, and known gaps, see the <a href="../omr/import-report.json">model import report</a> and <a href="dependencies.json">part dependency list</a>. <a href="ATTRIBUTION.md">Download the model credits</a>.</p>
<p>The application is based on Bygga and retains its <a href="../LICENSE.txt">MIT license</a> and <a href="../NOTICE.txt">copyright notices</a>. See the <a href="library/CAreadme.txt">LDraw license notes</a>, <a href="library/CAlicense.txt">CC BY 2.0</a>, and <a href="library/CALicense4.txt">CC BY 4.0</a>.</p>
<p>Connection, motion, and assembly-view data is derived from the <a href="https://github.com/RolandMelkert/LDCadShadowLibrary">LDCad Shadow Library</a> by Roland Melkert and contributors and LDraw stud4.dat geometry by James Jessiman. See its <a href="physical-motion-LICENSE.md">CC BY-SA 4.0 notice</a> and <a href="physical-motion-source.json">source and changes</a>.</p>
<div><table><thead><tr><th>Model</th><th>Name</th><th>Model author(s)</th><th>Pinned source license</th></tr></thead><tbody>${html.join('\n')}</tbody></table></div></body></html>`;

  return { attribution, page, report };
}
