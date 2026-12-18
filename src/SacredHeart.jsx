import * as THREE from 'three';

// Work on a private copy. The GLTF loader caches its original scene across replays.
export function refineStatue(scene) {
  const statue = scene.clone(true);
  statue.traverse(mesh => {
    if (!mesh.isMesh) return;
    const surface = mesh.geometry = mesh.geometry.clone();
    const material = mesh.material = mesh.material.clone();
    const face = material.name.startsWith('Anatomical');
    material.roughness = face ? 0.68 : 0.84;
    material.metalness = 0;
    if (material.map) material.map.anisotropy = 4;
    if (!face && !material.name.startsWith('Ivory')) return;
    const points = surface.attributes.position;
    // Distances are measured in the 2.2-unit local coordinates of the sculpture.
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
      const mound = (cx, cy, w, h) => Math.exp(-(((x-cx)/w)**2 + ((y-cy)/h)**2));
      const edge = THREE.MathUtils.smoothstep(z, .04, .135);
      let relief = 0;
      if (face) {
        // Give the cheeks, bridge and chin rounded profiles at oblique angles.
        relief = .009 * (mound(-.041,1.975,.038,.034) + mound(.077,1.975,.038,.034))
          + .006 * mound(.018,1.996,.017,.043) + .008 * mound(.018,1.895,.042,.024);
      } else {
        // Shape the raised heart, orb, and extended hand separately from the mantle.
        relief = .017 * mound(.02,1.60,.048,.044)
          + .019 * mound(.268,1.445,.059,.059)
          + .014 * mound(-.34,1.17,.06,.057);
      }
      points.setZ(i,z+relief*edge);
    }
    points.needsUpdate = true;
    surface.computeVertexNormals();
    surface.computeBoundingBox();
    surface.computeBoundingSphere();
    // The painted carving supplies fine relief for the hair and fabric folds.
    material.bumpMap = material.map;
    material.bumpScale = face ? .0012 : .002;
  });
  return statue;
}

export function Nimbus(){
  return <group position={[.018,1.985,-.115]}>
    {[.221,.232].map((r,i)=><mesh key={r}>
      <torusGeometry args={[r,i ? .002 : .004,10,128]}/>
      <meshStandardMaterial color="#f9cb61" emissive="#ffc85d" emissiveIntensity={.58} roughness={.29} metalness={.6}/>
    </mesh>)}
  </group>;
}
