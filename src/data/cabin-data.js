export const COLORS = {
  grass: { hex: '#778d6a', name: '苔绿' },
  sand: { hex: '#d8c3a0', name: '沙色' },
  cream: { hex: '#f1d592', name: '浅黄' },
  teal: { hex: '#477b79', name: '湖绿' },
  blue: { hex: '#83b9c4', name: '浅蓝' },
  roof: { hex: '#bd5a43', name: '陶红' },
  chimney: { hex: '#e5dfd0', name: '暖白' },
  leaf: { hex: '#547357', name: '深绿' },
  flower: { hex: '#e9b74c', name: '花黄' },
};

export const STEPS = [
  { title: '铺好草地', short: '草地', chapter: '01 / 打好基础', text: '把苔绿色底板平放，凸点朝上。这里就是小屋和花园的位置。', tip: '让底板的一条边正对自己，接下来的门就朝向这一边。' },
  { title: '搭出地台', short: '地台', chapter: '01 / 打好基础', text: '将大块沙色地板放在底板中央，再把小门阶接到地板正前方。', tip: '门阶和地板并排，都直接连接绿色底板。' },
  { title: '围出小屋', short: '第一层', chapter: '02 / 围起小屋', text: '先放后墙和两侧长墙，再放正面的两块短墙。湖绿色积木留在中间，作为门的底部。', tip: '门朝向门阶；两侧长墙放在前、后墙之间。' },
  { title: '墙壁长高了', short: '第二层', chapter: '02 / 围起小屋', text: '沿着第一层继续向上拼。后墙换成两块短积木，让接缝错开。湖绿色门也加高一层。', tip: '轻轻按平，让每一块砖的底部都和下面的凸点扣合。' },
  { title: '让阳光进来', short: '门与窗', chapter: '02 / 围起小屋', text: '继续拼第三层墙。在小屋右侧的中间，换上浅蓝色积木作为窗户；正面的门加到第三层。', tip: '转到右侧，就能看清浅蓝色窗户。它夹在两块浅黄色短砖中间。' },
  { title: '封好墙顶', short: '墙顶', chapter: '02 / 围起小屋', text: '把最后一圈浅黄色积木拼好。正面用一块长砖跨过门的上方，四面墙现在一样高。', tip: '确认门和窗都在墙里，墙顶保持平整。' },
  { title: '伸出小屋檐', short: '屋檐', chapter: '03 / 盖上屋顶', text: '把四块陶红色长薄板并排铺在墙顶，组成一块方形屋檐。四边各比墙多伸出一个凸点。', tip: '每块薄板前后方向放置；先对齐，再一起按平。' },
  { title: '盖第一层屋顶', short: '屋顶 1', chapter: '03 / 盖上屋顶', text: '将三块陶红色长砖并排放在屋檐中间。左右各留出一排凸点，形成第一道台阶。', tip: '长砖的方向与屋檐薄板相同，都是从前向后。' },
  { title: '屋顶再收一格', short: '屋顶 2', chapter: '03 / 盖上屋顶', text: '再放两块陶红色长砖，居中排列。左右各收进一个凸点，屋顶慢慢变尖。', tip: '从正面看，左右两边的台阶应该一样宽。' },
  { title: '合上屋脊', short: '屋脊', chapter: '03 / 盖上屋顶', text: '把最后一块陶红色长砖放在最上方中央，与下面两块砖的接缝对齐。', tip: '这块长砖跨在下层接缝两侧，把屋顶连在一起。' },
  { title: '立起小烟囱', short: '烟囱', chapter: '04 / 最后的小细节', text: '在屋顶右后侧露出的台阶上，竖着叠好两块暖白色短砖，做一个小烟囱。', tip: '烟囱底部直接接在第一层屋顶上，不是悬在屋顶旁边。' },
  { title: '种下小花园', short: '花园', chapter: '04 / 最后的小细节', text: '在小屋两旁各拼一丛绿植，大块在下，小块在上。门阶左边，再加一朵小黄花。', tip: '最后转一圈，看看门、窗、烟囱和花园。你的小屋快落成了。' },
];

export const PARTS = [];
const add = (step, color, x, y, z, w, d, h=1.2, kind='brick') => PARTS.push({ id: PARTS.length+1, step, color, x, y, z, w, d, h, kind });
add(0,'grass',-5,0,-5,10,10,.32,'base');
add(1,'sand',-3,.32,-3,6,6,.4,'plate');
add(1,'sand',-1,.32,3,2,2,.4,'plate');

const wall = (step, y, split=false, window=false, lintel=false) => {
  if(split) { add(step,'cream',-3,y,-3,3,1); add(step,'cream',0,y,-3,3,1); }
  else add(step,'cream',-3,y,-3,6,1);
  add(step,'cream',-3,y,-2,1,4);
  if(window) {
    add(step,'cream',2,y,-2,1,1);
    add(step,'blue',2,y,-1,1,2,1.2,'window');
    add(step,'cream',2,y,1,1,1);
  } else add(step,'cream',2,y,-2,1,4);
  if(lintel) add(step,'cream',-3,y,2,6,1);
  else {
    add(step,'cream',-3,y,2,2,1);
    add(step,'cream',1,y,2,2,1);
    add(step,'teal',-1,y,2,2,1,1.2,window?'door-top':'brick');
  }
};
wall(2,.72);
wall(3,1.92,true);
wall(4,3.12,false,true);
wall(5,4.32,true,false,true);
for(const x of [-4,-2,0,2]) add(6,'roof',x,5.52,-4,2,8,.4,'plate');
for(const x of [-3,-1,1]) add(7,'roof',x,5.92,-4,2,8);
for(const x of [-2,0]) add(8,'roof',x,7.12,-4,2,8);
add(9,'roof',-1,8.32,-4,2,8);
add(10,'chimney',2,7.12,-2,1,2);
add(10,'chimney',2,8.32,-2,1,2);
add(11,'leaf',-5,.32,-1,2,2);
add(11,'grass',-5,1.52,-1,1,1);
add(11,'leaf',3,.32,1,2,2);
add(11,'grass',4,1.52,2,1,1);
add(11,'leaf',-5,.32,3,1,1,.4,'plate');
add(11,'flower',-5,.72,3,1,1,.4,'plate');

export function partLabel(p) {
  const kind = p.kind === 'base' ? '演示底板' : p.h < .5 ? '薄板' : p.kind === 'window' ? '窗砖' : '积木';
  return `${Math.min(p.w,p.d)} × ${Math.max(p.w,p.d)} ${kind}`;
}
export function groupedParts(parts) {
  const groups = new Map();
  for(const p of parts) {
    const key = [p.color,Math.min(p.w,p.d),Math.max(p.w,p.d),p.h,p.kind==='window'?'window':''].join('-');
    if(!groups.has(key)) groups.set(key,{...p,count:0});
    groups.get(key).count++;
  }
  return [...groups.values()];
}
