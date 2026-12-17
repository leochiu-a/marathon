import * as THREE from 'three'
import { QUALITY } from '../device'
import { castAs } from '../shade'
import { JOINT as J, runnerGeometry } from './geometry'

export interface Look {
  shirt: number; shorts: number; skin: number; hair: number; shoe: number; leg: number; sleeve: number; accent: number
  /** 0 hides the bib */ bib: number
  /** bit per ACC value */ acc: number
  scale: number; seed: number
}
export interface Pose { x: number; y: number; z: number; heading: number; phase: number; run: number; cheer: number; fade: number; lean: number }

const posing = /* glsl */ `
attribute vec4 aInfo;   // part, bend1, bend2, slot + 16 * accessory
attribute vec4 iPose;   // gait phase, run amount, cheer amount, seed
attribute vec4 iMisc;   // bib number, accessory mask, fade, sideways lean
attribute vec4 iColA;   // shirt, shorts, skin, hair (packed rgb)
attribute vec4 iColB;   // shoe, leg, sleeve, accent
uniform float uTime;
varying vec3 vTint; varying float vSlot; varying float vNum; varying float vFade; varying vec2 vBib;
vec3 unpackRgb(float c){ vec3 k = vec3(floor(c/65536.), mod(floor(c/256.),256.), mod(c,256.))/255.; return pow(k, vec3(2.2)); }
vec3 rx(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x, v.y*c - v.z*s, v.y*s + v.z*c); }
vec3 ry(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x*c + v.z*s, v.y, -v.x*s + v.z*c); }
vec3 rz(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x*c - v.y*s, v.x*s + v.y*c, v.z); }
void poseRunner(inout vec3 p, inout vec3 n){
  float part = aInfo.x, b1 = aInfo.y, b2 = aInfo.z;
  float acc = floor(aInfo.w/16. + .01);
  if (acc > .5 && mod(floor(iMisc.y/exp2(acc)), 2.) < .5) { p = vec3(0.); return; }
  float ph = iPose.x, run = iPose.y, cheer = iPose.z, seed = iPose.w;
  float idle = 1. - run, t = uTime*(.8 + seed*.5) + seed*40.;
  float left = (part < 1.5 || (part > 2.5 && part < 3.5)) ? 1. : -1.;
  float amp = mix(.6, 1., run);
  if (part > .5 && part < 2.5) {
    float a = ph + (left > 0. ? 0. : 3.14159);
    float thigh = run*(.2 + .66*amp*sin(a)) + idle*(left*.05*sin(seed*20.));
    float sw = .5 + .5*cos(a + .75);
    float knee = run*(.22 + 1.55*amp*sw*sw*sw) + idle*(.05 + .18*step(.5, fract(seed*7. + left*.25)));
    float foot = run*(.55*max(0., cos(a + 1.9)) - .3*max(0., cos(a - 1.1))) ;
    thigh += idle*(knee*.45);
    vec3 hip = vec3(left*${J.hipX}, ${J.hipY}, 0.), kn = vec3(left*${J.hipX}, ${J.knee}, 0.), an = vec3(left*${J.hipX}, ${J.ankle}, 0.);
    p = rx(p - an, (foot - idle*.0)*b2) + an; n = rx(n, foot*b2);
    p = rx(p - kn, knee*b1) + kn; n = rx(n, knee*b1);
    p = rx(p - hip, -thigh) + hip; n = rx(n, -thigh);
    float spread = left*(idle*.07 - run*.025);
    p = rz(p - hip, spread) + hip; n = rz(n, spread);
  } else if (part < 5.5) {
    if (part > 2.5 && part < 4.5) {
      float a = ph + (left > 0. ? 3.14159 : 0.);
      float wave = sin(t*7. + left*1.3);
      float sh = run*(-.12 + .62*amp*sin(a)) + idle*(.06 + .04*sin(t*1.3));
      float el = run*(1.5 + .22*sin(a)) + idle*(.22 + .5*step(.72, fract(seed*13. + left*.1)));
      float oneArm = step(.45, fract(seed*9.)) + step(0., left);
      float up = cheer*clamp(oneArm, 0., 1.);
      sh = mix(sh, 2.55 + .18*wave, up); el = mix(el, .55 + .4*wave, up);
      vec3 so = vec3(left*${J.shX}, ${J.shY}, 0.), eo = vec3(left*${J.shX}, ${J.elbow}, 0.);
      p = rx(p - eo, -el*b1) + eo; n = rx(n, -el*b1);
      float inward = -left*.38*run*b1; p = ry(p - eo, inward) + eo; n = ry(n, inward);
      p = rx(p - so, -sh) + so; n = rx(n, -sh);
      float ab = left*(.1 + .1*run + .12*up); p = rz(p - so, ab) + so; n = rz(n, ab);
    } else if (part > 4.5) {
      vec3 nk = vec3(0., ${J.neck}, 0.);
      if (acc > 2.5) { float sway = .35*run*sin(ph*2.+.6); p = rx(p - vec3(0.,1.66,-.1), (run*.35 + sway*.5)*b1) + vec3(0.,1.66,-.1); p.x += .05*b1*run*sin(ph); }
      float look = idle*.55*sin(t*.37 + seed*30.)*step(.3, seed);
      p = ry(p - nk, look) + nk; n = ry(n, look);
      float nod = -.1*run - cheer*.12; p = rx(p - nk, nod) + nk; n = rx(n, nod);
    }
    vec3 w = vec3(0., 1., 0.);
    float tw = run*.2*sin(ph + 3.14159), ln = run*.13 + idle*.02*sin(t*1.7);
    p = ry(p - w, -tw) + w; n = ry(n, -tw);
    p = rx(p - w, ln) + w; n = rx(n, ln);
  } else { float tw = run*.12*sin(ph); p = ry(p, -tw); n = ry(n, -tw); }
  float bob = run*(-.022 - .034*cos(2.*ph + .5)) + cheer*.07*abs(sin(t*4.5)) - idle*.006;
  p.y += bob;
  p = rz(p, iMisc.w); n = rz(n, iMisc.w);
}
void tintRunner(){
  float slot = mod(aInfo.w, 16.); vSlot = slot; vNum = iMisc.x; vFade = iMisc.z; vBib = uv;
  vec3 c = vec3(.9);
  if (slot < .5) c = unpackRgb(iColA.z); else if (slot < 1.5) c = unpackRgb(iColA.x); else if (slot < 2.5) c = unpackRgb(iColA.y);
  else if (slot < 3.5) c = unpackRgb(iColB.x); else if (slot < 4.5) c = unpackRgb(iColA.w); else if (slot < 5.5) c = vec3(.86);
  else if (slot < 6.5) c = vec3(.9); else if (slot < 7.5) c = unpackRgb(iColB.w); else if (slot < 8.5) c = vec3(.018);
  else if (slot < 9.5) c = unpackRgb(iColB.y); else c = unpackRgb(iColB.z);
  vTint = c;
}`

