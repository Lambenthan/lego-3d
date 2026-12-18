'use client';

// Adapted from Bygga's model showcase. MIT, see LICENSE.
import { useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { installed } from '@/lib/ldraw/bundle';
import { MODELS, modelHref, previewPath } from '@/lib/model-catalog';
import { IArrowRight } from '../art/Icons';

const SHOW = [
  {id:'21318-1', title:'树屋', description:'从树干与枝叶到高架小屋，一步步搭出层次丰富的树上世界。'},
  {id:'10294-1', title:'泰坦尼克号', description:'从船体骨架到多层甲板，挑战大型船模的结构与细节。'},
  {id:'10276-1', title:'罗马斗兽场', description:'层层砌起拱门与环形看台，在上千个步骤中重现宏伟建筑。'},
] as const;
const MODES = { color: '彩色', line: '线稿' } as const;

export default function HeroStage({snapshot=false}:{snapshot?:boolean}) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<'color' | 'line'>('color');
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const models = SHOW.map(feature => ({...MODELS.find(model => model.id === feature.id)!, ...feature}));
  const model = models[index];
  function pick(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % models.length;
    else if (event.key === 'ArrowLeft') next = (current + models.length - 1) % models.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = models.length - 1;
    else return;
    event.preventDefault();
    setIndex(next);
    refs.current[next]?.focus();
  }
  return <section className="catalog-feature" aria-labelledby="featured-title"><div className="feature-body" id="featured-product" role="tabpanel" aria-labelledby={`featured-tab-${model.id}`}>
    <div className="feature-copy"><p className="feature-kicker">高阶精选</p><h1 id="featured-title">{model.title}</h1><p className="feature-description">{model.description}</p><dl className="feature-specs"><div><dt>套装编号</dt><dd>{model.id.split('-')[0]}</dd></div><div><dt>教程零件</dt><dd>{model.parts.toLocaleString('zh-CN')}<span> 块</span></dd></div><div><dt>教程步数</dt><dd>{model.steps}<span> 步</span></dd></div></dl><Link href={modelHref(model.id)} className="catalog-button" prefetch={false} aria-label={installed(model.id)?`查看${model.title}拼搭指南`:'需完整模型库'}><span className="feature-label-full">{installed(model.id)?'查看拼搭指南':'需完整模型库'}</span><span className="feature-label-short">{installed(model.id)?'查看指南':'需完整库'}</span><IArrowRight className="od-icon"/></Link></div>
    <div className="feature-visual"><div className="feature-visual-top"><span>3D 模型预览</span><div className="feature-mode-switch" role="group" aria-label="模型预览显示方式">{(['color', 'line'] as const).map(value => <button type="button" key={value} className={mode === value ? 'is-selected' : ''} aria-pressed={mode === value} onClick={() => setMode(value)}>{MODES[value]}</button>)}</div></div><div className="feature-image" key={`${model.id}-${mode}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={previewPath(model.id, mode)} alt={`${model.title}的完整${MODES[mode]}模型预览`} width={1080} height={780} loading={snapshot?"lazy":"eager"} fetchPriority={index === 0 && mode === 'color' ? 'high' : 'auto'} decoding="async"/>
    </div></div>
  </div><div className="feature-bottom"><span className="feature-page-number">0{index + 1} / 0{models.length}</span><div className="feature-tabs" role="tablist" aria-label="精选套装">{models.map((item, itemIndex) => <button type="button" ref={element => { refs.current[itemIndex] = element; }} id={`featured-tab-${item.id}`} role="tab" key={item.id} aria-selected={index === itemIndex} aria-controls="featured-product" tabIndex={index === itemIndex ? 0 : -1} className={index === itemIndex ? 'is-selected' : ''} onClick={() => setIndex(itemIndex)} onKeyDown={event => pick(event, itemIndex)}>{item.title}</button>)}</div></div></section>;
}
