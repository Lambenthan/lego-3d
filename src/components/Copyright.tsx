import { asset } from '@/lib/asset';
export default function Copyright() {
  return <details className="copyright-details">
    <summary>关于与版权</summary>
    <div>
      <p>LEGO 3D 是独立的积木拼搭演示项目，与 LEGO Group 无隶属关系。LEGO 为其权利人的商标。</p>
      <p>项目代码基于 Bygga，原作者 Hassan &amp; Youssef，使用 MIT 许可。<a href={asset('/LICENSE.txt')} target="_blank" rel="noreferrer">完整代码许可</a> · <a href={asset('/NOTICE.txt')} target="_blank" rel="noreferrer">版权声明</a></p>
      <p>社区模型及几何的作者、CC 许可和已知缺口见各模型介绍及<a href={asset('/ldraw/ATTRIBUTION.html')} target="_blank" rel="noreferrer">模型与零件署名</a>。原创小屋为演示模型。</p>
    </div>
  </details>;
}
