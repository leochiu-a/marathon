import * as THREE from 'three'
import { QUALITY } from '../device'
import { rng } from '../rng'

const RINGS = 170, BOX = new THREE.Vector3(26, 14, 26)
const quads = (n: number, seed: number) => {
  const g = new THREE.InstancedBufferGeometry(), r = rng(seed); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => r.next())), 4)); g.instanceCount = n; return g
}

/** Drizzle in a box that travels with the camera, and the rings it makes on the road. Both live in the shader. */
export class Rain {
  readonly group = new THREE.Group()
  private u = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: BOX }, uGround: { value: new THREE.Vector3() }, uAmount: { value: 1 } }
  constructor() {
    const material = (vertexShader: string, fragmentShader: string) => new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec4 aSeed; uniform float uTime; uniform vec3 uCam, uBox, uGround; varying vec2 vUv; varying float vA;\n' + vertexShader, fragmentShader: 'uniform float uAmount; varying vec2 vUv; varying float vA;\n' + fragmentShader })
    const drops = new THREE.Mesh(quads(QUALITY.drops, 31), material(/* glsl */ `
      void main(){
        vec3 fall = normalize(vec3(.2, -1., .1)); float speed = 3.6 + 1.4*aSeed.w;
        vec3 p = aSeed.xyz*uBox + fall*speed*uTime; p = mod(p - uCam, uBox) - uBox*.5 + uCam;
        float far = length(p - uCam); vec3 side = normalize(cross(p - uCam, fall));
        p += side*position.x*(.0022 + .0007*far) - fall*position.y*(.07 + .07*aSeed.w);
        vUv = position.xy; vA = smoothstep(.8, 2.5, far)*(1. - smoothstep(9., 13., far));
        gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.);
      }`, 'void main(){ gl_FragColor = vec4(.86,.9,.95, uAmount*vA*.3*(1. - abs(vUv.x))*sin(3.14159*vUv.y)); }'))
    const rings = new THREE.Mesh(quads(RINGS, 32), material(/* glsl */ `
      void main(){
        float t = uTime*2.4 + aSeed.z, age = fract(t), n = floor(t); vec2 q = fract(aSeed.xy + n*vec2(.618, .414))*22.;
        vec2 c = mod(q - uGround.xz, 22.) - 11. + uGround.xz; float size = .01 + age*(.02 + .025*aSeed.w);
        vUv = vec2(position.x, position.y*2. - 1.); vA = 1. - age;
        gl_Position = projectionMatrix*viewMatrix*vec4(c.x + vUv.x*size, uGround.y + .03, c.y + vUv.y*size, 1.);
      }`, 'void main(){ float r = length(vUv); gl_FragColor = vec4(.9,.94,.98, uAmount*vA*.42*smoothstep(.55,.8,r)*(1. - smoothstep(.85,1.,r))); }'))
    for (const m of [drops, rings]) { m.frustumCulled = false; m.renderOrder = 5; this.group.add(m) }
  }
  /** ground: the road under the runner. amount: 0 where something overhead keeps the rain off. */
  update(time: number, cam: THREE.Vector3, ground: { x: number; y: number; z: number }, amount: number) { this.u.uTime.value = time; this.u.uCam.value.copy(cam); this.u.uGround.value.copy(ground); this.u.uAmount.value = amount; this.group.visible = amount > 0.01 }
}
