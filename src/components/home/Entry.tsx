'use client';
import { useSearchParams } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { quickView } from '@/lib/quick';
import dynamic from 'next/dynamic';
import Home from './Home';

const GuideApp = dynamic(() => import('../guide/GuideApp'), {
  loading: () => <main className="model-load" role="status">正在打开拼搭指南…</main>,
});

export default function Entry() {
  const params=useSearchParams();
  const model=params.get('model');
  useLayoutEffect(()=>{
    quickView()?.open(model);
    return ()=>{ if(model) quickView()?.close(model); };
  },[model]);
  return model ? <GuideApp key={model} modelId={model}/> :
    <Home query={params.get('q')??''} category={params.get('category')??'all'} year={params.get('year')??'all'} pieces={params.get('pieces')??'all'} sort={params.get('sort')??'year-desc'}/>;
}
