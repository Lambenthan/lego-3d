import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// The native Bygga geometry, animation and picking stay in place. Color mode
// exchanges only the surface and small edge radii for the supplied reference look.
const rounded = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
const pale = new THREE.Color("#f0efe5");
const amber = new THREE.Color("#ffe39b");

function plasticGeometry(original: THREE.BufferGeometry) {
  const cached = rounded.get(original);
  if (cached) return cached;
  let geometry: THREE.BufferGeometry = original;
  if (original instanceof THREE.BoxGeometry) {
    const { width, height, depth } = original.parameters;
    geometry = new RoundedBoxGeometry(width, height, depth, 3, Math.min(.34, height / 4));
  } else if (original instanceof THREE.CylinderGeometry) {
    const { radiusTop, radiusBottom, height } = original.parameters;
    geometry = new THREE.CylinderGeometry(radiusTop * .985, radiusBottom, height, 32);
  }
  rounded.set(original, geometry);
  return geometry;
}

interface Surface {
  mesh: THREE.Mesh;
  lineGeometry: THREE.BufferGeometry;
  colorGeometry: THREE.BufferGeometry;
  lineMaterial: THREE.Material | THREE.Material[];
  material: THREE.MeshStandardMaterial;
}

export class BrickSurface {
  private surfaces: Surface[] = [];
  private colors: { material: THREE.MeshStandardMaterial; base: THREE.Color; opacity: number }[] = [];
  private active = false;

  constructor(meshes: THREE.Mesh[], base: THREE.Color[], private outlines: THREE.Object3D[], opacities?: number[]) {
    const materials = new Map<string, THREE.MeshStandardMaterial>();
    meshes.forEach((mesh, i) => {
      // Bygga's flat shader stores display RGB; standard materials use linear RGB.
      const color = base[i].clone().convertSRGBToLinear();
      const print=mesh.userData.ldrawTexture as THREE.Texture|undefined;
      const key = color.getHexString()+":"+(opacities?.[i] ?? 1)+":"+(print?.uuid??"");
      let material = materials.get(key);
      if (!material) {
        material = new THREE.MeshStandardMaterial({ color, roughness: .34, metalness: 0, transparent: true });
        if(print){
          material.map=print;
          material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#ifdef USE_MAP
vec4 printPixel=texture2D(map,vMapUv);float inside=step(0.0,vMapUv.x)*step(0.0,vMapUv.y)*step(vMapUv.x,1.0)*step(vMapUv.y,1.0);diffuseColor.rgb=mix(diffuseColor.rgb,printPixel.rgb,printPixel.a*inside);
#endif`);};
          material.customProgramCacheKey=()=>"ldraw-alpha-print-v1";
        }
        materials.set(key, material);
        this.colors.push({ material, base: color, opacity: opacities?.[i] ?? 1 });
      }
      this.surfaces.push({ mesh, lineGeometry: mesh.geometry, colorGeometry: plasticGeometry(mesh.geometry), lineMaterial: mesh.material, material });
    });
  }

  style(enabled: boolean, opacity: number, ghost: boolean, tint: number) {
    if (enabled !== this.active) {
      this.active = enabled;
      this.outlines.forEach(object => { object.visible = !enabled; });
      this.surfaces.forEach(({ mesh, lineGeometry, colorGeometry, lineMaterial, material }) => {
        mesh.geometry = enabled ? colorGeometry : lineGeometry;
        mesh.material = enabled ? material : lineMaterial;
        mesh.receiveShadow = enabled;
        mesh.castShadow = enabled;
      });
    }
    if (!enabled) return;
    this.colors.forEach(({ material, base, opacity: baseOpacity }) => {
      material.color.copy(base);
      if (ghost) material.color.lerp(pale, .72);
      if (tint > .6) material.color.lerp(amber, .16);
      material.opacity = opacity * baseOpacity;
      material.depthWrite = opacity > .05;
    });
    this.surfaces.forEach(({ mesh }) => { mesh.castShadow = opacity > .45; });
  }

  dispose() { this.colors.forEach(({ material }) => material.dispose()); }
}

export function createBrickLighting(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const group = new THREE.Group();
  group.visible = false;
  const hemi = new THREE.HemisphereLight("#ffffff", "#d5d2bd", 2.6);
  const key = new THREE.DirectionalLight("#fff7e6", 3);
  key.position.set(-128, 288, 160);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -160, right: 160, top: 200, bottom: -160, near: .5, far: 700 });
  key.shadow.normalBias = .12;
  key.shadow.bias = -.0001;
  key.shadow.radius = 5;
  key.shadow.camera.updateProjectionMatrix();
  const fill = new THREE.DirectionalLight("#f3f8ff", 1.1);
  fill.position.set(80, 40, -64);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: .13, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.28;
  floor.receiveShadow = true;
  group.add(hemi, key, key.target, fill, floor);
  scene.add(group);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  return {
    group,
    dispose() {
      key.shadow.map?.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      group.removeFromParent();
    },
  };
}
