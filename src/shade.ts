import * as THREE from 'three'

/** Layer seen by the sun alone: whatever is on it casts a shadow without being in the picture. */
export const SHADE = 1

/** Lets a simpler shape cast the shadow of these instances. Both share one set of positions. */
export function castAs(mesh: THREE.InstancedMesh, shape: THREE.BufferGeometry) {
  const shade = new THREE.InstancedMesh(shape, mesh.material, 0)
  shade.instanceMatrix = mesh.instanceMatrix; shade.count = mesh.count; shade.customDepthMaterial = mesh.customDepthMaterial; shade.frustumCulled = mesh.frustumCulled
  shade.castShadow = true; shade.layers.set(SHADE); mesh.castShadow = false; mesh.add(shade)
  return shade
}
