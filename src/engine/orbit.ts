import type { QuickGeometry } from "@/lib/quick";
import { yieldToInput } from "@/lib/yield";
import * as THREE from 'three';
import { MeshoptSimplifier as simplify } from 'meshoptimizer/simplifier';
import type { MeshData } from '@/lib/ldraw/importer';
import type { Plan } from '@/lib/types';

// Only the moving overview uses this mesh. Every source part keeps its own
// final transform. Inspection, picking, instructions and exports use full CAD.
function reduceSurface(surface:MeshData) {
  const positions = new Float32Array(surface.positions);
  const indices = simplify.generatePositionRemap(positions, 3);
  const target = Math.min(indices.length, 3 * 32);
  let [faces] = simplify.simplify(indices, positions, 3, target, .065, ['Permissive','Prune']);
  if (faces.length > target * 2 || faces.length < 12) {
    const [coarse] = simplify.simplifySloppy(indices, positions, 3, null, target, .22);
    if (coarse.length >= 12) faces = coarse;
  }
  if (faces.length < 12) faces = indices;
  return {positions,faces,color:new THREE.Color(surface.color).convertLinearToSRGB()};
}

export async function makeOrbit(plan:Plan, active:()=>boolean) {
  if (!simplify.supported) return;
  await simplify.ready;
  let last = performance.now();
  const shapes = new Map<string,ReturnType<typeof reduceSurface>[]>();
  let count = 0;
  for (const part of plan.parts) {
    if (!active() || !part.meshes?.length) return;
    const meshes = part.meshes.filter(m=>m.positions.length).map(reduceSurface);
    shapes.set(part.id,meshes);
    for (const mesh of meshes) count += mesh.faces.length * part.qty;
    if (count > 3_000_000) return;
    if (performance.now()-last > 6) {
      await yieldToInput();
      last = performance.now();
    }
  }
  if (!count || !active()) return;
  const xyz = new Float32Array(count*3), rgb = new Uint8Array(count*3);
  const v = new THREE.Vector3(), matrix = new THREE.Matrix4(), local = new THREE.Matrix4();
  const rotation = new THREE.Euler();
  let cursor = 0;
  for (const item of plan.items) {
    if (item.kind!=='part') return;
    matrix.makeRotationFromEuler(rotation.set(...item.final.rot)).setPosition(...item.final.pos);
    matrix.multiply(item.affine ? local.fromArray(item.affine) : local.makeScale(...(item.scale??[1,1,1])));
    for (const {positions,faces,color} of shapes.get(item.ref)!) {
      for (let i=0;i<faces.length;i++) {
        v.fromArray(positions,3*faces[i]).applyMatrix4(matrix).toArray(xyz,cursor);
        rgb[cursor++]=Math.round(255*color.r);
        rgb[cursor++]=Math.round(255*color.g);
        rgb[cursor++]=Math.round(255*color.b);
      }
    }
    if (performance.now()-last > 6) {
      await yieldToInput();
      if (!active()) return;
      last = performance.now();
    }
  }
  if (cursor!==xyz.length) return;
  return createView(xyz,rgb);
}

export function fromQuick({xyz,rgb}:QuickGeometry) {
  return createView(xyz,rgb);
}

function createView(xyz:Float32Array,rgb:Uint8Array) {
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(xyz,3));
  geo.setAttribute('tint',new THREE.BufferAttribute(rgb,3,true));
  const scene = new THREE.Scene();
  // Bake view-space lighting directly into one pass. No shadow or texture
  // uploads on the first pointer move, including after a line-art switch.
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{colored:{value:true}},
    vertexShader:`
      attribute vec3 tint;
      varying vec3 p,c;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        p=v.xyz;c=tint;gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec3 p,c;
      uniform bool colored;
      void main(){
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        float light=.69+.41*max(0.,dot(n,normalize(vec3(-.5,.8,.45))))+.09*n.y;
        vec3 base=colored?c:vec3(.83,.85,.87);
        gl_FragColor=vec4(base*light+.035*pow(max(0.,n.z),8.),1.);
      }`
  });
  const mesh = new THREE.Mesh(geo,material);
  mesh.matrixAutoUpdate=false;
  mesh.frustumCulled=false;
  scene.add(mesh);
  return {
    view(root:THREE.Group,colored:boolean) {
      mesh.matrix.copy(root.matrixWorld);
      material.uniforms.colored.value=colored;
      return scene;
    },
    dispose() { geo.dispose(); material.dispose(); }
  };
}
