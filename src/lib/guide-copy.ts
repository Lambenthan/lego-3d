import { modelName } from './model-catalog';
import type { Locale, Translate } from './i18n';
import type { PartType, Plan } from './types';

type GuideStep = Plan['steps'][number];

export function guideStepTitle(plan: Plan, step: GuideStep, t: Translate) {
  if (!step.sourceStep) return t(step.title);
  if (step.kind === 'join') return t('装入子装配');
  const [, name, index] = /^(.*) · (\d+)$/.exec(step.title) ?? [];
  return name ? `${t(name === plan.spec.name ? modelName(plan.spec.slug, name) : name)} · ${index}` : t(step.title || plan.spec.name);
}

/** Keep guide copy focused on the assembly action; source metadata stays in the model record. */
export function guideStepDetail(step: GuideStep, t: Translate) {
  if (step.sourceStep) {
    return t(step.kind === 'join'
      ? '先完成旁边的子装配，再按模型中的方向放回主体。'
      : '按本步清单添加零件，拖动模型核对朝向。');
  }
  return step.detail ? t(step.detail) : undefined;
}

export function guideAssemblyNote(t: Translate, locale: Locale, note?: string, underside = false, continuing = false) {
  const noteMessage = note?.startsWith('本步含路径不明确的组件') ? '对照模型定位零件，并核对连接面。' : note;
  const translated = noteMessage && t(noteMessage);
  // Some model packs contain free-form notes. The structured assembly checks
  // provide localized guidance when there is no translation for an old note.
  const action = translated && (locale === 'zh-CN' || !/\p{Script=Han}/u.test(noteMessage!) || translated !== noteMessage)
    ? translated
    : undefined;
  return underside
    ? [t(continuing ? '保持底面朝上，继续安装本步零件。' : '把组件翻过来，让底部连接面朝上。'), action].filter(Boolean).join(' ')
    : action;
}

export function guidePartName(part: PartType, t: Translate) {
  if (part.ldraw) return part.name;
  const match = /^([^·]+) · (\d+ × \d+) (.+)$/.exec(part.name);
  return match ? `${t(match[1])} · ${match[2]} ${t(match[3])}` : t(part.name);
}

export function guidePartSize(part: PartType, t: Translate) {
  const match = /^(\d+) × (\d+) 凸点$/.exec(part.sizeCaption ?? '');
  return match ? t('{0} × {1} 凸点', match[1], match[2]) : part.sizeCaption;
}
