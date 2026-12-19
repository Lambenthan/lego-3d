import { asset } from '@/lib/asset';
import catalog from './catalog-data';
import { messages } from './messages';

export const CATEGORIES = [
  {id:'all', label:'全部模型'}, {id:'nature', label:'自然与植物'},
  {id:'architecture', label:'建筑'}, {id:'vehicles', label:'载具'},
  {id:'animals', label:'动物'}, {id:'characters', label:'人物'}, {id:'original', label:'原创演示'},
] as const;
export type Category = typeof CATEGORIES[number]['id'];
const details: Record<string, {category:Category; keywords:string; note?:string}> = {
  '10349-1': {category:'nature',keywords:'happy plants botanicals 植物',note:'含未发布的授权零件'},
  '40782-1': {category:'nature',keywords:'tropical rainforest diorama 雨林'},
  '40783-1': {category:'nature',keywords:'coral reef diorama 海洋'},
  '31153-1': {category:'architecture',keywords:'modern house 房子'},
  '10315-1': {category:'nature',keywords:'tranquil garden 园林 建筑',note:'柔性桥为静态几何'},
  '10298-1': {category:'vehicles',keywords:'vespa 125 摩托车',note:'不含贴纸'},
  '40440-1': {category:'animals',keywords:'german shepherd brickheadz 狗',note:'不含贴纸'},
  '7808-1': {category:'vehicles',keywords:'yellow airplane 飞机'},
  '4837-1': {category:'vehicles',keywords:'mini trains locomotive 火车',note:'社区 B 造型'},
  '4838-1': {category:'vehicles',keywords:'mini vehicles truck car 卡车 汽车'},
};
function classify(name:string,theme:string):Category {
  const text=(name+' '+theme).toLowerCase();
  if(/dog|pug|pelican|parrot|tiger|panda|bear|bee|fish|reindeer|rabbit|bunny|sheep|kitten|cat\b|chick|duck|dragon|animal|hedgehog|elephant|owl|penguin|turkey|swan/.test(text))return 'animals';
  if(/brickheadz|brick sketches|clown|santa|snowman|witch|ghost|robot|dwarf|super heroes|harry potter|disney/.test(text))return 'characters';
  if(/plant|flower|garden|wreath|tree|easter|rainforest|coral/.test(text))return 'nature';
  if(/architecture|house|cottage|hut|lighthouse|tower|shop|temple|castle|building|station|bakery|theater|pizza place|town hall/.test(text))return 'architecture';
  return 'vehicles';
}
const aliases:Record<string,string>={'30571-1':'鹈鹕 鸟','30542-1':'巴哥犬 狗 宠物','30472-1':'鹦鹉 鸟','30285-1':'老虎','40011-1':'火鸡 感恩节','40013-1':'幽灵 万圣节','40466-1':'春节 熊猫','40271-1':'兔子','40273-1':'火鸡','40380-1':'羊','40138-1':'圣诞 火车'};
interface CatalogRow {id:string;name:string;year:number;parts:number;types:number;steps:number;theme:string;sourceUrl:string;license:string;gaps:string[];setNumber?:string;entryId?:string;modelLabel?:string;previewOnly?:boolean}
const rows=catalog as CatalogRow[];
export const REAL_MODEL_COUNT=new Set(rows.map(m=>m.setNumber??m.id.split('-')[0])).size;
export const TOTAL_MODEL_COUNT=REAL_MODEL_COUNT+1;
export const ALL_MODEL_VARIANTS = rows.map(m => ({...m,groupNumber:m.setNumber??m.id.split("-")[0], ...(details[m.id]??{category:classify(m.name,m.theme??''),keywords:`${m.name} ${m.theme??''} ${aliases[m.id]??''}`}),
    description:`${m.entryId??m.id} · ${m.parts} 个源零件实例 · ${m.steps>0?m.steps+' 步':'无源步骤，成品预览'}`,
    source:m.sourceUrl, gaps:m.gaps??[],
  }));
const primary=new Map<string,typeof ALL_MODEL_VARIANTS[number]>();
for(const model of ALL_MODEL_VARIANTS)if(!primary.has(model.groupNumber))primary.set(model.groupNumber,model);
export const MODELS = [
  ...primary.values(),
  {id:'little-cabin',name:'林间小屋',year:0,parts:47,types:17,steps:12,
    category:'original' as Category,keywords:'little cabin house 小房子 原创',note:'原创演示',
    description:'原创演示 · 47 块 · 12 步',source:'',gaps:[] as string[],license:'原创演示'},
];
export type Model = typeof MODELS[number];
const featuredNames: Record<string, string> = {
  '21318': '树屋',
  '10294': '泰坦尼克号',
  '10276': '罗马斗兽场',
};
export function modelName(id: string | undefined, name: string) {
  return featuredNames[id?.split('-')[0] ?? ''] ?? name;
}
export function filterModels(query:string, category:string='all') {
  const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return MODELS.filter(model => {
    if (category !== 'all' && model.category !== category) return false;
    if (!words.length) return true;
    const name = modelName(model.id, model.name);
    const localized = messages[name];
    const searchable = [model.id, model.name, name, localized?.en, localized?.ja, model.year, model.keywords]
      .join(' ').toLocaleLowerCase();
    return words.every(word => searchable.includes(word));
  });
}
export const modelHref=(id:string)=>`/?model=${encodeURIComponent(id)}`;
export const previewPath=(id:string, mode?:'line'|'color')=>asset(`/thumbs/${id}${mode?'-'+mode:''}.avif`);
