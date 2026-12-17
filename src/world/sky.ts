import * as THREE from 'three'
import { asphalt } from './road'

const DAWN = { sun: new THREE.Vector3(0.8, 0.4, 0.5).normalize(), haze: new THREE.Color(0.74, 0.75, 0.82), light: new THREE.Color(0xffdcc0), above: new THREE.Color(0xc3cde2), below: new THREE.Color(0x77757a) }
const DAY = { sun: new THREE.Vector3(0.42, 0.72, 0.62).normalize(), haze: new THREE.Color(0.7, 0.8, 0.9), light: new THREE.Color(0xfff1dc), above: new THREE.Color(0xdcd8d0), below: new THREE.Color(0x8c877c) }

export function sky(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const SUN = DAWN.sun.clone(), HAZE = DAWN.haze.clone()
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN }, uHaze: { value: HAZE }, uDay: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w*.99999; }',
    fragmentShader: /* glsl */ `
      varying vec3 vDir; uniform vec3 uSun; uniform vec3 uHaze; uniform float uDay;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.);
        float toSun = max(dot(normalize(d.xz), normalize(uSun.xz)), -1.)*.5+.5;
        vec3 low = mix(vec3(.84,.82,.88), vec3(1.16,.92,.78), toSun*toSun);
        vec3 mid = mix(vec3(.68,.72,.84), vec3(.86,.82,.86), toSun);
        vec3 top = mix(vec3(.44,.53,.72), vec3(.03,.16,.6), uDay);
        low = mix(low, vec3(.4,.7,1.06), uDay); mid = mix(mid, vec3(.08,.34,.9), uDay);
        vec3 c = mix(uHaze, low, smoothstep(0.,.09,y)); c = mix(c, mid, smoothstep(.06,.26,y)); c = mix(c, top, smoothstep(.14,.62,y));
        vec2 q = d.xz/(y+.16);
        float cl = smoothstep(mix(.28,.56,uDay), mix(.7,.86,uDay), fbm(q*vec2(.9,1.7)+3.)) * smoothstep(.03,.2,y) * (1.-smoothstep(.6,1.,y)*.5);
        c = mix(c, mix(mix(vec3(.82,.83,.88), vec3(1.1,.98,.9), toSun*toSun), vec3(1.3,1.3,1.32), uDay), cl*mix(.8,.6,uDay));
        float s = max(dot(d, uSun), 0.);
        c += mix(vec3(.6,.42,.28), vec3(.5,.45,.35), uDay)*(pow(s,8.)*.2 + pow(s,90.)*.5) + vec3(1.,.9,.75)*smoothstep(.9993,.9997,s)*mix(1.2,6.,uDay);
        gl_FragColor = vec4(c,1.);
      }`,
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat)
  dome.frustumCulled = false; dome.renderOrder = -1
  const probe = new THREE.Scene(); probe.add(dome)
  const pm = new THREE.PMREMGenerator(renderer)
  let env: THREE.WebGLRenderTarget | null = null
  const relight = () => { const old = env; dome.position.set(0, 0, 0); probe.add(dome); env = pm.fromScene(probe, 0.03, 1, 2000); scene.environment = env.texture; scene.add(dome); old?.dispose() }
  scene.environmentIntensity = 0.72; relight()
  scene.fog = new THREE.Fog(HAZE, 60, 700)

  const sun = new THREE.DirectionalLight(0xffdcc0, 2.6)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3
  const c = sun.shadow.camera, R = 44; c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 1; c.far = 240
  const fill = new THREE.HemisphereLight(DAWN.above, DAWN.below, 1.15), fog = scene.fog as THREE.Fog
  scene.add(sun, sun.target, fill)
  let day = 0, lit = 0
  return {
    get day() { return day },
    /** 0 = first light, 1 = clear morning. The environment map follows in small steps. */
    setDay(t: number) {
      if (Math.abs(t - day) < 0.0005) return
      day = t; mat.uniforms.uDay.value = t
      SUN.copy(DAWN.sun).lerp(DAY.sun, t).normalize(); HAZE.copy(DAWN.haze).lerp(DAY.haze, t); fog.color.copy(HAZE); fog.far = 700 + 350 * t; fog.near = 60 + 50 * t
      sun.color.copy(DAWN.light).lerp(DAY.light, t); sun.intensity = 2.6 + 0.6 * t; scene.environmentIntensity = 0.72 - 0.37 * t; fill.intensity = 1.15 + 0.75 * t; fill.color.copy(DAWN.above).lerp(DAY.above, t); fill.groundColor.copy(DAWN.below).lerp(DAY.below, t)
      asphalt.color.setScalar(1.75 - 1.01 * t) // a camera exposing for a bright sky renders the road darker
      if (Math.abs(t - lit) > 0.06) { lit = t; relight() }
    },
    /** Keeps the crisp shadow area around the action, snapped to texels so edges don't shimmer. */
    follow(x: number, y: number, z: number) {
      const step = (2 * R) / 2048 * 8
      sun.target.position.set(Math.round(x / step) * step, y, Math.round(z / step) * step)
      sun.position.copy(sun.target.position).addScaledVector(SUN, 120)
    },
    move(cam: THREE.Vector3) { dome.position.copy(cam) },
  }
}
