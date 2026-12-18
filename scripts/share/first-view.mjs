import {readFileSync} from 'node:fs';
import {unpack} from './unpack.mjs';

// Let the small interactive model have the connection first on a direct
// link. The normal home route starts loading its CSS and scripts immediately.
function loadApp(){
  const template=document.getElementById('brick-resources');
  const resources=[...template.content.children];
  template.remove();
  function load(){
    for(const item of resources){
      if(item.as==='image' && new URLSearchParams(location.search).has('model'))continue;
      if(item.tagName==='SCRIPT'){
        const script=document.createElement('script');
        for(const {name,value} of item.attributes)script.setAttribute(name,value);
        script.fetchPriority='low';
        document.head.appendChild(script);
      }else{
        if(item.rel==='stylesheet' && !window.brickQuick?.first)item.setAttribute('blocking','render');
        document.head.appendChild(item);
      }
    }
  }
  // Let the model paint before installing the main stylesheets.
  if(window.brickQuick?.first)window.brickQuick.first.then(()=>{
    const timer=setTimeout(start,140);
    let loaded=false;
    function start(){
      if(loaded)return;
      loaded=true;clearTimeout(timer);load();
    }
    requestAnimationFrame(()=>requestAnimationFrame(start));
  },load);
  else load();
}

export function firstView(html){
  const early=readFileSync(new URL('./early.js',import.meta.url),'utf8').replace('/* unpack */',()=>unpack.toString());
  const headEnd=html.indexOf('</head>');
  const resources=[];
  const head=html.slice(0,headEnd)
    .replace(/<link rel="preload" [^>]*as="(font|script)"[^>]*>/g,'')
    .replace(/<link rel="(preload|stylesheet)" [^>]*>|<script src="[^"]+"[^>]*><\/script>/g,tag=>{
      resources.push(tag);return '';
    })
    .replace('<meta charSet="utf-8"/>',match=>match+'<script>'+early+'</script>');
  if(!head.includes('brickly-rotatable')||!resources.some(tag=>tag.includes('stylesheet'))||!resources.some(tag=>tag.startsWith('<script')))throw Error('Unexpected static HTML');
  return head+'<template id="brick-resources">'+resources.join('')+'</template>'+
    '<noscript>'+resources.filter(tag=>tag.includes('stylesheet')).join('')+'</noscript>'+
    '<script>('+loadApp.toString()+')()</script>'+html.slice(headEnd);
}
