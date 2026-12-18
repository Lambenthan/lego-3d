/** Keep guide copy focused on the assembly action; source metadata stays in the model record. */
export function guideStepDetail(detail?: string) {
  return detail?.replace(/^社区文件[\s\S]*?，源步骤 \d+。\s*/, '').trim();
}

export function guideAssemblyNote(note?: string, underside=false, continuing=false) {
  const action=note?.startsWith('本步含路径不明确的组件')?'对照模型定位零件，并核对连接面。':note;
  return underside?(continuing?'保持底面朝上，继续安装本步零件。':'把组件翻过来，让底部连接面朝上。')+(action?' '+action:''):action;
}
