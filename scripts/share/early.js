// Inlined at the start of the exported page so the first model does not
// depend on the Next runtime, Three.js or the full instruction library.
(() => {
  const base = new URL('./',location.href);
  const mode = document.querySelector('meta[name="brickly-pack"]')?.content;
  if (!mode) return;
  const allowed = id => id && id !== 'little-cabin' && /^[\w-]+$/.test(id) &&
    (mode==='all' || mode.split(',').includes(id));
  const initial = new URL(location.href).searchParams.get('model');
  const previewLabels = {
    'zh-CN': ['可交互三维预览', '返回套装目录', '拖动旋转 · 滚轮或双指缩放', '正在加载精细零件与拼搭指南…', '成品预览'],
    en: ['Interactive 3D preview', 'Back to the set catalog', 'Drag to rotate · Scroll or pinch to zoom', 'Loading detailed pieces and building guide…', 'Completed model'],
    ja: ['操作できる 3D プレビュー', 'セットカタログに戻る', 'ドラッグで回転 · スクロールまたはピンチで拡大・縮小', '詳細なパーツとガイドを読み込んでいます…', '完成モデル'],
  };
  function language() {
    const requested = new URL(location.href).searchParams.get('lang');
    if (Object.hasOwn(previewLabels, requested)) return requested;
    try {
      const saved = localStorage.getItem('lego-3d-language');
      if (Object.hasOwn(previewLabels, saved)) return saved;
    } catch { /* Use the default when storage is unavailable. */ }
    return 'zh-CN';
  }
  const host = new Promise(resolve=>{
    const observer = new MutationObserver(()=>{
      const el=document.getElementById('fast-layer');
      if (el) { observer.disconnect(); resolve(el.attachShadow({mode:'open'})); }
    });
    observer.observe(document.documentElement,{subtree:true,childList:true});
  });
  let active, warm;
  function preload(id) {
    if (!allowed(id) || warm?.id===id) return;
    warm?.controller.abort();
    const controller = new AbortController();
    const data=fetch(new URL('quick/'+id+'.bin',base),{signal:controller.signal,priority:'high'})
      .then(async res=>{
        if(!res.ok) return;
        const stream=res.body.pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
      }).catch(()=>undefined);
    warm={id,data,controller};
  }

  // Expand indexed, quantized surfaces only once. Keep a single GPU buffer
  // per attribute and reuse the same arrays in the detailed viewer.
  /* unpack */
  function compile(gl) {
    const program=gl.createProgram();
    function shader(type,source){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,`#version 300 es
      in vec3 position,color;
      uniform mat3 axes;
      uniform vec3 origin,scale;
      out vec3 p,c;
      void main(){p=axes*position;c=color;gl_Position=vec4((p-origin)*scale,1.);}`);
    shader(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec3 p,c;
      out vec4 frag;
      void main(){
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        float light=.69+.41*max(0.,dot(n,normalize(vec3(-.5,.8,.45))))+.09*n.y;
        frag=vec4(c*light+.035*pow(max(0.,n.z),8.),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL unavailable');
    gl.useProgram(program);
    return program;
  }
  function viewport(state,canvas,gl,program) {
    const {xyz,rgb}=state.geometry;
    for(const [name,array,type] of [['position',xyz,gl.FLOAT],['color',rgb,gl.UNSIGNED_BYTE]]){
      const attr=gl.getAttribLocation(program,name);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);
      gl.vertexAttribPointer(attr,3,type,name==='color',0,0);
      gl.enableVertexAttribArray(attr);
    }
    gl.enable(gl.DEPTH_TEST);
    const uniform=name=>gl.getUniformLocation(program,name);
    const axes=uniform('axes'),origin=uniform('origin'),scale=uniform('scale');
    const stride=3*Math.max(1,Math.floor(xyz.length/18000));
    function draw(){
      state.frame=0;state.last=performance.now();
      const {az,el,zoom}=state;
      const a=Math.sin(az+.62),b=Math.cos(az+.62),s=Math.sin(el+.46),c=Math.cos(el+.46);
      gl.uniformMatrix3fv(axes,false,[b,-a*s,a*c,0,c,s,-a,-b*s,b*c]);
      let l=Infinity,r=-Infinity,t=-Infinity,d=Infinity,f=-Infinity,h=Infinity;
      for(let j=0;j<xyz.length;j+=stride){
        const x=xyz[j],y=xyz[j+1],z=xyz[j+2];
        const u=b*x-a*z,w=a*x+b*z,v=c*y-s*w,k=c*w+s*y;
        l=Math.min(l,u);r=Math.max(r,u);d=Math.min(d,v);t=Math.max(t,v);
        h=Math.min(h,k);f=Math.max(f,k);
      }
      const size=1.8/Math.max(.01,(r-l)/canvas.width,(t-d)/canvas.height)/zoom;
      gl.uniform3f(origin,(r+l)/2,(t+d)/2,(f+h)/2);
      gl.uniform3f(scale,size/canvas.width,size/canvas.height,-1/Math.max(f-h,.01));
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,xyz.length/3);
    }
    const request=()=>{
      if(!state.frame)state.frame=requestAnimationFrame(draw);
      if(performance.now()-(state.last??0)>35){
        cancelAnimationFrame(state.frame);
        draw();
      }
    };
    function resize(){
      const rect=canvas.getBoundingClientRect();
      const ratio=Math.min(devicePixelRatio,1.25,1152/Math.max(1,rect.width));
      canvas.width=Math.max(1,rect.width*ratio);canvas.height=Math.max(1,rect.height*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      draw();
    }
    const pointers=new Map();
    const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
    const zoom=f=>{state.zoom=Math.max(.35,Math.min(2.5,state.zoom*f));request();};
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,e);
      state.dragging=true;
    };
    canvas.onpointermove=e=>{
      const last=pointers.get(e.pointerId);
      if(!last)return;
      if(pointers.size===2){
        const before=distance();pointers.set(e.pointerId,e);
        if(before>0)zoom(before/Math.max(1,distance()));
      }else{
        state.az-=(e.x-last.x)*.0075;
        state.el=Math.max(-.4,Math.min(.95,state.el+(e.y-last.y)*.005));
        pointers.set(e.pointerId,e); request();
      }
    };
    canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{
      if(pointers.delete(e.pointerId)&&!pointers.size){state.dragging=false;state.resume?.();}
    };
    canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0015));};
    canvas.ondblclick=()=>{state.az=state.el=0;state.zoom=1;request();};
    state.observer=new ResizeObserver(resize);
    state.observer.observe(canvas);
    resize();
  }

  function close(id){
    if(!active||id&&active.id!==id)return;
    const s=active;
    active=undefined;
    s.resume?.();
    s.observer?.disconnect();
    cancelAnimationFrame(s.frame);
    s.root?.replaceChildren();
    s.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    if(s.inert)s.inert.inert=false;
    if(!s.taken)s.controller.abort();
    clearTimeout(s.safety);
  }
  function open(id){
    if(active?.id===id)return;
    close();
    if(!allowed(id))return;
    preload(id);
    const controller=new AbortController();
    const state=active={id,az:0,el:0,zoom:1,controller};
    // Start the large request without waiting for application hydration.
    const ready=Promise.race([warm.data,new Promise(resolve=>setTimeout(resolve,400))]);
    state.full=ready.then(()=>fetch(new URL('bundle/'+id+'.bin',base),{signal:controller.signal,priority:'low'})).catch(()=>undefined);
    const locale = language();
    const [title, back, controls, loading, complete] = previewLabels[locale];
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-label', controls);
    let program;
    try {
      state.gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
      if(!state.gl)return;
      program=compile(state.gl);
    }catch{ return; }
    state.safety=setTimeout(()=>close(id),90000);
    Promise.all([warm.data,host]).then(([bytes,root])=>{
      if(!bytes||active!==state||state.finished)return;
      state.root=root;
      state.geometry=unpack(bytes);
      root.innerHTML=`<style>
        section{position:fixed;inset:0;background:white;color:#20252b;display:grid;grid-template-rows:auto 1fr auto;z-index:10000;font:15px system-ui,sans-serif}
        header,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px clamp(16px,4vw,64px);flex-wrap:wrap}
        header{background:#f3cc32}b{font-weight:850;font-size:21px}a{color:inherit;font-weight:600}
        footer{border-top:1px solid #e0e4e8}span{color:#56616d}
        canvas{width:100%;height:100%;min-height:0;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}
      </style><section lang="${locale}" aria-label="${title}"><header><b>LBricks</b><strong></strong><a href="./?lang=${locale}#models">${back}</a></header><div></div><footer>${controls}<span role="status">${loading}</span></footer></section>`;
      root.querySelector('strong').textContent='LEGO '+id.split('-')[0]+' · '+complete;
      root.querySelector('div').replaceWith(canvas);
      viewport(state,canvas,state.gl,program);
      state.inert=document.getElementById('brick-app');
      if(state.inert)state.inert.inert=true;
      performance.mark('brickly-rotatable');
    }).catch(()=>{
      if(active===state){state.root?.replaceChildren();state.gl?.getExtension('WEBGL_lose_context')?.loseContext();}
    });
  }
  // Capture plain catalog clicks before route processing. Keep new tabs,
  // modified clicks, other sites and the browser's history behavior intact.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey)return;
    const link=event.target.closest?.('.brick-home a[href]');
    if(!link || link.origin!==base.origin || link.pathname!==base.pathname || link.target || link.hasAttribute('download'))return;
    const id=new URL(link.href).searchParams.get('model');
    if(allowed(id))open(id);
  },true);
  open(initial);
  window.brickQuick={
    first:initial && warm ? Promise.race([warm.data,new Promise(resolve=>setTimeout(resolve,450))]) : null,
    open,close,
    dragging:()=>Boolean(active?.dragging),
    geometry:id=>active?.id===id?active.geometry:undefined,
    async take(id,signal){
      if(active?.id!==id||active.taken)return;
      const s=active;s.taken=true;
      signal?.addEventListener('abort',()=>s.controller.abort(),{once:true});
      return s.full;
    },
    async release(id){
      if(active?.id!==id)return;
      const s=active;
      s.finished=true;
      if(s.dragging)await new Promise(resolve=>{s.resume=resolve;});
      if(s!==active)return;
      return {az:s.az,el:s.el,zoom:s.zoom};
    }
  };
  if(initial){
    const hide=document.createElement('style');
    hide.textContent='[data-snapshot]{display:none!important}';
    document.head.appendChild(hide);
  }
  if(!navigator.connection?.saveData){
    const intent=e=>{
      const link=e.target.closest?.('a[href]');
      if(!active && link?.origin===location.origin)preload(new URL(link.href).searchParams.get('model'));
    };
    if(!initial && !location.search && !location.hash){
      window.addEventListener('load',()=>{
        const prepare=()=>{if(!active&&!warm)preload('21318-1');};
        if(window.requestIdleCallback)requestIdleCallback(prepare);
        else setTimeout(prepare,250);
      },{once:true});
    }
    document.addEventListener('pointerover',intent);
    document.addEventListener('focusin',intent);
  }
})();