const dither = /* glsl */ `
varying float vFade; varying float vNum; varying float vSlot;
float grain(vec2 p){ return .01 + .98*fract(52.9829189*fract(dot(floor(p), vec2(.06711056,.00583715)))); }
void clipRunner(){ if (vFade < .999 && grain(gl_FragCoord.xy) > vFade) discard; if (vNum < .5 && abs(vSlot - 6.) < .1) discard; }`

function digitAtlas() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 96
  const g = c.getContext('2d')!
  g.fillStyle = '#000'; g.fillRect(0, 0, 640, 96); g.fillStyle = '#fff'
  g.font = '900 92px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (let i = 0; i < 10; i++) g.fillText(String(i), i * 64 + 32, 52, 56)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t
}

const uniforms = { uTime: { value: 0 }, uDigits: { value: null as THREE.Texture | null } }

function material() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0 })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + posing)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; vec3 posed = position; poseRunner(posed, objectNormal); tintRunner();')
      .replace('#include <begin_vertex>', 'vec3 transformed = posed;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint; varying vec2 vBib; uniform sampler2D uDigits;\n' + dither)
      .replace('#include <color_fragment>', /* glsl */ `
        clipRunner(); diffuseColor.rgb = vTint;
        if (abs(vSlot - 6.) < .1) {
          vec3 paper = vec3(.9);
          if (vBib.y > .8) paper = vec3(.0,.22,.3); if (vBib.y < .1) paper = vec3(.85,.2,.08);
          float digits = vNum > 999.5 ? 4. : vNum > 99.5 ? 3. : 2.;
          vec2 q = vec2((vBib.x - .5)*4.6 + digits*.5, (vBib.y - .14)/.62);
          if (q.x > 0. && q.x < digits && q.y > 0. && q.y < 1.) {
            float k = digits - 1. - floor(q.x), dg = mod(floor(vNum/pow(10., k) + .001), 10.);
            paper = mix(paper, vec3(.012,.02,.05), smoothstep(.35,.65, textureLod(uDigits, vec2((dg + fract(q.x))/10., q.y), 0.).r));
          }
          diffuseColor.rgb = paper;
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness; if (vSlot < .5) roughnessFactor = .55; if (vSlot > 7.9 && vSlot < 8.1) roughnessFactor = .2;')
      // Soft back-light along the silhouette
      .replace('#include <emissivemap_fragment>', 'float rim = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.2); totalEmissiveRadiance += rim*vec3(1.,.66,.42)*.2*(.35 + vTint);')
  }
  return m
}
function depthMaterial() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + posing)
      .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 nn = vec3(0.,1.,0.); poseRunner(transformed, nn);')
  }
  return m
}

const clip = new THREE.Matrix4()
/** A soft dark patch under someone's feet: what contact shading gives a stronger device, for two triangles a person. */
function footprint() {
  const g = new THREE.PlaneGeometry(0.95, 1.35).rotateX(-Math.PI / 2).translate(0, 0.02, 0.03)
  const m = new THREE.MeshBasicMaterial({ color: 0x0b0d14, transparent: true, depthWrite: false })
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iMisc; varying vec3 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = vec3(uv*2. - 1., iMisc.z);')
      // Compared as if a little nearer, so that a sloping road does not cut through it
      .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 nearer = projectionMatrix*vec4(mvPosition.xyz*.94, 1.); gl_Position.z = nearer.z/nearer.w*gl_Position.w;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;').replace('#include <color_fragment>', 'float soft = max(0., 1. - dot(vSpot.xy, vSpot.xy)); diffuseColor.a = .62*soft*soft*vSpot.z;')
  }
  return { g, m }
}
/** Draws any number of posed people in view, with three levels of detail. Refilled every frame. */
export class PeopleMesh {
  readonly group = new THREE.Group()
  private lods: { mesh: THREE.InstancedMesh; shade?: THREE.InstancedMesh; patch?: THREE.InstancedMesh; attrs: THREE.InstancedBufferAttribute[]; n: number }[]
  private view = new THREE.Frustum(); private eye = new THREE.Vector3(); private ball = new THREE.Sphere(new THREE.Vector3(), 5) // wide enough to keep the shadow of someone just out of the picture
  constructor(private capacity: number, private reach: number[]) {
    uniforms.uDigits.value ??= digitAtlas()
    const mat = material(), depth = depthMaterial(), figure = runnerGeometry('far'), foot = QUALITY.effects ? undefined : footprint()
    this.lods = (['high', 'low', 'far'] as const).map(detail => {
      const geo = detail === 'far' ? figure : runnerGeometry(detail)
      const attrs = ['iPose', 'iMisc', 'iColA', 'iColB'].map(name => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4); a.setUsage(THREE.DynamicDrawUsage)
        geo.setAttribute(name, a); return a
      })
      const mesh = new THREE.InstancedMesh(geo, mat, capacity)
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false
      mesh.castShadow = detail !== 'far'; mesh.receiveShadow = true; mesh.customDepthMaterial = depth
      this.group.add(mesh)
      let shade: THREE.InstancedMesh | undefined
      if (QUALITY.simpleShadows && mesh.castShadow) { const g = figure.clone(); for (const k of ['iPose', 'iMisc']) g.setAttribute(k, geo.getAttribute(k)); shade = castAs(mesh, g) }
      let patch: THREE.InstancedMesh | undefined
      if (foot) { // shares the people's own places, so it costs no memory or upload
        const g = foot.g.clone(); g.setAttribute('iMisc', attrs[1]); patch = new THREE.InstancedMesh(g, foot.m, 0); patch.instanceMatrix = mesh.instanceMatrix; patch.frustumCulled = false; this.group.add(patch)
      }
      return { mesh, shade, patch, attrs, n: 0 }
    })
  }
  static tick(time: number) { uniforms.uTime.value = time }
  begin(cam: THREE.PerspectiveCamera) { for (const l of this.lods) l.n = 0; this.eye.copy(cam.position); this.view.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)) }
  add(look: Look, p: Pose) {
    this.ball.center.set(p.x, p.y + 1, p.z); if (!this.view.intersectsSphere(this.ball)) return
    const away = this.eye.distanceTo(this.ball.center), l = this.lods[away < this.reach[0] ? 0 : away < this.reach[1] ? 1 : 2]
    if (l.n >= this.capacity) return
    const i = l.n++, o = i * 4, m = l.mesh.instanceMatrix.array as Float32Array, k = i * 16
    const c = Math.cos(p.heading) * look.scale, s = Math.sin(p.heading) * look.scale
    m[k] = c; m[k + 1] = 0; m[k + 2] = -s; m[k + 3] = 0; m[k + 4] = 0; m[k + 5] = look.scale; m[k + 6] = 0; m[k + 7] = 0
    m[k + 8] = s; m[k + 9] = 0; m[k + 10] = c; m[k + 11] = 0; m[k + 12] = p.x; m[k + 13] = p.y; m[k + 14] = p.z; m[k + 15] = 1
    const [a, b, e, f] = l.attrs.map(q => q.array as Float32Array)
    a[o] = p.phase; a[o + 1] = p.run; a[o + 2] = p.cheer; a[o + 3] = look.seed
    b[o] = look.bib; b[o + 1] = look.acc; b[o + 2] = p.fade; b[o + 3] = p.lean
    e[o] = look.shirt; e[o + 1] = look.shorts; e[o + 2] = look.skin; e[o + 3] = look.hair
    f[o] = look.shoe; f[o + 1] = look.leg; f[o + 2] = look.sleeve; f[o + 3] = look.accent
  }
  end() {
    for (const l of this.lods) {
      l.mesh.count = l.n; l.mesh.visible = l.n > 0; if (l.shade) l.shade.count = l.n; if (l.patch) l.patch.count = l.n
      for (const a of [l.mesh.instanceMatrix, ...l.attrs]) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * a.itemSize); a.needsUpdate = true }
    }
  }
}
